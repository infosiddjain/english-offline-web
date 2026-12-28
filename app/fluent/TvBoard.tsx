'use client';

import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { ArrowLeft, Flag, Maximize2, Mic, Minimize2, Minus, Pause, Play, Plus, ZoomIn, ZoomOut } from 'lucide-react';
import {
  MAX_SECONDS,
  MIN_SECONDS,
  ReadingTracker,
  countWords,
  formatTime,
  parseScript,
  passagesWith,
  secondsFor,
  type Passage,
  type TrackerView,
} from './engine';
import { canListen, createListener, type ListenerError } from './listener';
import Result from './Result';
import ScriptText from './ScriptText';
import { attemptStore, findMistakes, mistakeStore, updateMistakes, type Attempt, type Mistake, type SavedText } from './store';

type Phase = 'ready' | 'starting' | 'reading' | 'paused' | 'done';
type Mode = Attempt['mode'];

interface TvBoardProps {
  lesson: SavedText;
  attempts: Attempt[];
  onClose: () => void;
}

const FONT_SIZES = [16, 20, 24, 30, 36, 44, 54, 66, 80];
const FONT_KEY = 'english-offline-fluent-size';
const DEFAULT_SIZE = 3;
const TICK_MS = 200;
const TIME_STEP = 30;
/** Later words can still change the match, so wait a moment before ending on the last word. */
const LAST_WORD_WAIT_MS = 1000;

const ERROR_TEXT: Record<ListenerError, string> = {
  blocked: 'The microphone is blocked. Allow it in your browser’s site settings and start again, or read without the mic.',
  'no-mic': 'No microphone was found. Connect one and start again, or read without the mic.',
  unavailable:
    'Your browser’s speech service did not respond. It may need the internet. Try again, or read without the mic.',
};

const noopSubscribe = () => () => {};

const savedSize = () => {
  try {
    const saved = Number(localStorage.getItem(FONT_KEY) ?? DEFAULT_SIZE);
    return Number.isInteger(saved) && saved in FONT_SIZES ? saved : DEFAULT_SIZE;
  } catch {
    return DEFAULT_SIZE;
  }
};

export default function TvBoard({ lesson, attempts, onClose }: TvBoardProps) {
  const script = useMemo(() => parseScript(lesson.text), [lesson.text]);
  const autoLimit = secondsFor(script.length);
  const micSupported = useSyncExternalStore(noopSubscribe, canListen, () => true);

  const mistakes = useSyncExternalStore(mistakeStore.subscribe, mistakeStore.read, mistakeStore.readOnServer);

  const [phase, setPhase] = useState<Phase>('ready');
  const [mode, setMode] = useState<Mode>('mic');
  const [limit, setLimit] = useState(autoLimit);
  const [elapsed, setElapsed] = useState(0);
  const [view, setView] = useState<TrackerView>(() => new ReadingTracker(script).view());
  const [error, setError] = useState<ListenerError | null>(null);
  const [size, setSize] = useState(savedSize);
  const [expanded, setExpanded] = useState(false);
  const [result, setResult] = useState<{
    attempt: Attempt;
    previous: Attempt | undefined;
    mistakes: Mistake[];
    skipped: Passage[];
    left: Passage[];
  } | null>(null);

  const tracker = useRef<ReadingTracker | null>(null);
  const listener = useRef<ReturnType<typeof createListener> | null>(null);
  const clock = useRef({ elapsed: 0, last: 0, guide: 0 });
  const board = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const resultBox = useRef<HTMLDivElement>(null);

  const running = phase === 'starting' || phase === 'reading' || phase === 'paused';

  const finish = () => {
    // The clock, the last word and the button can all end the reading; only the first counts.
    const t = tracker.current;
    if (!t) return;
    tracker.current = null;
    listener.current?.cancel();
    t.close();
    const final = t.view();
    const counts = countWords(final.statuses);
    const now = new Date();
    const attempt: Attempt = {
      ...counts,
      id: String(now.getTime()),
      textId: lesson.id,
      title: lesson.title,
      at: now.toISOString(),
      seconds: Math.min(limit, Math.round(clock.current.elapsed)),
      limit,
      mode,
    };
    const previous = attempts.find((a) => a.textId === lesson.id && a.mode === mode);
    setView(final);
    setResult({
      attempt,
      previous,
      mistakes: findMistakes(script, final),
      skipped: passagesWith('skipped', script, final.statuses),
      left: passagesWith('pending', script, final.statuses),
    });
    setPhase('done');
    setExpanded(false);
    if (document.fullscreenElement) void document.exitFullscreen();
    if (counts.left < counts.total) {
      attemptStore.write([attempt, ...attemptStore.read()]);
      updateMistakes(script, final, mode);
    }
  };

  const begin = (nextMode: Mode) => {
    const t = new ReadingTracker(script);
    tracker.current = t;
    clock.current = { elapsed: 0, last: 0, guide: 0 };
    window.speechSynthesis?.cancel();
    setMode(nextMode);
    setElapsed(0);
    setError(null);
    setResult(null);
    setView(t.view());
    if (nextMode === 'self') {
      setPhase('reading');
      return;
    }
    setPhase('starting');
    listener.current?.cancel();
    listener.current = createListener({
      // The clock waits here until the visitor has allowed the microphone.
      onStart: () => setPhase('reading'),
      onWords: (final, interim) => {
        if (tracker.current !== t) return;
        t.hear(final, interim);
        setView(t.view());
      },
      onError: (e) => {
        setError(e);
        setPhase(clock.current.elapsed ? 'paused' : 'ready');
      },
    });
    listener.current.start();
  };

  const pause = () => {
    listener.current?.pause();
    setPhase('paused');
  };

  const resume = () => {
    setError(null);
    if (mode === 'self') return setPhase('reading');
    setPhase('starting');
    listener.current?.start();
  };

  const reset = () => {
    setPhase('ready');
    setResult(null);
    setElapsed(0);
    setView(new ReadingTracker(script).view());
    screen.current?.scrollTo({ top: 0 });
  };

  const onTick = useEffectEvent(() => {
    const c = clock.current;
    const now = performance.now();
    const passed = (now - c.last) / 1000;
    c.last = now;
    c.elapsed += passed;
    setElapsed(Math.min(limit, c.elapsed));
    const t = tracker.current;
    if (mode === 'self' && t) {
      c.guide += (passed * script.length) / limit;
      if (Math.floor(c.guide) > view.position) {
        t.moveTo(Math.floor(c.guide), 'correct');
        setView(t.view());
      }
    }
    if (c.elapsed >= limit) finish();
  });

  useEffect(() => {
    if (phase !== 'reading') return;
    clock.current.last = performance.now();
    const timer = setInterval(() => onTick(), TICK_MS);
    return () => clearInterval(timer);
  }, [phase]);

  const onLastWord = useEffectEvent(finish);
  const atEnd = phase === 'reading' && view.position >= script.length;
  useEffect(() => {
    if (!atEnd) return;
    const timer = setTimeout(() => onLastWord(), LAST_WORD_WAIT_MS);
    return () => clearTimeout(timer);
  }, [atEnd]);

  useEffect(() => () => listener.current?.cancel(), []);

  // A phone must not go dark in the middle of a reading.
  useEffect(() => {
    if (phase !== 'reading') return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    navigator.wakeLock
      ?.request('screen')
      .then((l) => {
        if (over) void l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      over = true;
      void lock?.release();
    };
  }, [phase]);

  // Bring the whole board into view when it opens and when a reading starts, and the score when it ends.
  useEffect(() => {
    if (phase === 'done') resultBox.current?.scrollIntoView({ block: 'nearest' });
    else if (phase === 'ready' || phase === 'starting') board.current?.scrollIntoView({ block: 'start' });
  }, [phase]);

  // Keep the current word a little above the middle of the screen.
  useEffect(() => {
    if (!running) return;
    const box = screen.current;
    const word = box?.querySelector<HTMLElement>(`[data-word="${view.position}"]`);
    if (!box || !word) return;
    const offset = word.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: box.scrollTop + offset - box.clientHeight * 0.38, behavior: calm ? 'auto' : 'smooth' });
  }, [view.position, size, expanded, running]);

  useEffect(() => {
    if (!expanded) return;
    const onChange = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setExpanded(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [expanded]);

  const toggleExpanded = () => {
    if (expanded) {
      if (document.fullscreenElement) void document.exitFullscreen();
      setExpanded(false);
    } else {
      setExpanded(true);
      // iPhones have no element fullscreen; there the board still fills the page.
      board.current?.requestFullscreen?.().catch(() => {});
    }
  };

  const zoom = (by: number) => {
    const next = Math.min(FONT_SIZES.length - 1, Math.max(0, size + by));
    setSize(next);
    try {
      localStorage.setItem(FONT_KEY, String(next));
    } catch {
      // Storage is blocked; the size lasts for this visit.
    }
  };

  const changeLimit = (by: number) => setLimit(Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, limit + by)));

  const onWordClick = (e: MouseEvent) => {
    const t = tracker.current;
    const word = (e.target as HTMLElement).closest<HTMLElement>('[data-word]');
    if (!t || !word || !running) return;
    const index = Number(word.dataset.word);
    if (index > view.position) {
      t.moveTo(index, 'skipped');
      clock.current.guide = index;
      // Drop speech heard before the jump.
      if (mode === 'mic' && phase === 'reading') listener.current?.start();
    } else if (mode === 'self' && index < view.position) {
      t.toggleWrong(index);
    } else return;
    setView(t.view());
  };

  // Before a reading, words missed in earlier readings are red as a reminder.
  const toPractise = useMemo(() => {
    const keys = new Set(mistakes.map((m) => m.key));
    return script.map((w) => (keys.has(w.key) ? 'wrong' : 'pending'));
  }, [mistakes, script]);
  const reminders = phase === 'ready' && toPractise.includes('wrong');

  const counts = countWords(view.statuses);
  const remaining = limit - elapsed;
  const hurry = running && remaining <= 30;
  const control =
    'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-ivory/30 px-3 text-sm font-bold text-ivory hover:bg-ivory/15 disabled:opacity-40 transition-colors';
  const primary =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bronze-light px-6 text-sm font-bold text-walnut-deep hover:bg-ivory transition-colors';

  return (
    <div>
      <button
        type="button"
        onClick={onClose}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-burgundy hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> All texts
      </button>

      <div
        ref={board}
        className={`flex scroll-mt-20 flex-col bg-[#1b1210] text-ivory ${
          expanded ? 'fixed inset-0 z-[60]' : 'h-[min(80svh,44rem)] rounded-[2rem] border-[10px] border-walnut-deep shadow-2xl'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-ivory/15 px-4 py-3 sm:px-6">
          <h2 className="min-w-0 basis-full truncate sm:flex-1 sm:basis-0 font-serif text-lg font-semibold">{lesson.title}</h2>
          <p
            className={`text-2xl font-bold tabular-nums ${hurry ? 'text-[#ff9585]' : ''}`}
            role="timer"
            aria-label="Time left"
          >
            {formatTime(Math.ceil(remaining))}
          </p>
          <div className="flex gap-2">
            <button type="button" className={control} onClick={() => zoom(-1)} disabled={size === 0} aria-label="Smaller text">
              <ZoomOut className="h-5 w-5" />
            </button>
            <button
              type="button"
              className={control}
              onClick={() => zoom(1)}
              disabled={size === FONT_SIZES.length - 1}
              aria-label="Bigger text"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <button type="button" className={control} onClick={toggleExpanded} aria-label={expanded ? 'Exit full screen' : 'Full screen'}>
              {expanded ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <div className="h-1.5 bg-ivory/10" aria-hidden>
          <div
            className={`h-full origin-left ${hurry ? 'bg-[#ff9585]' : 'bg-bronze-light'}`}
            style={{ transform: `scaleX(${Math.max(0, remaining / limit)})` }}
          />
        </div>

        <div
          ref={screen}
          onClick={onWordClick}
          tabIndex={0}
          role="region"
          aria-label="Text to read"
          className="min-h-0 flex-1 overflow-y-auto px-5 py-6 font-medium leading-[1.6] break-words sm:px-10"
          style={{ fontSize: FONT_SIZES[size] }}
        >
          <ScriptText script={script} statuses={phase === 'ready' ? toPractise : view.statuses} position={running ? view.position : -1} done={phase === 'done'} />
        </div>

        <div className="space-y-3 border-t border-ivory/15 px-4 py-4 sm:px-6">
          {error && (
            <p role="alert" className="text-sm font-semibold text-[#ff9585]">
              {ERROR_TEXT[error]}
            </p>
          )}

          {phase === 'ready' && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                {micSupported && (
                  <button type="button" className={primary} onClick={() => begin('mic')}>
                    <Mic className="h-4 w-4" /> Start speaking
                  </button>
                )}
                <button
                  type="button"
                  className={micSupported ? `${control} h-12 px-5` : primary}
                  onClick={() => begin('self')}
                >
                  <Play className="h-4 w-4" /> Read without mic
                </button>
                <div className="flex items-center gap-2 sm:ml-auto">
                  <button type="button" className={control} onClick={() => changeLimit(-TIME_STEP)} disabled={limit <= MIN_SECONDS} aria-label="Less time">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-bold tabular-nums" aria-live="polite">
                    {formatTime(limit)} min
                  </span>
                  <button type="button" className={control} onClick={() => changeLimit(TIME_STEP)} disabled={limit >= MAX_SECONDS} aria-label="More time">
                    <Plus className="h-4 w-4" />
                  </button>
                  {limit !== autoLimit && (
                    <button type="button" className={control} onClick={() => setLimit(autoLimit)}>
                      Auto
                    </button>
                  )}
                </div>
              </div>
              {reminders && (
                <p className="text-sm font-semibold text-[#ff9585]">
                  Red words are the ones you got wrong before. <span className="font-hindi">इन पर ध्यान दें।</span>
                </p>
              )}
              <p className="text-sm text-ivory/85">
                {micSupported
                  ? 'Your browser turns your voice into text to check each word. Chrome sends the audio to Google for this. We do not store it.'
                  : 'This browser cannot check your voice. Use Chrome, Edge or Safari for that. Without the mic, the highlight sets the pace.'}
              </p>
            </>
          )}

          {running && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                {phase === 'paused' ? (
                  <button type="button" className={primary} onClick={resume}>
                    <Play className="h-4 w-4" /> Continue
                  </button>
                ) : (
                  <button type="button" className={primary} onClick={pause}>
                    <Pause className="h-4 w-4" /> Pause
                  </button>
                )}
                <button type="button" className={`${control} h-12 px-5`} onClick={finish}>
                  <Flag className="h-4 w-4" /> Finish
                </button>
                <p className="text-sm font-bold tabular-nums sm:ml-auto">
                  <span className="text-[#86e3a6]">{counts.correct} right</span> ·{' '}
                  <span className="text-[#ff9585]">{counts.wrong} wrong</span> ·{' '}
                  <span className="text-[#ffd966]">{counts.skipped} skipped</span> · {counts.left} left
                </p>
              </div>
              <p className="text-sm text-ivory/85">
                {phase === 'starting' && 'Waiting for the microphone. Allow it if your browser asks.'}
                {phase === 'paused' && 'Paused. The clock has stopped.'}
                {phase === 'reading' &&
                  (mode === 'mic'
                    ? 'Listening. Lost your place? Tap the word you want to read from.'
                    : 'Read with the highlight. Tap a word you got wrong, or tap ahead to move on.')}
              </p>
            </>
          )}

          {phase === 'done' && (
            <p className="text-sm font-semibold">
              <span className="text-[#86e3a6]">Green: right</span> · <span className="text-[#ff9585]">Red: wrong</span> ·{' '}
              <span className="text-[#ffd966]">Yellow: not spoken</span>
            </p>
          )}
        </div>
      </div>
      {!expanded && <div aria-hidden className="mx-auto h-4 w-1/3 rounded-b-2xl bg-walnut-deep" />}

      {result && (
        <div ref={resultBox} className="scroll-mb-6">
          <Result {...result} onRetry={reset} onClose={onClose} />
        </div>
      )}
    </div>
  );
}
