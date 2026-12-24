import { dictionaryWords, translationSentences, type DictionaryWord } from './dictionary';

/** Daily word and quiz. The word formula matches english-offline-app/src/data/daily.js. */

export const QUIZ_SECONDS = 60;

export interface QuizQuestion {
  id: string;
  label: string;
  prompt: string;
  options: string[];
  answer: string;
}

const LEVEL_ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2 };
const words = [...dictionaryWords].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 12);
const dayNumber = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

export const getDailyWord = (date: Date): DictionaryWord => words[dayNumber(date) % words.length];

const shuffle = <T,>(list: T[]): T[] => {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const withOptions = (answer: string, pool: string[]) =>
  shuffle([answer, ...shuffle([...new Set(pool)].filter((o) => o !== answer)).slice(0, 3)]);

/** The last five daily words plus five everyday sentences. */
export const buildQuiz = (date: Date): QuizQuestion[] => {
  const recent = Array.from({ length: 5 }, (_, i) => getDailyWord(addDays(date, -i)));
  return shuffle([
    ...recent.map((w) => ({
      id: w.id,
      label: 'इस शब्द का मतलब?',
      prompt: w.word,
      options: withOptions(w.hindi, words.map((x) => x.hindi)),
      answer: w.hindi,
    })),
    ...shuffle(translationSentences)
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        label: 'सही English वाक्य चुनें',
        prompt: s.hindi,
        options: withOptions(s.english, translationSentences.map((x) => x.english)),
        answer: s.english,
      })),
  ]);
};
