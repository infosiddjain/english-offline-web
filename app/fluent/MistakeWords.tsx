import { Check } from 'lucide-react';
import SpeakButton from '../components/SpeakButton';
import type { Mistake } from './store';

interface MistakeWordsProps {
  mistakes: Mistake[];
  /** Shows a button that takes a word off the list. */
  onLearned?: (key: string) => void;
}

/** Words read wrongly, with what the browser heard instead. */
export default function MistakeWords({ mistakes, onLearned }: MistakeWordsProps) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {mistakes.map((m) => (
        <li key={m.key} className="flex items-center gap-2 rounded-2xl border border-danger/30 bg-danger-soft p-3 pl-4">
          <div className="min-w-0 flex-1 break-words">
            <p className="text-lg font-bold text-danger">{m.word}</p>
            {m.heard && <p className="text-sm text-walnut-deep">We heard: “{m.heard}”</p>}
            {m.count > 1 && <p className="text-sm text-walnut">Wrong in {m.count} readings</p>}
          </div>
          <SpeakButton text={m.word} className="min-h-10 min-w-10 justify-center" />
          <SpeakButton text={m.word} slow label="Slow" className="min-h-10" />
          {onLearned && (
            <button
              type="button"
              onClick={() => onLearned(m.key)}
              aria-label={`I have learned ${m.word}. Remove it.`}
              title="I have learned this word"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-success/40 bg-paper text-success hover:bg-success-soft"
            >
              <Check className="h-4 w-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
