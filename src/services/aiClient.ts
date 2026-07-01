import type { DeviceInfo, DiagnosisResult } from "../types/repair.js";
import { VACUUM_WEAK_SUCTION } from "./repairCaseRegistry.js";

const MOCK_DEVICE: DeviceInfo = {
  brand: "Miele",
  model: "Triflex HX2 Cat & Dog Obsidianblack",
  confidence: 0.92,
  category: "Akku-Staubsauger",
  reason: "Cordless stick vacuum detected from visual features.",
};

const SUCTION_KEYWORDS =
  /suction|weak|power|strength|suck|吸力|变弱|不够/i;

/** Mock identify — always returns demo vacuum for stable demos. */
export async function identifyDevice(
  _imageBlob: Blob | null,
  signal?: AbortSignal,
): Promise<DeviceInfo> {
  await delay(900, signal);
  return { ...MOCK_DEVICE };
}

/** Mock diagnose — maps suction-related issues to dust bin / filter case. */
export async function diagnoseIssue(
  _device: DeviceInfo,
  issueText: string,
  signal?: AbortSignal,
): Promise<DiagnosisResult> {
  await delay(800, signal);

  const matches = SUCTION_KEYWORDS.test(issueText);

  return {
    caseId: VACUUM_WEAK_SUCTION.caseId,
    summary: matches
      ? "Weak suction is likely caused by a blocked dust bin or filter."
      : "Start with the dust bin and filter — blockages are the most common cause of weak suction.",
    probableCause: "Blocked dust bin or clogged filter",
    confidence: matches ? 0.88 : 0.72,
    stepsPreview: VACUUM_WEAK_SUCTION.steps.map((s) => s.instruction),
  };
}

export { MOCK_DEVICE };

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}
