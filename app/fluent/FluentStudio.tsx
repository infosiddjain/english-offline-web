'use client';

import { useState, useSyncExternalStore } from 'react';
import { Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { readings } from '../data/readings';
import { formatTime, parseScript, scoreOf, secondsFor } from './engine';
import { attemptStore, mistakeStore, textStore, type SavedText } from './store';
import History from './History';
import MistakeWords from './MistakeWords';
import TextEditor from './TextEditor';
import TvBoard from './TvBoard';

interface Lesson extends SavedText {
  hindi?: string;
  level?: string;
  words: number;
}

const withWords = <T extends SavedText>(item: T) => ({ ...item, words: parseScript(item.text).length });
const BUILT_IN: Lesson[] = readings.map(withWords);

export default function FluentStudio() {
  const attempts = useSyncExternalStore(attemptStore.subscribe, attemptStore.read, attemptStore.readOnServer);
  const texts = useSyncExternalStore(textStore.subscribe, textStore.read, textStore.readOnServer);
  const mistakes = useSyncExternalStore(mistakeStore.subscribe, mistakeStore.read, mistakeStore.readOnServer);
  const [open, setOpen] = useState<SavedText | null>(null);
  const [editing, setEditing] = useState<SavedText | 'new' | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  if (open) {
    return <TvBoard key={open.id} lesson={open} attempts={attempts} onClose={() => setOpen(null)} />;
  }

  const save = (item: SavedText, start: boolean) => {
    textStore.write([item, ...texts.filter((t) => t.id !== item.id)]);
    setEditing(null);
    if (start) setOpen(item);
  };

  const card = (lesson: Lesson, own: boolean) => {
    const last = attempts.find((a) => a.textId === lesson.id);
    return (
      <li key={lesson.id} className="flex flex-col rounded-3xl border border-line bg-paper p-5 shadow-sm">
        <p className="text-xs font-bold text-bronze-dark">
          {lesson.level && `${lesson.level} · `}
          {lesson.words} words · {formatTime(secondsFor(lesson.words))} min
        </p>
        <h3 className="mt-1 font-serif text-xl font-semibold text-walnut-deep break-words">{lesson.title}</h3>
        {lesson.hindi && <p className="font-hindi text-sm font-semibold text-bronze-dark">{lesson.hindi}</p>}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-walnut break-words">{lesson.text}</p>
        <p className="mt-2 text-sm font-semibold text-walnut-deep">
          {last ? `Last score: ${scoreOf(last)}%` : 'Not read yet'}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() => setOpen(lesson)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-burgundy px-5 text-sm font-bold text-ivory hover:bg-burgundy-dark transition-colors"
          >
            <Play className="h-4 w-4" /> Open on TV
          </button>
          {own && (
            <>
              <button
                type="button"
                onClick={() => setEditing(lesson)}
                aria-label={`Edit ${lesson.title}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-walnut hover:text-burgundy"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleting !== lesson.id) return setDeleting(lesson.id);
                  textStore.write(texts.filter((t) => t.id !== lesson.id));
                  setDeleting(null);
                }}
                onBlur={() => setDeleting(null)}
                aria-label={deleting === lesson.id ? `Confirm: delete ${lesson.title}` : `Delete ${lesson.title}`}
                className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-line px-3 text-sm font-bold text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-4 w-4" />
                {deleting === lesson.id && 'Delete?'}
              </button>
            </>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="space-y-14">
      <section aria-labelledby="own-texts">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="own-texts" className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">
              Your own texts
            </h2>
            <p className="font-hindi text-sm font-semibold text-bronze-dark">अपना content paste करें, अपना TV board बनाएँ</p>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing('new')}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-burgundy px-5 text-sm font-bold text-burgundy hover:bg-burgundy-soft transition-colors"
            >
              <Plus className="h-4 w-4" /> Paste a text
            </button>
          )}
        </div>
        {editing && (
          <TextEditor
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        )}
        {texts.length > 0 && (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">{texts.map((t) => card(withWords(t), true))}</ul>
        )}
      </section>

      <section aria-labelledby="lectures">
        <h2 id="lectures" className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">
          Reading lectures
        </h2>
        <p className="mb-5 font-hindi text-sm font-semibold text-bronze-dark">तैयार lectures, समय content की लंबाई से</p>
        <ul className="grid gap-4 md:grid-cols-2">{BUILT_IN.map((l) => card(l, false))}</ul>
      </section>

      {mistakes.length > 0 && (
        <section aria-labelledby="practice-words">
          <h2 id="practice-words" className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">
            Words to practise
          </h2>
          <p className="font-hindi text-sm font-semibold text-bronze-dark">जो शब्द गलत बोले थे: सुनें और दोहराएँ</p>
          <p className="mt-2 text-sm text-walnut">A word leaves this list when you read it correctly with the mic.</p>
          <div className="max-h-[32rem] overflow-y-auto">
            <MistakeWords
              mistakes={mistakes}
              onLearned={(key) => mistakeStore.write(mistakes.filter((m) => m.key !== key))}
            />
          </div>
        </section>
      )}

      <History attempts={attempts} />
    </div>
  );
}
