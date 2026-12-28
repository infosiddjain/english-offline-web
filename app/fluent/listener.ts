/** A thin wrapper over the browser's speech recognition that keeps listening until told to stop. */

interface RecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export type ListenerError = 'blocked' | 'no-mic' | 'unavailable';

interface Handlers {
  onStart: () => void;
  onWords: (final: string, interim: string) => void;
  onError: (error: ListenerError) => void;
}

const getRecognition = () => {
  const w = window as RecognitionWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canListen = () => Boolean(getRecognition());

const ERRORS: Record<string, ListenerError> = {
  'not-allowed': 'blocked',
  'service-not-allowed': 'blocked',
  'audio-capture': 'no-mic',
  network: 'unavailable',
  'language-not-supported': 'unavailable',
};

const QUICK_END_MS = 1000;
const MAX_QUICK_ENDS = 6;

export function createListener(handlers: Handlers) {
  let active = false;
  let current: Recognition | null = null;
  let interim = '';
  let quickEnds = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const fail = (error: ListenerError) => {
    active = false;
    handlers.onError(error);
  };

  const open = () => {
    const Recognition = getRecognition();
    if (!Recognition) return fail('unavailable');
    const recognition = new Recognition();
    const openedAt = Date.now();
    current = recognition;
    interim = '';
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    // Chrome on Android repeats earlier words in continuous mode, so there it restarts after each phrase.
    recognition.continuous = !/android/i.test(navigator.userAgent);
    recognition.onstart = () => {
      if (current === recognition && active) handlers.onStart();
    };
    recognition.onresult = ({ resultIndex, results }) => {
      if (current !== recognition) return;
      quickEnds = 0;
      let final = '';
      interim = '';
      for (let i = resultIndex; i < results.length; i++) {
        if (results[i].isFinal) final += ` ${results[i][0].transcript}`;
        else interim += ` ${results[i][0].transcript}`;
      }
      handlers.onWords(final, interim);
    };
    recognition.onerror = ({ error }) => {
      if (current === recognition && active && ERRORS[error]) fail(ERRORS[error]);
    };
    recognition.onend = () => {
      if (current !== recognition) return;
      current = null;
      // Words the browser never marked final were still spoken.
      if (interim) handlers.onWords(interim, '');
      interim = '';
      if (!active) return;
      quickEnds = Date.now() - openedAt < QUICK_END_MS ? quickEnds + 1 : 0;
      if (quickEnds >= MAX_QUICK_ENDS) fail('unavailable');
      else timer = setTimeout(open, quickEnds * 200);
    };
    try {
      recognition.start();
    } catch {
      current = null;
      fail('unavailable');
    }
  };

  /** Ends the session at once and ignores anything it still reports. */
  const drop = () => {
    clearTimeout(timer);
    const old = current;
    current = null;
    interim = '';
    old?.abort();
  };

  return {
    start() {
      drop();
      active = true;
      quickEnds = 0;
      open();
    },
    /** Stops listening but still delivers the last words. */
    pause() {
      active = false;
      clearTimeout(timer);
      current?.stop();
    },
    cancel() {
      active = false;
      drop();
    },
  };
}
