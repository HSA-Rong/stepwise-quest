import type { TranscribeResponse } from "./types.js";

const API_BASE =
  typeof import.meta.env.VITE_API_BASE_URL === "string"
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "")
    : "";

export async function transcribeAudioBlob(
  blob: Blob,
  signal?: AbortSignal,
): Promise<string> {
  const form = new FormData();
  const filename = blob.type.includes("mp4") ? "speech.mp4" : "speech.webm";
  form.append("audio", blob, filename);

  const res = await fetch(`${API_BASE}/api/transcribe`, {
    method: "POST",
    body: form,
    signal,
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = (await res.json()) as { error?: string };
      detail = body.error ?? detail;
    } catch {
      /* ignore */
    }
    throw new Error(`Transcribe failed: HTTP ${res.status} ${detail}`);
  }

  const data = (await res.json()) as TranscribeResponse;
  const text = data.text?.trim();
  if (!text) {
    throw new Error("Transcribe returned empty text");
  }
  return text;
}
