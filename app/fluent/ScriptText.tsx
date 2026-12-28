import { Fragment, memo } from 'react';
import type { ScriptWord, WordStatus } from './engine';

// Each colour also has its own underline, so the marks do not depend on colour alone.
const MARKS: Record<WordStatus, string> = {
  pending: 'text-ivory',
  correct: 'text-[#86e3a6]',
  wrong: 'text-[#ff9585] underline decoration-wavy decoration-2 underline-offset-[0.2em]',
  skipped: 'text-[#ffd966] underline decoration-dotted decoration-2 underline-offset-[0.2em]',
};
const LEFT = 'text-[#ffd966]';

interface WordProps {
  text: string;
  index: number;
  status: WordStatus;
  current: boolean;
  done: boolean;
}

const Word = memo(function Word({ text, index, status, current, done }: WordProps) {
  const mark = done && status === 'pending' ? LEFT : MARKS[status];
  return (
    <span
      data-word={index}
      data-status={status}
      className={current ? 'rounded-[0.2em] bg-bronze-light px-[0.08em] -mx-[0.08em] text-walnut-deep' : mark}
    >
      {text}
    </span>
  );
});

interface ScriptTextProps {
  script: ScriptWord[];
  statuses: WordStatus[];
  position: number;
  done: boolean;
}

export default function ScriptText({ script, statuses, position, done }: ScriptTextProps) {
  const paragraphs: number[][] = [];
  script.forEach((w, i) => (paragraphs[w.paragraph] ??= []).push(i));

  return paragraphs.map((indexes, p) => (
    <p key={p} className="mb-[0.9em]">
      {indexes.map((i) => (
        <Fragment key={i}>
          {!script[i].glued && ' '}
          <Word text={script[i].text} index={i} status={statuses[i]} current={!done && i === position} done={done} />
        </Fragment>
      ))}
    </p>
  ));
}
