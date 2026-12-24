'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, Play, RotateCcw, Share2, Timer, XCircle } from 'lucide-react';
import type { DictionaryWord } from '../data/dictionary';
import type { QuizQuestion } from '../data/daily';
import { appStats } from '../data/appData';
import SpeakButton from './SpeakButton';

type Daily = typeof import('../data/daily');

const STORAGE_KEY = 'english-offline-streak';
const NEXT_DELAY = 650;

interface Streak {
  last: string;
  count: number;
}

const readStreak = (): Streak | null => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
};

/** Today's word and a 60-second quiz. The streak is kept only in this browser. */
export default function DailyPractice() {
  const [daily, setDaily] = useState<Daily | null>(null);
  const [word, setWord] = useState<DictionaryWord | null>(null);
  const [streak, setStreak] = useState(0);
  const [shared, setShared] = useState(false);

  // Loaded after the page: the date is the visitor's own, and the word list stays out of the first download.
  useEffect(() => {
    let active = true;
    import('../data/daily').then((mod) => {
      if (!active) return;
      const now = new Date();
      const saved = readStreak();
      const alive = saved && [mod.dayKey(now), mod.dayKey(mod.addDays(now, -1))].includes(saved.last);
      setDaily(mod);
      setWord(mod.getDailyWord(now));
      setStreak(alive ? saved.count : 0);
    });
    return () => {
      active = false;
    };
  }, []);

  const completeToday = () => {
    if (!daily) return;
    const now = new Date();
    const today = daily.dayKey(now);
    const saved = readStreak();
    if (saved?.last === today) return;
    const count = saved?.last === daily.dayKey(daily.addDays(now, -1)) ? saved.count + 1 : 1;
    setStreak(count);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ last: today, count }));
    } catch {
      // Private browsing can block storage; the quiz still works.
    }
  };

  const share = async () => {
    if (!word) return;
    const text = `आज मैंने ये सीखा: ${word.word} = ${word.hindi}\n\n"${word.example}"\n${word.exampleHi}\n\nEnglish Offline: ${appStats.playStoreAppUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {
      // The visitor closed the share sheet.
    }
  };

  return (
    <section id="daily" className="py-16 bg-ivory-deep border-y border-line scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-[1.75rem] leading-tight sm:text-4xl font-semibold text-walnut-deep">Today’s practice</h2>
            <p className="font-hindi text-lg text-bronze-dark font-semibold">हर दिन नया शब्द, नया quiz</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-bold text-bronze-dark">
            <Flame className="w-4 h-4" />
            {streak} day streak
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-burgundy text-ivory p-6 sm:p-8 min-h-[24rem]" aria-busy={!word}>
            {word && (
              <div className="animate-rise">
                <p className="text-sm font-semibold text-bronze-light">
                  <span className="font-hindi">आज का शब्द</span> · Word of the day
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <h3 className="font-serif text-4xl font-bold">{word.word}</h3>
                  <SpeakButton text={word.word} label="Listen" size="md" />
                </div>
                <p className="mt-1 text-sm text-ivory/85">{word.phonetic}</p>
                <p className="mt-3 font-hindi text-2xl font-bold text-bronze-light">{word.hindi}</p>
                <p className="mt-2 text-base">{word.meaning}</p>
                <div className="mt-5 border-t border-ivory/25 pt-4">
                  <p className="text-base font-semibold">{word.example}</p>
                  <p className="font-hindi text-base text-bronze-light">{word.exampleHi}</p>
                </div>
                <button
                  type="button"
                  onClick={share}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-ivory px-5 text-sm font-bold text-burgundy hover:bg-bronze-soft transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span aria-live="polite">{shared ? 'Copied' : 'Share this word'}</span>
                </button>
              </div>
            )}
          </div>
          {daily ? <Quiz daily={daily} onComplete={completeToday} /> : <div className="rounded-3xl border border-line bg-paper min-h-[24rem]" />}
        </div>
      </div>
    </section>
  );
}

function Quiz({ daily, onComplete }: { daily: Daily; onComplete: () => void }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(daily.QUIZ_SECONDS);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'done'>('intro');
  const endsAt = useRef(0);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setPhase('done');
    }, 250);
    return () => {
      clearInterval(timer);
      clearTimeout(nextTimer.current);
    };
  }, [phase]);

  const start = () => {
    setQuestions(daily.buildQuiz(new Date()));
    setAnswers([]);
    setSelected(null);
    setSecondsLeft(daily.QUIZ_SECONDS);
    endsAt.current = Date.now() + daily.QUIZ_SECONDS * 1000;
    setPhase('playing');
  };

  const choose = (option: string) => {
    if (selected !== null) return;
    const next = [...answers, option === questions[answers.length].answer];
    setSelected(option);
    onComplete();
    nextTimer.current = setTimeout(() => {
      setAnswers(next);
      setSelected(null);
      if (next.length === questions.length) setPhase('done');
    }, NEXT_DELAY);
  };

  const box = 'rounded-3xl border border-line bg-paper p-6 sm:p-8 min-h-[24rem] flex flex-col';
  const mainButton =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-burgundy px-7 text-sm font-bold text-ivory hover:bg-burgundy-dark transition-colors';

  if (phase === 'intro') {
    return (
      <div className={`${box} items-center justify-center text-center gap-3`}>
        <Timer className="w-12 h-12 text-bronze-dark" />
        <h3 className="font-serif text-2xl font-semibold text-walnut-deep">60-second quiz</h3>
        <p className="font-hindi text-base text-walnut max-w-sm">10 सवाल: पिछले 5 दिनों के शब्द और रोज़ के वाक्य।</p>
        <button type="button" onClick={start} className={`${mainButton} mt-3`}>
          <Play className="w-4 h-4" /> Start
        </button>
      </div>
    );
  }

  if (phase === 'done') {
    const score = answers.filter(Boolean).length;
    return (
      <div className={`${box} items-center justify-center text-center gap-3`} role="status">
        <p className="font-serif text-5xl font-bold text-burgundy">
          {score} / {questions.length}
        </p>
        <p className="font-hindi text-base text-walnut-deep">
          {score >= 7 ? 'बहुत बढ़िया! कल फिर मिलते हैं।' : 'अच्छी कोशिश! एक बार फिर खेलें।'}
        </p>
        <button type="button" onClick={start} className={`${mainButton} mt-3`}>
          <RotateCcw className="w-4 h-4" /> Play again
        </button>
      </div>
    );
  }

  const question = questions[Math.min(answers.length, questions.length - 1)];
  const hurry = secondsLeft <= 10;

  return (
    <div className={box}>
      <div className="flex items-center justify-between text-sm font-bold">
        <span className="text-walnut">
          {answers.length + 1} / {questions.length}
        </span>
        <span className={`tabular-nums ${hurry ? 'text-danger' : 'text-walnut-deep'}`}>{secondsLeft}s</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-ivory-deep overflow-hidden">
        <div
          className={`h-full origin-left rounded-full transition-transform duration-300 ease-linear ${hurry ? 'bg-danger' : 'bg-bronze-dark'}`}
          style={{ transform: `scaleX(${secondsLeft / daily.QUIZ_SECONDS})` }}
        />
      </div>
      <p className="mt-5 font-hindi text-sm text-bronze-dark">{question.label}</p>
      <p className="mt-1 font-serif text-2xl font-semibold text-walnut-deep">{question.prompt}</p>
      <div className="mt-5 grid gap-2.5">
        {question.options.map((option) => {
          const right = selected !== null && option === question.answer;
          const wrong = selected === option && !right;
          return (
            <button
              key={option}
              type="button"
              disabled={selected !== null}
              onClick={() => choose(option)}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left text-base font-semibold transition-colors ${
                right
                  ? 'border-success bg-success-soft text-success'
                  : wrong
                    ? 'border-danger bg-danger-soft text-danger'
                    : 'border-line bg-paper text-walnut-deep enabled:hover:border-burgundy'
              }`}
            >
              {option}
              {right && <CheckCircle2 className="w-5 h-5 shrink-0" />}
              {wrong && <XCircle className="w-5 h-5 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
