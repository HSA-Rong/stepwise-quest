import { env } from "../config/env.js";
import { geminiGenerateContent } from "../lib/geminiGenerateContent.js";
import { getOpenAiClient } from "../lib/openai.js";
import { parseJsonResponse } from "../lib/parseJsonResponse.js";
import { TRANSCRIBE_PROMPT } from "../prompts/transcribe.js";
import {
  normalizeTranscribe,
  type TranscribeDto,
} from "../schemas/transcribeSchemas.js";

/** Map recorder MIME to Gemini inlineData mimeType. */
function geminiAudioMime(mimeType: string): string {
  const m = mimeType.toLowerCase();
  if (m.includes("webm")) return "audio/webm";
  if (m.includes("mp4") || m.includes("m4a")) return "audio/mp4";
  if (m.includes("ogg")) return "audio/ogg";
  if (m.includes("mpeg") || m.includes("mp3")) return "audio/mpeg";
  if (m.includes("wav")) return "audio/wav";
  return "audio/webm";
}

function mimeFallbacks(mimeType: string): string[] {
  const primary = geminiAudioMime(mimeType);
  const ordered = [primary, "audio/mp4", "audio/ogg", "audio/mpeg", "audio/wav"];
  return [...new Set(ordered)];
}

const OPENAI_AUDIO_FORMATS = ["webm", "mp4", "ogg", "mpeg", "wav"] as const;

async function transcribeViaNative(
  base64: string,
  geminiMime: string,
): Promise<TranscribeDto> {
  const text = await geminiGenerateContent([
    { text: TRANSCRIBE_PROMPT },
    { inlineData: { mimeType: geminiMime, data: base64 } },
  ]);
  return normalizeTranscribe(parseJsonResponse<Partial<TranscribeDto>>(text));
}

async function transcribeViaOpenAiCompat(
  base64: string,
  format: string,
): Promise<TranscribeDto> {
  const openai = getOpenAiClient();
  const response = await openai.chat.completions.create({
    model: env.openaiModel,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: TRANSCRIBE_PROMPT },
          {
            type: "input_audio",
            input_audio: { data: base64, format },
          },
        ] as never,
      },
    ],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Empty OpenAI-compat transcribe response");
  }
  return normalizeTranscribe(parseJsonResponse<Partial<TranscribeDto>>(text));
}

export async function transcribeAudioBuffer(
  buffer: Buffer,
  mimeType: string,
): Promise<TranscribeDto> {
  const base64 = buffer.toString("base64");
  let lastError: Error | null = null;

  // 1) Native Gemini REST (Bearer — same key style as identify via OpenAI SDK)
  for (const geminiMime of mimeFallbacks(mimeType)) {
    try {
      return await transcribeViaNative(base64, geminiMime);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.warn(`Native transcribe mime ${geminiMime}:`, lastError.message);
    }
  }

  // 2) OpenAI-compatible /chat/completions + input_audio (same baseURL as identify)
  for (const format of OPENAI_AUDIO_FORMATS) {
    try {
      return await transcribeViaOpenAiCompat(base64, format);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const status = (err as { status?: number }).status;
      console.warn(
        `OpenAI-compat transcribe format ${format}${status ? ` (${status})` : ""}:`,
        lastError.message,
      );
    }
  }

  throw lastError ?? new Error("Transcribe failed");
}
