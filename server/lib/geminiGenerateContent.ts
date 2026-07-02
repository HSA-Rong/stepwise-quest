import { env } from "../config/env.js";

export interface GeminiInlinePart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
}

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string; code?: number; status?: string };
}

function resolveGeminiApiRoot(): string {
  const raw = env.openaiBaseUrl.trim();
  if (raw.includes("generativelanguage.googleapis.com")) {
    return raw.replace(/\/openai\/?$/, "").replace(/\/$/, "");
  }
  return "https://generativelanguage.googleapis.com/v1beta";
}

function toNativeParts(parts: GeminiInlinePart[]): Array<Record<string, unknown>> {
  return parts.map((part) => {
    if (part.text) return { text: part.text };
    if (part.inlineData) {
      return {
        inline_data: {
          mime_type: part.inlineData.mimeType,
          data: part.inlineData.data,
        },
      };
    }
    return {};
  });
}

async function postGenerateContent(
  url: string,
  headers: Record<string, string>,
  parts: GeminiInlinePart[],
): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({
      contents: [{ role: "user", parts: toNativeParts(parts) }],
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

/** Native Gemini REST — same API key as OpenAI-compat identify/diagnose. */
export async function geminiGenerateContent(
  parts: GeminiInlinePart[],
): Promise<string> {
  const apiRoot = resolveGeminiApiRoot();
  const models = [env.openaiModel, "gemini-2.0-flash", "gemini-1.5-flash"].filter(
    (m, i, arr) => arr.indexOf(m) === i,
  );

  const authAttempts: Record<string, string>[] = [
    { Authorization: `Bearer ${env.openaiApiKey}` },
    { "x-goog-api-key": env.openaiApiKey },
  ];

  let lastError: Error | null = null;

  for (const model of models) {
    const url = `${apiRoot}/models/${model}:generateContent`;
    for (const headers of authAttempts) {
      try {
        return await postGenerateContent(url, headers, parts);
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        console.warn(
          `Gemini native transcribe failed (model=${model}, auth=${Object.keys(headers)[0]}):`,
          lastError.message,
        );
      }
    }
  }

  throw lastError ?? new Error("Gemini generateContent failed");
}
