import { Router } from "express";
import multer from "multer";
import { isLlmConfigured } from "../config/env.js";
import { transcribeAudioBuffer } from "../services/transcribeService.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

export function transcribeRouter(): Router {
  const router = Router();

  router.post(
    "/transcribe",
    upload.single("audio"),
    async (req, res) => {
      try {
        if (!isLlmConfigured()) {
          return res.status(503).json({ error: "llm_not_configured" });
        }

        const file = req.file;
        if (!file?.buffer?.length) {
          return res.status(400).json({ error: "invalid_audio" });
        }

        const mimeType = file.mimetype || "audio/webm";
        if (!mimeType.startsWith("audio/")) {
          return res.status(400).json({ error: "invalid_audio" });
        }

        const result = await transcribeAudioBuffer(file.buffer, mimeType);
        if (!result.text) {
          return res.status(422).json({ error: "no_speech_detected" });
        }

        return res.json(result);
      } catch (error) {
        console.error("Transcribe error:", error);
        const message =
          error instanceof Error ? error.message : "Transcribe failed";
        return res.status(500).json({ error: "internal", message });
      }
    },
  );

  return router;
}
