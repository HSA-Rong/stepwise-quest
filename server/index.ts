import cors from "cors";
import express from "express";
import { env, isLlmConfigured } from "./config/env.js";
import { diagnoseRouter } from "./routes/diagnose.js";
import { identifyRouter } from "./routes/identify.js";
import { transcribeRouter } from "./routes/transcribe.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    llmConfigured: isLlmConfigured(),
    model: env.openaiModel,
    pid: process.pid,
  });
});

app.use("/api", identifyRouter());
app.use("/api", diagnoseRouter());
app.use("/api", transcribeRouter());

const httpServer = app.listen(env.port, () => {
  console.log(`StepWise AI server listening on http://localhost:${env.port} (pid ${process.pid})`);
  if (isLlmConfigured()) {
    console.log(`LLM: configured (${env.openaiModel})`);
  } else {
    console.warn(
      "LLM: NOT configured — create .env in project root with OPENAI_API_KEY, OPENAI_BASE_URL, OPENAI_MODEL, then restart this server.",
    );
  }
  console.log(`Health check: http://localhost:${env.port}/api/health`);
});

httpServer.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `\nPort ${env.port} is already in use by another process (often an old server started before .env existed).`,
    );
    console.error("Fix: stop the old server, then run again.");
    console.error("  Windows: netstat -ano | findstr :3001  then  taskkill /PID <pid> /F");
    console.error("  Or close the terminal that is running npm run dev:server\n");
    process.exit(1);
  }
  throw err;
});
