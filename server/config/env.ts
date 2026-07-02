import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

dotenv.config({ path: path.join(projectRoot, ".env"), quiet: true });

export const env = {
  port: Number(process.env.PORT ?? 3001),
  openaiApiKey: (process.env.OPENAI_API_KEY ?? "").trim(),
  openaiBaseUrl: (process.env.OPENAI_BASE_URL ?? "").trim(),
  openaiModel: (process.env.OPENAI_MODEL ?? "gemini-2.5-flash").trim(),
} as const;

export function isLlmConfigured(): boolean {
  return Boolean(env.openaiApiKey && env.openaiBaseUrl && env.openaiModel);
}
