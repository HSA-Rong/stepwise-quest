import { Router } from "express";
import multer from "multer";
import { isLlmConfigured } from "../config/env.js";
import { identifyDeviceFromImage } from "../services/identifyService.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

export function identifyRouter(): Router {
  const router = Router();

  router.post(
    "/identify",
    upload.single("image"),
    async (req, res) => {
      try {
        if (!isLlmConfigured()) {
          return res.status(503).json({ error: "llm_not_configured" });
        }

        const file = req.file;
        if (!file?.buffer?.length) {
          return res.status(400).json({ error: "invalid_image" });
        }

        const mimeType = file.mimetype || "image/jpeg";
        if (!mimeType.startsWith("image/")) {
          return res.status(400).json({ error: "invalid_image" });
        }

        const device = await identifyDeviceFromImage(file.buffer, mimeType);
        return res.json(device);
      } catch (error) {
        console.error("Identify error:", error);
        return res.status(500).json({ error: "internal" });
      }
    },
  );

  return router;
}
