import { env } from "../config/env.js";
import { getOpenAiClient } from "../lib/openai.js";
import { parseJsonResponse } from "../lib/parseJsonResponse.js";
import { IDENTIFY_PROMPT } from "../prompts/identify.js";
import {
  normalizeDeviceInfo,
  type DeviceInfoDto,
} from "../schemas/aiSchemas.js";

export async function identifyDeviceFromImage(
  buffer: Buffer,
  mimeType: string,
): Promise<DeviceInfoDto> {
  const openai = getOpenAiClient();
  const base64 = buffer.toString("base64");
  const dataUrl = `data:${mimeType};base64,${base64}`;

  const response = await openai.chat.completions.create({
    model: env.openaiModel,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: IDENTIFY_PROMPT },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      },
    ],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Empty identify response from model");
  }

  const parsed = parseJsonResponse<Partial<DeviceInfoDto>>(text);
  return normalizeDeviceInfo(parsed);
}
