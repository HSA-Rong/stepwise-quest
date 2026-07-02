import type { VoiceInputProvider, VoiceListenCallbacks } from "./types.js";

export const mockSpeechProvider: VoiceInputProvider = {
  id: "mock",

  isSupported(): boolean {
    return true;
  },

  async startListening(callbacks: VoiceListenCallbacks): Promise<void> {
    callbacks.onStateChange?.("idle");
    callbacks.onError(
      "Voice input is not available. Use demo text or type your issue.",
    );
  },

  stopListening(): void {},

  abort(): void {},
};
