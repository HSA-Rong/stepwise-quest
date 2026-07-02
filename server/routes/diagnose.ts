import { Router } from "express";
import { isLlmConfigured } from "../config/env.js";
import { diagnoseIssue } from "../services/diagnoseService.js";

export function diagnoseRouter(): Router {
  const router = Router();

  router.post("/diagnose", async (req, res) => {
    try {
      if (!isLlmConfigured()) {
        return res.status(503).json({ error: "llm_not_configured" });
      }

      const { brand, model, category, issueText } = req.body ?? {};
      const text = typeof issueText === "string" ? issueText.trim() : "";

      if (!text) {
        return res.status(400).json({ error: "missing_fields" });
      }

      const diagnosis = await diagnoseIssue({
        brand: typeof brand === "string" ? brand : "",
        model: typeof model === "string" ? model : "",
        category: typeof category === "string" ? category : "",
        issueText: text,
      });

      return res.json(diagnosis);
    } catch (error) {
      console.error("Diagnose error:", error);
      return res.status(500).json({ error: "internal" });
    }
  });

  return router;
}
