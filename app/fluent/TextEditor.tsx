'use client';

import { useMemo, useState } from 'react';
import { formatTime, parseScript, secondsFor } from './engine';
import type { SavedText } from './store';

const MAX_LENGTH = 30000;

interface TextEditorProps {
  initial: SavedText | null;
  onSave: (item: SavedText, start: boolean) => void;
  onCancel: () => void;
}

export default function TextEditor({ initial, onSave, onCancel }: TextEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [text, setText] = useState(initial?.text ?? '');
  const words = useMemo(() => parseScript(text).length, [text]);

  const save = (start: boolean) => {
    const firstWords = text.trim().split(/\s+/).slice(0, 5).join(' ').slice(0, 60);
    onSave({ id: initial?.id ?? `own-${Date.now()}`, title: title.trim() || firstWords, text: text.trim() }, start);
  };

  const field =
    'mt-1.5 w-full rounded-2xl border border-line bg-ivory px-4 py-3 text-base text-walnut-deep placeholder:text-walnut/70';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (words) save(true);
      }}
      className="rounded-3xl border border-line bg-paper p-5 sm:p-6 shadow-sm space-y-4"
    >
      <label className="block text-sm font-bold text-walnut-deep">
        Title (optional)
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={field} />
      </label>
      <label className="block text-sm font-bold text-walnut-deep">
        English text
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_LENGTH}
          rows={9}
          placeholder="Paste a speech, an article or your interview answers here."
          className={`${field} leading-relaxed`}
        />
      </label>
      <p className="text-sm text-walnut" aria-live="polite">
        {words ? `${words} words · time ${formatTime(secondsFor(words))} min` : 'The time is set from the length of the text.'}
        {text.length >= MAX_LENGTH && ` · The limit is ${MAX_LENGTH.toLocaleString('en-IN')} letters; the rest was cut.`}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!words}
          className="min-h-11 rounded-full bg-burgundy px-6 text-sm font-bold text-ivory hover:bg-burgundy-dark disabled:opacity-50 transition-colors"
        >
          Save and open on TV
        </button>
        <button
          type="button"
          disabled={!words}
          onClick={() => save(false)}
          className="min-h-11 rounded-full border border-burgundy px-6 text-sm font-bold text-burgundy hover:bg-burgundy-soft disabled:opacity-50 transition-colors"
        >
          Save
        </button>
        <button type="button" onClick={onCancel} className="min-h-11 px-3 text-sm font-bold text-walnut hover:text-burgundy">
          Cancel
        </button>
      </div>
    </form>
  );
}
