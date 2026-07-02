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

  if (onQuest) {
    if (serverSpeechProvider.isSupported()) chain.push(serverSpeechProvider);
  } else {
    if (browserSpeechProvider.isSupported()) chain.push(browserSpeechProvider);
    if (serverSpeechProvider.isSupported()) chain.push(serverSpeechProvider);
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

  private abortCurrentProvider(): void {
    this.provider?.abort();
    this.provider = null;
    this.listening = false;
    this.needsStop = false;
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

    this.abortCurrentProvider();

    try {
      this.provider = provider;
      this.listening = true;
      this.needsStop = provider.id === "server-transcribe";

      await provider.startListening({
        onPartial: callbacks.onPartial,
        onFinal: (text) => {
          this.listening = false;
          this.provider = null;
          callbacks.onFinal(text);
        },
        onError: (message) => {
          const canFallback = provider.id !== "mock" && index + 1 < chain.length;
          if (canFallback) {
            console.warn(`Voice provider ${provider.id} failed:`, message);
            this.abortCurrentProvider();
            void this.tryProvider(chain, index + 1, callbacks);
            return;
          }
          this.abortCurrentProvider();
          callbacks.onError(message);
        },
        onStateChange: (state: VoiceListenState) => {
          if (state === "idle" && provider.id !== "server-transcribe") {
            this.listening = false;
          }
          if (state === "listening") {
            this.listening = true;
          }
          callbacks.onStateChange?.(state);
        },
      });
    } catch (err) {
      console.warn(`Voice provider ${provider.id} threw:`, err);
      this.abortCurrentProvider();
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
    this.abortCurrentProvider();
  }
}

export const voiceInputClient = new VoiceInputClient();
