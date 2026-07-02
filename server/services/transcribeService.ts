import { geminiGenerateContent } from "../lib/geminiGenerateContent.js";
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

export async function transcribeAudioBuffer(
  buffer: Buffer,
  mimeType: string,
): Promise<TranscribeDto> {
  const base64 = buffer.toString("base64");
  const geminiMime = geminiAudioMime(mimeType);

  const text = await geminiGenerateContent([
    { text: TRANSCRIBE_PROMPT },
    { inlineData: { mimeType: geminiMime, data: base64 } },
  ]);

  const parsed = parseJsonResponse<Partial<TranscribeDto>>(text);
  return normalizeTranscribe(parsed);
}
