export const DEMO_ISSUE_TEXT =
  "The suction has gotten really weak lately";

export type VoiceListenState = "idle" | "listening" | "processing";

export interface VoiceListenCallbacks {
  onPartial?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
  onStateChange?: (state: VoiceListenState) => void;
}

export interface VoiceInputProvider {
  readonly id: string;
  isSupported(): boolean;
  startListening(callbacks: VoiceListenCallbacks): Promise<void>;
  stopListening(): void;
  abort(): void;
}

export interface TranscribeResponse {
  text: string;
  confidence?: number;
}
