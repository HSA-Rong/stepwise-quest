#!/usr/bin/env node
/** Quick check: is the AI server up and reading .env? */
const port = process.env.PORT ?? 3001;
const url = `http://localhost:${port}/api/health`;

try {
  const res = await fetch(url);
  const body = await res.json();
  console.log(JSON.stringify(body, null, 2));
  if (!body.llmConfigured) {
    console.error(
      "\nLLM not configured on this server process. Restart after adding .env, or kill the old server on port",
      port,
    );
    process.exit(1);
  }
} catch {
  console.error(`Cannot reach ${url}`);
  console.error("Start the server: npm run dev:server  (or npm run dev:all)");
  process.exit(1);
}
