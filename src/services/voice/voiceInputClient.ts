import { browserSpeechProvider } from "./browserSpeechProvider.js";
import { isLikelyQuestBrowser } from "./questDetect.js";
import { mockSpeechProvider } from "./mockSpeechProvider.js";
import { serverSpeechProvider } from "./serverSpeechProvider.js";
import type {
  VoiceInputProvider,
  VoiceListenCallbacks,
  VoiceListenState,
} from "./types.js";

export { DEMO_ISSUE_TEXT } from "./types.js";

function buildProviderChain(): VoiceInputProvider[] {
  const chain: VoiceInputProvider[] = [];
  const onQuest = isLikelyQuestBrowser();

  if (browserSpeechProvider.isSupported() && !onQuest) {
    chain.push(browserSpeechProvider);
  }
  if (serverSpeechProvider.isSupported()) {
    chain.push(serverSpeechProvider);
  }
  chain.push(mockSpeechProvider);
  return chain;
}

export class VoiceInputClient {
  private provider: VoiceInputProvider | null = null;
  private listening = false;
  private needsStop = false;

  get activeProviderId(): string | null {
    return this.provider?.id ?? null;
  }

  isListening(): boolean {
    return this.listening;
  }

  providerNeedsManualStop(): boolean {
    return this.provider?.id === "server-transcribe";
  }

  async startListening(callbacks: VoiceListenCallbacks): Promise<void> {
    if (this.listening) return;
    const chain = buildProviderChain();
    await this.tryProvider(chain, 0, callbacks);
  }

  private async tryProvider(
    chain: VoiceInputProvider[],
    index: number,
    callbacks: VoiceListenCallbacks,
  ): Promise<void> {
    if (index >= chain.length) {
      callbacks.onError("Voice input is not available.");
      return;
    }

    const provider = chain[index];
    if (!provider.isSupported()) {
      await this.tryProvider(chain, index + 1, callbacks);
      return;
    }

    try {
      this.provider = provider;
      this.listening = true;
      this.needsStop = provider.id === "server-transcribe";

      await provider.startListening({
        onPartial: callbacks.onPartial,
        onFinal: (text) => {
          this.listening = false;
          callbacks.onFinal(text);
        },
        onError: (message) => {
          this.listening = false;
          this.provider = null;

          if (provider.id !== "mock" && index + 1 < chain.length) {
            console.warn(`Voice provider ${provider.id} failed:`, message);
            void this.tryProvider(chain, index + 1, callbacks);
            return;
          }

          callbacks.onError(message);
        },
        onStateChange: (state: VoiceListenState) => {
          if (state === "idle" && provider.id !== "server-transcribe") {
            this.listening = false;
          }
          callbacks.onStateChange?.(state);
        },
      });
    } catch (err) {
      this.listening = false;
      this.provider = null;
      console.warn(`Voice provider ${provider.id} threw:`, err);
      await this.tryProvider(chain, index + 1, callbacks);
    }
  }

  stopListening(): void {
    if (!this.provider) return;
    this.provider.stopListening();
    if (this.needsStop) {
      this.listening = false;
    }
  }

  abort(): void {
    this.provider?.abort();
    this.provider = null;
    this.listening = false;
  }
}

export const voiceInputClient = new VoiceInputClient();
