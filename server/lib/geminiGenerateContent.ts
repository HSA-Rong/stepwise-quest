import { env } from "../config/env.js";

export interface GeminiInlinePart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
}

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string };
}

/** Native Gemini REST — used for audio (OpenAI-compat layer rejects input_audio). */
export async function geminiGenerateContent(
  parts: GeminiInlinePart[],
): Promise<string> {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${encodeURIComponent(env.openaiModel)}:generateContent?key=` +
    encodeURIComponent(env.openaiApiKey);

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    }),
  });

  const raw = await res.text();
  if (!res.ok) {
    throw new Error(`Gemini generateContent ${res.status}: ${raw.slice(0, 500)}`);
  }

  const data = JSON.parse(raw) as GeminiGenerateResponse;
  if (data.error?.message) {
    throw new Error(data.error.message);
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Empty Gemini response");
  }
  return text;
}
