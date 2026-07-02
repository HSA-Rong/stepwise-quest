import OpenAI from "openai";
import { env, isLlmConfigured } from "../config/env.js";

let client: OpenAI | null = null;

export function getOpenAiClient(): OpenAI {
  if (!isLlmConfigured()) {
    throw new Error("OPENAI_API_KEY, OPENAI_BASE_URL, and OPENAI_MODEL must be set");
  }
  if (!client) {
    client = new OpenAI({
      apiKey: env.openaiApiKey,
      baseURL: env.openaiBaseUrl,
    });
  }
  return client;
}
