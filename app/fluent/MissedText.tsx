import SpeakButton from '../components/SpeakButton';
import type { Passage } from './engine';

const words = (n: number) => `${n} ${n === 1 ? 'word' : 'words'}`;

/** The parts of the text that were jumped over, and the part after the reader stopped. */
export default function MissedText({ skipped, left }: { skipped: Passage[]; left: Passage[] }) {
  const total = (passages: Passage[]) => passages.reduce((n, p) => n + p.count, 0);
  const box = 'mt-3 max-h-72 overflow-y-auto rounded-2xl border border-bronze/30 bg-bronze-soft/60 px-4';

  return (
    <>
      {skipped.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-walnut-deep">
            You skipped {words(total(skipped))} · <span className="font-hindi">ये छोड़ दिया</span>
          </h3>
          <ul className={`${box} divide-y divide-bronze/30`} tabIndex={0} aria-label="Skipped words">
            {skipped.map((p) => (
              <li key={p.start} className="flex items-center gap-3 py-3">
                <p className="min-w-0 flex-1 break-words text-base font-semibold text-walnut-deep">{p.text}</p>
                <span className="shrink-0 text-sm text-walnut">{words(p.count)}</span>
                <SpeakButton text={p.text} className="min-h-10 min-w-10 justify-center" />
              </li>
            ))}
          </ul>
        </div>
      )}
      {left.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-walnut-deep">
            {words(total(left))} left to read · <span className="font-hindi">इतना बच गया</span>
          </h3>
          <div className={`${box} py-3`} tabIndex={0} role="region" aria-label="Text left to read">
            {left.map((p) => (
              <p key={p.start} className="mb-2 break-words text-base leading-relaxed text-walnut-deep last:mb-0">
                {p.text}
              </p>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
