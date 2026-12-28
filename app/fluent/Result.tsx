import { RotateCcw } from 'lucide-react';
import { formatTime, scoreOf, type Passage } from './engine';
import MissedText from './MissedText';
import MistakeWords from './MistakeWords';
import type { Attempt, Mistake } from './store';

interface ResultProps {
  attempt: Attempt;
  previous: Attempt | undefined;
  mistakes: Mistake[];
  skipped: Passage[];
  left: Passage[];
  onRetry: () => void;
  onClose: () => void;
}

const MAX_PRACTICE_WORDS = 24;

export default function Result({ attempt, previous, mistakes, skipped, left, onRetry, onClose }: ResultProps) {
  const score = scoreOf(attempt);
  const spoken = attempt.correct + attempt.wrong + attempt.skipped;
  const perMinute = attempt.seconds ? Math.round((attempt.correct / attempt.seconds) * 60) : 0;
  const saved = attempt.limit - attempt.seconds;
  const change = previous && score - scoreOf(previous);

  const percent = (n: number) => {
    const p = (n / attempt.total) * 100;
    return p > 0 && p < 1 ? 'under 1%' : `${Math.floor(p)}%`;
  };

  const tiles = [
    { label: 'Right', hindi: 'सही बोला', value: attempt.correct, style: 'bg-success-soft text-success' },
    { label: 'Wrong', hindi: 'गलत बोला', value: attempt.wrong, style: 'bg-danger-soft text-danger' },
    { label: 'Skipped', hindi: 'छोड़ दिया', value: attempt.skipped, style: 'bg-bronze-soft text-bronze-dark' },
    { label: 'Left', hindi: 'बच गया', value: attempt.left, style: 'bg-bronze-soft text-bronze-dark' },
  ];

  if (!spoken) {
    return (
      <div className="mt-6 rounded-3xl border border-line bg-paper p-6 sm:p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-walnut-deep">We did not hear any words</h2>
        <p className="text-base text-walnut">
          This reading was not saved. Check that the right microphone is on, or read without the mic.
        </p>
        <RetryButtons onRetry={onRetry} onClose={onClose} />
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-3xl border border-line bg-paper p-6 sm:p-8 space-y-6">
      <div role="status">
        <p className="font-serif text-6xl font-bold text-burgundy">{score}%</p>
        <p className="mt-1 text-base text-walnut-deep">
          You read {attempt.correct} of {attempt.total} words correctly in {formatTime(attempt.seconds)}, about {perMinute}{' '}
          right words a minute.
          {!attempt.left && saved >= 1 && ` You finished ${formatTime(saved)} early.`}
        </p>
        {change !== undefined && (
          <p className="mt-1 text-base font-semibold text-bronze-dark">
            {change > 0
              ? `${change} points better than last time.`
              : change < 0
                ? `Last time you scored ${scoreOf(previous!)}%.`
                : 'The same score as last time.'}
          </p>
        )}
        {attempt.mode === 'self' && (
          <p className="mt-1 text-sm text-walnut">
            Without the mic, this score counts the words the highlight passed, minus the ones you marked wrong.
          </p>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={`flex flex-col-reverse rounded-2xl p-4 ${t.style}`}>
            <dt className="text-sm font-bold">
              {t.label} · <span className="font-hindi">{t.hindi}</span>
            </dt>
            <dd className="text-3xl font-bold tabular-nums">
              {t.value}{' '}
              <span className="text-sm font-semibold">{percent(t.value)} of the text</span>
            </dd>
          </div>
        ))}
      </dl>

      {mistakes.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-walnut-deep">
            Words you got wrong · <span className="font-hindi">इन्हें सुनें और दोहराएँ</span>
          </h3>
          <MistakeWords mistakes={mistakes.slice(0, MAX_PRACTICE_WORDS)} />
          <p className="mt-3 text-sm text-walnut">
            {mistakes.length > MAX_PRACTICE_WORDS && `And ${mistakes.length - MAX_PRACTICE_WORDS} more. `}
            These are saved in your practice list and shown in red before your next reading.
          </p>
        </div>
      )}

      <MissedText skipped={skipped} left={left} />

      <RetryButtons onRetry={onRetry} onClose={onClose} />
    </div>
  );
}

function RetryButtons({ onRetry, onClose }: { onRetry: () => void; onClose: () => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-burgundy px-6 text-sm font-bold text-ivory hover:bg-burgundy-dark transition-colors"
      >
        <RotateCcw className="h-4 w-4" /> Read again
      </button>
      <button
        type="button"
        onClick={onClose}
        className="min-h-12 rounded-full border border-burgundy px-6 text-sm font-bold text-burgundy hover:bg-burgundy-soft transition-colors"
      >
        All texts and scores
      </button>
    </div>
  );
}
