import type { VoiceInputProvider, VoiceListenCallbacks } from "./types.js";
import { transcribeAudioBlob } from "./transcribeApi.js";

const RECORDER_TIMESLICE_MS = 250;

function pickRecorderMimeType(): string | undefined {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return undefined;
}

let mediaStream: MediaStream | null = null;
let mediaRecorder: MediaRecorder | null = null;
let recordedMimeType = "audio/webm";
let chunks: Blob[] = [];
let abortController: AbortController | null = null;

export const serverSpeechProvider: VoiceInputProvider = {
  id: "server-transcribe",

  isSupported(): boolean {
    return (
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined"
    );
  },

  async startListening(callbacks: VoiceListenCallbacks): Promise<void> {
    if (mediaRecorder?.state === "recording") {
      return;
    }

    abortController = new AbortController();
    chunks = [];

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      callbacks.onStateChange?.("idle");
      callbacks.onError(
        "Microphone permission denied. Allow mic access or type your issue.",
      );
      throw new Error("Microphone permission denied");
    }

    const mimeType = pickRecorderMimeType();
    mediaRecorder = mimeType
      ? new MediaRecorder(mediaStream, { mimeType })
      : new MediaRecorder(mediaStream);
    recordedMimeType = mediaRecorder.mimeType || mimeType || "audio/webm";

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    mediaRecorder.onerror = () => {
      callbacks.onStateChange?.("idle");
      callbacks.onError("Recording failed. Try again or type your issue.");
      cleanup();
    };

    mediaRecorder.onstop = () => {
      void uploadRecording(callbacks);
    };

    mediaRecorder.start(RECORDER_TIMESLICE_MS);
    callbacks.onStateChange?.("listening");
  },

  stopListening(): void {
    if (mediaRecorder?.state === "recording") {
      mediaRecorder.requestData();
      mediaRecorder.stop();
    } else {
      cleanup();
    }
  },

  abort(): void {
    abortController?.abort();
    if (mediaRecorder?.state === "recording") {
      mediaRecorder.stop();
    }
    cleanup();
  },
};

async function uploadRecording(callbacks: VoiceListenCallbacks): Promise<void> {
  const mimeType =
    recordedMimeType || mediaRecorder?.mimeType || chunks[0]?.type || "audio/webm";
  const blob = new Blob(chunks, { type: mimeType });
  cleanup();

  if (!blob.size) {
    callbacks.onStateChange?.("idle");
    callbacks.onError("No audio captured. Tap Voice, speak, then tap Stop.");
    return;
  }

  callbacks.onStateChange?.("processing");
  try {
    const text = await transcribeAudioBlob(blob, abortController?.signal);
    callbacks.onFinal(text);
  } catch (err) {
    if ((err as Error).name === "AbortError") return;
    console.warn("Server transcribe failed:", err);
    callbacks.onError(
      "Could not transcribe audio. Use demo text or type your issue.",
    );
  } finally {
    callbacks.onStateChange?.("idle");
    abortController = null;
  }
}

function cleanup(): void {
  mediaRecorder = null;
  chunks = [];
  if (mediaStream) {
    for (const track of mediaStream.getTracks()) track.stop();
    mediaStream = null;
  }
}
