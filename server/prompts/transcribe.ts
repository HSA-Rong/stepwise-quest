export const TRANSCRIBE_PROMPT = `Transcribe the spoken audio accurately.
The user is describing a problem with a home appliance.

Return ONLY valid JSON.
Do NOT use markdown.
Do NOT provide any explanation.
Do NOT wrap the response in code fences.

JSON format:
{
  "text": "exact transcription of what was said",
  "confidence": 0.9
}

Rules:
- text must be in the same language as the speech (usually English).
- If nothing intelligible was spoken, return { "text": "", "confidence": 0 }.
- confidence is a number between 0 and 1.`;
