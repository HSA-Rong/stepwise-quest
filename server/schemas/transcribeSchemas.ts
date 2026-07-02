export interface TranscribeDto {
  text: string;
  confidence: number;
}

export function normalizeTranscribe(raw: Partial<TranscribeDto>): TranscribeDto {
  const text = String(raw.text ?? "").trim();
  const confidence =
    typeof raw.confidence === "number" && Number.isFinite(raw.confidence)
      ? Math.min(1, Math.max(0, raw.confidence))
      : text
        ? 0.85
        : 0;
  return { text, confidence };
}

function audioFormatFromMime(mimeType: string): string {
  if (mimeType.includes("mp4") || mimeType.includes("m4a")) return "mp4";
  if (mimeType.includes("mpeg") || mimeType.includes("mp3")) return "mp3";
  if (mimeType.includes("wav")) return "wav";
  if (mimeType.includes("ogg")) return "ogg";
  return "webm";
}

export { audioFormatFromMime };
