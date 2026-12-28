/**
 * Follows a reader through a known text: splits the text into words, matches what the
 * browser heard against it, and keeps a status for every word.
 */

export type WordStatus = 'pending' | 'correct' | 'wrong' | 'skipped';

export interface ScriptWord {
  text: string;
  key: string;
  paragraph: number;
  /** True when no space goes before this word (the second half of "well-known"). */
  glued: boolean;
}

export interface Counts {
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  left: number;
}

export interface TrackerView {
  statuses: WordStatus[];
  position: number;
  /** What was heard in place of each wrong word, by word index. */
  heard: Record<number, string>;
}

interface SpokenWord {
  key: string;
  text: string;
}

/** A comfortable reading-aloud speed for learners. */
export const WORDS_PER_MINUTE = 100;
export const MIN_SECONDS = 30;
export const MAX_SECONDS = 60 * 60;

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

// Different spellings of the same sound: a listener cannot tell these apart.
const SAME_SOUND: Record<string, string> = {
  too: 'to', two: 'to', there: 'their', hear: 'here', write: 'right', knew: 'new', know: 'no', our: 'hour',
  by: 'buy', bye: 'buy', four: 'for', won: 'one', sea: 'see', son: 'sun', weak: 'week', wear: 'where',
  practice: 'practize', ok: 'okay', mister: 'mr', cant: 'cannot',
};

const FILLERS = new Set(['um', 'umm', 'uh', 'uhh', 'hmm', 'mm', 'er', 'erm', 'ah']);

const numberWord = (digits: string) => {
  const n = Number(digits);
  if (n > 99) return digits;
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ONES[n % 10] : '');
};

/** The form of a word used for comparing: "I'm" and "I am" both become "iam". */
export function toKey(word: string): string {
  let w = word.toLowerCase().replace(/[‘’`]/g, "'").replace(/^'+|'+$/g, '');
  if (w === "can't") return 'cannot';
  if (w === "won't") return 'willnot';
  if (w === "let's") return 'letus';
  w = w
    .replace(/n't$/, 'not')
    .replace(/'m$/, 'am')
    .replace(/'re$/, 'are')
    .replace(/'ve$/, 'have')
    .replace(/'ll$/, 'will')
    .replace(/^(it|he|she|that|what|who|where|there|here|how)'s$/, '$1is')
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  if (/^\d+$/.test(w)) w = numberWord(w);
  if (w.length > 4) w = w.replace(/our/, 'or').replace(/is(e|ed|es|ing|ation)$/, 'iz$1');
  return Object.hasOwn(SAME_SOUND, w) ? SAME_SOUND[w] : w;
}

export function parseScript(text: string): ScriptWord[] {
  const words: ScriptWord[] = [];
  text
    .split(/\n+/)
    .filter((p) => p.trim())
    .forEach((line, paragraph) => {
      for (const chunk of line.trim().split(/\s+/)) {
        // "well-known" is spoken as two words, so it is two words here.
        chunk
          .split(/(?<=[\p{L}\p{N}][-–—]+)(?=[\p{L}\p{N}])/u)
          .forEach((piece, i) => {
            const key = toKey(piece);
            const last = words.at(-1);
            if (key) words.push({ text: piece, key, paragraph, glued: i > 0 });
            // A lone dash or bullet is not a word; keep it beside the word before it.
            else if (last?.paragraph === paragraph) last.text += ` ${piece}`;
          });
      }
    });
  return words;
}

/** A word without the punctuation around it. */
export const bareWord = (text: string) => text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');

const toSpoken = (transcript: string): SpokenWord[] =>
  transcript
    .split(/[\s\-–—]+/)
    .map((w) => ({ key: toKey(w), text: bareWord(w) }))
    .filter(({ key }) => key && !FILLERS.has(key));

/** Time allowed for a text, from its length: whole minutes above five, half minutes below. */
export function secondsFor(wordCount: number): number {
  const seconds = (wordCount / WORDS_PER_MINUTE) * 60;
  const step = seconds > 300 ? 60 : 30;
  return Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, Math.ceil(seconds / step) * step));
}

export const formatTime = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function countWords(statuses: WordStatus[]): Counts {
  const counts: Counts = { total: statuses.length, correct: 0, wrong: 0, skipped: 0, left: 0 };
  for (const s of statuses) counts[s === 'pending' ? 'left' : s] += 1;
  return counts;
}

export interface Passage {
  /** Index of the first word. */
  start: number;
  text: string;
  count: number;
}

/** Runs of neighbouring words that share a status, split at paragraphs. */
export function passagesWith(status: WordStatus, script: ScriptWord[], statuses: WordStatus[]): Passage[] {
  const passages: Passage[] = [];
  script.forEach((word, i) => {
    if (statuses[i] !== status) return;
    const last = passages.at(-1);
    if (last && last.start + last.count === i && script[i - 1].paragraph === word.paragraph) {
      last.text += (word.glued ? '' : ' ') + word.text;
      last.count += 1;
    } else passages.push({ start: i, text: word.text, count: 1 });
  });
  return passages;
}

/** Percent of the text read correctly. Reaches 100 only when every word is right. */
export const scoreOf = ({ correct, total }: Pick<Counts, 'correct' | 'total'>) =>
  total ? Math.floor((correct / total) * 100) : 0;

function similar(a: string, b: string): boolean {
  const longest = Math.max(a.length, b.length);
  const allowed = Math.floor(longest / 2);
  if (Math.abs(a.length - b.length) > allowed) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length] <= allowed;
}

const MATCH = 2;
const MISREAD = -0.3; // sounds close to the expected word
const REPLACED = -1; // a different word altogether
const SKIPPED = -0.7;
const EXTRA = -0.6; // a repeated or added word
const LOOK_AHEAD = 80;

const enum Step {
  None,
  Match,
  Wrong,
  Skip,
  Extra,
  JoinSpoken, // "every day" heard for "everyday"
  JoinScript, // "I'm" heard for "I am"
}

interface Alignment {
  statuses: WordStatus[];
  /** Spoken word index for each wrong script word. */
  heard: Map<number, number>;
  /** Script words used up after each spoken word; -1 in the middle of a joined pair. */
  ends: number[];
  /** Spoken words after the last script word used. */
  trailing: number;
}

/** Best match of the spoken words against the start of `script`. The rest of `script` stays free. */
function align(script: ScriptWord[], from: number, words: SpokenWord[]): Alignment {
  const spoken = words.map((w) => w.key);
  const n = spoken.length;
  const m = Math.min(script.length - from, n + LOOK_AHEAD);
  const width = m + 1;
  const score = new Float64Array((n + 1) * width);
  const step = new Uint8Array((n + 1) * width);
  const key = (j: number) => script[from + j - 1].key;

  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i === 0 && j === 0) continue;
      const at = i * width + j;
      let best = -Infinity;
      let how = Step.None;
      const consider = (value: number, s: Step) => {
        if (value > best) {
          best = value;
          how = s;
        }
      };
      if (i && j) {
        const before = score[at - width - 1];
        if (spoken[i - 1] === key(j)) consider(before + MATCH, Step.Match);
        else consider(before + (similar(spoken[i - 1], key(j)) ? MISREAD : REPLACED), Step.Wrong);
        if (i > 1 && spoken[i - 2] + spoken[i - 1] === key(j)) consider(score[at - 2 * width - 1] + MATCH, Step.JoinSpoken);
        if (j > 1 && key(j - 1) + key(j) === spoken[i - 1]) consider(score[at - width - 2] + 2 * MATCH, Step.JoinScript);
      }
      if (i) consider(score[at - width] + EXTRA, Step.Extra);
      if (j) consider(score[at - 1] + SKIPPED, Step.Skip);
      score[at] = best;
      step[at] = how;
    }
  }

  let end = 0;
  for (let j = 1; j <= m; j++) if (score[n * width + j] > score[n * width + end]) end = j;

  const statuses = new Array<WordStatus>(end).fill('skipped');
  const ends = new Array<number>(n).fill(-1);
  const heard = new Map<number, number>();
  let trailing = 0;
  let onlyExtras = true;
  let i = n;
  let j = end;
  while (i > 0 || j > 0) {
    const how = step[i * width + j];
    if (how !== Step.Extra) onlyExtras = false;
    else if (onlyExtras) trailing += 1;
    if (i && how !== Step.Skip) ends[i - 1] = j;
    if (how === Step.Match) statuses[--j] = (i--, 'correct');
    else if (how === Step.Wrong) {
      statuses[--j] = 'wrong';
      heard.set(from + j, --i);
    }
    else if (how === Step.Skip) j -= 1;
    else if (how === Step.Extra) i -= 1;
    else if (how === Step.JoinSpoken) {
      statuses[--j] = 'correct';
      i -= 2;
    } else {
      statuses[--j] = 'correct';
      statuses[--j] = 'correct';
      i -= 1;
    }
  }
  return { statuses, heard, ends, trailing };
}

// Recent words stay open so that later words can correct how they were matched.
const OPEN_WORDS = 60;
const SETTLE_WORDS = 30;

/** Holds the reader's place. Speech and the no-mic guide both drive it. */
export class ReadingTracker {
  private settled: WordStatus[] = [];
  private heard: Record<number, string> = {};
  private open: SpokenWord[] = [];
  private interim: SpokenWord[] = [];

  constructor(private readonly script: ScriptWord[]) {}

  /** `final` text will not change again; `interim` replaces the previous interim text. */
  hear(final: string, interim: string) {
    this.open.push(...toSpoken(final));
    this.interim = toSpoken(interim);
    while (this.open.length > OPEN_WORDS) {
      const { statuses, heard, ends } = align(this.script, this.settled.length, this.open);
      let cut = SETTLE_WORDS;
      while (cut > 1 && ends[cut - 1] < 0) cut -= 1;
      this.settled.push(...statuses.slice(0, Math.max(0, ends[cut - 1])));
      heard.forEach((said, index) => {
        if (index < this.settled.length) this.heard[index] = this.open[said].text;
      });
      this.open.splice(0, cut);
    }
  }

  view(): TrackerView {
    const spoken = [...this.open, ...this.interim];
    const { statuses, heard: said } = align(this.script, this.settled.length, spoken);
    const heard = { ...this.heard };
    said.forEach((at, index) => (heard[index] = spoken[at].text));
    const done = [...this.settled, ...statuses];
    return {
      position: done.length,
      heard,
      statuses: [...done, ...new Array<WordStatus>(this.script.length - done.length).fill('pending')],
    };
  }

  /** Moves the place forward; the words passed over get `status`. */
  moveTo(index: number, status: 'correct' | 'skipped') {
    const { statuses, position, heard } = this.view();
    this.settled = statuses.slice(0, position);
    this.heard = heard;
    this.open = [];
    this.interim = [];
    while (this.settled.length < Math.min(index, this.script.length)) this.settled.push(status);
  }

  /** No-mic mode: the reader marks a word they got wrong. */
  toggleWrong(index: number) {
    if (index < this.settled.length) this.settled[index] = this.settled[index] === 'wrong' ? 'correct' : 'wrong';
  }

  /** A misread final word looks like an extra word, because nothing follows it. Count it as wrong. */
  close() {
    const spoken = [...this.open, ...this.interim];
    const { trailing } = align(this.script, this.settled.length, spoken);
    const { statuses, position, heard } = this.view();
    const left = this.script.length - position;
    this.settled = statuses.slice(0, position);
    this.heard = heard;
    if (left > 0 && left <= trailing) {
      for (const { text } of spoken.slice(-left)) {
        this.heard[this.settled.length] = text;
        this.settled.push('wrong');
      }
    }
    this.open = [];
    this.interim = [];
  }
}
