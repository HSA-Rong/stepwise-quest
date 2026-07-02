import { REPAIR_CASE_IDS } from "../constants/repairCases.js";

export function buildDiagnosePrompt(
  brand: string,
  model: string,
  category: string,
  issueText: string,
): string {
  const deviceLabel = [brand, model].filter(Boolean).join(" ") || "Household appliance";

  return `You are a professional household appliance repair assistant.

Appliance: ${deviceLabel}
Category: ${category || "Unknown"}
Reported issue: ${issueText}

Choose the most likely repair case from this list ONLY:
${REPAIR_CASE_IDS.map((id) => `- ${id}`).join("\n")}

Return ONLY valid JSON.
Do NOT use markdown.
Do NOT provide any explanation.
Do NOT wrap the response in code fences.

JSON format:
{
  "caseId": "vacuum-weak-suction",
  "summary": "One or two sentences for the user.",
  "probableCause": "Short cause label.",
  "confidence": 0.88
}

Rules:
- caseId MUST be exactly one value from the list above.
- confidence is a number between 0 and 1.
- Focus on safe, practical at-home troubleshooting.`;
}
