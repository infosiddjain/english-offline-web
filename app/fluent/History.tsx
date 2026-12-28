'use client';

import { useState } from 'react';
import { formatTime, scoreOf } from './engine';
import { attemptStore, type Attempt } from './store';

const PAGE = 10;

const dayOf = (date: Date) => date.toDateString();

function DayTile({ label, attempts }: { label: string; attempts: Attempt[] }) {
  const best = attempts.length ? Math.max(...attempts.map(scoreOf)) : null;
  const correct = attempts.reduce((n, a) => n + a.correct, 0);
  return (
    <div className="rounded-3xl border border-line bg-paper p-5">
      <p className="text-sm font-bold text-bronze-dark">{label}</p>
      <p className="mt-1 font-serif text-4xl font-bold text-burgundy">{best === null ? '–' : `${best}%`}</p>
      <p className="mt-1 text-sm text-walnut">
        {best === null
          ? 'No reading'
          : `Best score · ${attempts.length} ${attempts.length === 1 ? 'reading' : 'readings'} · ${correct} words right`}
      </p>
    </div>
  );
}

export default function History({ attempts }: { attempts: Attempt[] }) {
  const [shown, setShown] = useState(PAGE);
  const [confirming, setConfirming] = useState(false);

  // Empty on the server and during hydration, so the visitor's own date is safe to use below.
  if (!attempts.length) {
    return (
      <section aria-labelledby="scores">
        <h2 id="scores" className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">Your scores</h2>
        <p className="mt-2 font-hindi text-base text-walnut">पहली reading पूरी करें, score यहाँ दिखेगा।</p>
      </section>
    );
  }

  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const on = (day: Date) => attempts.filter((a) => dayOf(new Date(a.at)) === dayOf(day));

  return (
    <section aria-labelledby="scores">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="scores" className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">Your scores</h2>
          <p className="font-hindi text-sm font-semibold text-bronze-dark">कल कितना किया, आज कितना किया</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirming) attemptStore.write([]);
            setConfirming(!confirming);
          }}
          onBlur={() => setConfirming(false)}
          className="min-h-11 text-sm font-bold text-danger hover:underline"
        >
          {confirming ? 'Tap again to delete all scores' : 'Delete scores'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <DayTile label="Yesterday · कल" attempts={on(yesterday)} />
        <DayTile label="Today · आज" attempts={on(today)} />
      </div>

      <ol className="mt-4 divide-y divide-line rounded-3xl border border-line bg-paper px-5">
        {attempts.slice(0, shown).map((a) => (
          <li key={a.id} className="flex items-center gap-4 py-4">
            <span className="w-16 shrink-0 font-serif text-2xl font-bold text-burgundy tabular-nums">{scoreOf(a)}%</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-walnut-deep break-words">{a.title}</p>
              <p className="text-sm text-walnut">
                {new Date(a.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                {' · '}
                {formatTime(a.seconds)} of {formatTime(a.limit)}
                {a.mode === 'self' && ' · self-checked'}
              </p>
              <p className="mt-1 text-sm">
                <span className="font-semibold text-success">{a.correct} right</span>
                {' · '}
                <span className="font-semibold text-danger">{a.wrong} wrong</span>
                {' · '}
                <span className="font-semibold text-bronze-dark">
                  {a.skipped} skipped · {a.left} left
                </span>
              </p>
            </div>
          </li>
        ))}
      </ol>
      {attempts.length > shown && (
        <button
          type="button"
          onClick={() => setShown(shown + PAGE)}
          className="mt-4 min-h-11 text-sm font-bold text-burgundy hover:underline"
        >
          Show older scores
        </button>
      )}
    </section>
  );
}
