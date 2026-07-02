import { env } from "../config/env.js";
import {
  isRepairCaseId,
  REPAIR_CASE_STEPS,
} from "../constants/repairCases.js";
import { getOpenAiClient } from "../lib/openai.js";
import { parseJsonResponse } from "../lib/parseJsonResponse.js";
import { buildDiagnosePrompt } from "../prompts/diagnose.js";
import {
  normalizeDiagnosis,
  type DiagnosisDto,
} from "../schemas/aiSchemas.js";

export interface DiagnoseInput {
  brand: string;
  model: string;
  category: string;
  issueText: string;
}

export async function diagnoseIssue(input: DiagnoseInput): Promise<DiagnosisDto> {
  const openai = getOpenAiClient();
  const prompt = buildDiagnosePrompt(
    input.brand,
    input.model,
    input.category,
    input.issueText,
  );

  const response = await openai.chat.completions.create({
    model: env.openaiModel,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Empty diagnose response from model");
  }

  const parsed = parseJsonResponse<Partial<DiagnosisDto>>(text);
  const rawCaseId = String(parsed.caseId ?? "");
  const caseId = isRepairCaseId(rawCaseId) ? rawCaseId : "vacuum-weak-suction";
  const stepsPreview = REPAIR_CASE_STEPS[caseId];

  return normalizeDiagnosis({ ...parsed, caseId }, stepsPreview);
}
