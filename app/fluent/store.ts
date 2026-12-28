/** Saved texts, past readings and words to practise. All live only in this browser's local storage. */

import { bareWord, type Counts, type ScriptWord, type TrackerView } from './engine';

export interface SavedText {
  id: string;
  title: string;
  text: string;
}

export interface Attempt extends Counts {
  id: string;
  textId: string;
  title: string;
  /** ISO time the reading ended. */
  at: string;
  seconds: number;
  limit: number;
  /** "mic": checked by speech recognition. "self": the reader marked their own mistakes. */
  mode: 'mic' | 'self';
}

export interface Mistake {
  key: string;
  word: string;
  /** What the browser heard instead; missing when the reader marked the word. */
  heard?: string;
  /** Readings in which the word was wrong. */
  count: number;
}

function createListStore<T>(key: string, limit: number) {
  const EMPTY: T[] = [];
  const listeners = new Set<() => void>();
  let raw: string | null = null;
  let items = EMPTY;
  // Private browsing can block storage; the list then lasts until the tab closes.
  let blocked = false;

  const read = () => {
    if (blocked) return items;
    try {
      const saved = localStorage.getItem(key);
      if (saved !== raw) {
        raw = saved;
        const parsed: unknown = JSON.parse(saved ?? '[]');
        items = Array.isArray(parsed) ? parsed : EMPTY;
      }
    } catch {
      items = EMPTY;
    }
    return items;
  };

  return {
    read,
    readOnServer: () => EMPTY,
    write(next: T[]) {
      items = next.slice(0, limit);
      try {
        const text = JSON.stringify(items);
        localStorage.setItem(key, text);
        raw = text;
        blocked = false;
      } catch {
        blocked = true;
      }
      listeners.forEach((l) => l());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener('storage', listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
      };
    },
  };
}

/** Newest first. */
export const attemptStore = createListStore<Attempt>('english-offline-fluent-history', 300);
export const textStore = createListStore<SavedText>('english-offline-fluent-texts', 50);
export const mistakeStore = createListStore<Mistake>('english-offline-fluent-mistakes', 300);

export function findMistakes(script: ScriptWord[], { statuses, heard }: TrackerView): Mistake[] {
  const found = new Map<string, Mistake>();
  script.forEach(({ key, text }, i) => {
    if (statuses[i] === 'wrong' && !found.has(key)) found.set(key, { key, word: bareWord(text), heard: heard[i], count: 1 });
  });
  return [...found.values()];
}

/** Adds this reading's mistakes. A word the mic heard read correctly comes off the list. */
export function updateMistakes(script: ScriptWord[], view: TrackerView, mode: Attempt['mode']) {
  const saved = mistakeStore.read();
  const before = new Map(saved.map((m) => [m.key, m]));
  const now = findMistakes(script, view).map((m) => ({ ...m, count: (before.get(m.key)?.count ?? 0) + 1 }));
  const settled = new Set(now.map((m) => m.key));
  if (mode === 'mic') script.forEach(({ key }, i) => view.statuses[i] === 'correct' && settled.add(key));
  mistakeStore.write([...now, ...saved.filter((m) => !settled.has(m.key))]);
}
