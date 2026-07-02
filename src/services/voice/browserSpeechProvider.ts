import type { VoiceInputProvider, VoiceListenCallbacks } from "./types.js";

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultLike[];
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

let activeRecognition: SpeechRecognitionLike | null = null;
let deliveredFinal = false;
let failedWithError = false;

function readTranscript(event: SpeechRecognitionEventLike): {
  interim: string;
  final: string;
} {
  let interim = "";
  let final = "";
  for (let i = 0; i < event.results.length; i++) {
    const result = event.results[i];
    const piece = result[0]?.transcript ?? "";
    if (result.isFinal) {
      final += piece;
    } else {
      interim += piece;
    }
  }
  return { interim: interim.trim(), final: final.trim() };
}

export const browserSpeechProvider: VoiceInputProvider = {
  id: "browser-speech",

  isSupported(): boolean {
    return getSpeechRecognitionCtor() !== null;
  },

  async startListening(callbacks: VoiceListenCallbacks): Promise<void> {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      throw new Error("Web Speech API is not supported in this browser");
    }

    activeRecognition?.abort();

    const recognition = new Ctor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    deliveredFinal = false;
    failedWithError = false;
    let lastHeard = "";

    recognition.onresult = (event) => {
      if (failedWithError) return;
      const { interim, final } = readTranscript(event);
      lastHeard = final || interim;
      if (lastHeard) {
        callbacks.onPartial?.(lastHeard);
      }
      if (final && !deliveredFinal) {
        deliveredFinal = true;
        callbacks.onFinal(final);
        callbacks.onStateChange?.("idle");
      }
    };

    recognition.onerror = (event) => {
      const code = (event as Event & { error?: string }).error ?? "unknown";
      if (code === "aborted") return;
      failedWithError = true;
      callbacks.onStateChange?.("idle");
      const retryable = code === "network" || code === "service-not-allowed";
      callbacks.onError(
        code === "not-allowed"
          ? "Microphone permission denied. Allow mic access or type your issue."
          : retryable
            ? `Browser speech unavailable (${code}). Trying server transcribe…`
            : `Voice input failed (${code}). Try typing instead.`,
      );
    };

    recognition.onend = () => {
      activeRecognition = null;
      if (failedWithError || deliveredFinal) return;
      if (lastHeard.trim()) {
        deliveredFinal = true;
        callbacks.onFinal(lastHeard.trim());
      }
      callbacks.onStateChange?.("idle");
    };

    activeRecognition = recognition;
    callbacks.onStateChange?.("listening");
    recognition.start();
  },

  stopListening(): void {
    activeRecognition?.stop();
  },

  abort(): void {
    failedWithError = true;
    activeRecognition?.abort();
    activeRecognition = null;
    deliveredFinal = false;
  },
};
