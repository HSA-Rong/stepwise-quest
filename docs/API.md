# StepWise Backend API

Contract between the StepWise client and backend services.

**Base URL (development):** same origin via Vite proxy — requests go to `/api/*` on port `8081`, proxied to the Express server on port `3001`.

**Base URL (production / custom):** set `VITE_API_BASE_URL` on the client build (e.g. `https://api.example.com`). API keys stay server-side only.

---

## Flow overview

### Mock flow (no configuration)

When the server is not running, `.env` is missing, or Gemini returns an error, the client **automatically falls back** to local mock logic in `src/services/ai/mockProvider.ts`. No `.env` file is required for demos.

```
capture → identifying → [mock identify] → deviceResult → … → diagnosis → [mock diagnose] → solution
```

### Real Gemini flow

1. Create `.env` in the project root with `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`.
2. Run `npm run dev:all` (starts Express + Vite/IWSDK dev).
3. Client calls `/api/identify` and `/api/diagnose` through `httpProvider`; server calls Gemini via the OpenAI-compatible API.

```
capture → identifying → POST /api/identify (multipart image) → deviceResult → … → POST /api/diagnose → solution
```

If any backend call fails, the client logs a warning and uses the mock provider for that step.

---

## GET /api/health

**Response:** `200 OK`

```json
{
  "ok": true,
  "llmConfigured": true,
  "model": "gemini-2.5-flash"
}
```

---

## POST /api/identify

Identify an appliance from a photograph (Gemini Vision).

**Request:** `multipart/form-data`

| Field | Type | Required |
| ----- | ---- | -------- |
| `image` | file (JPEG/PNG) | yes |

**Response:** `200 OK`

```json
{
  "brand": "Miele",
  "model": "Triflex HX2 Cat & Dog Obsidianblack",
  "category": "Cordless Vacuum Cleaner",
  "confidence": 0.92,
  "reason": "Cordless stick vacuum visible in the image."
}
```

**Errors**

| Status | Body | Client behavior |
| ------ | ---- | --------------- |
| 400 | `{ "error": "invalid_image" }` | Mock identify fallback |
| 503 | `{ "error": "llm_not_configured" }` | Mock identify fallback |
| 500 | `{ "error": "internal" }` | Mock identify fallback |

---

## POST /api/diagnose

Given an identified device and user-described symptoms, return the most likely repair case.

**Request:** `application/json`

```json
{
  "brand": "Miele",
  "model": "Triflex HX2 Cat & Dog Obsidianblack",
  "category": "Cordless Vacuum Cleaner",
  "issueText": "The suction has gotten really weak lately"
}
```

**Response:** `200 OK`

```json
{
  "caseId": "vacuum-weak-suction",
  "summary": "Weak suction is likely caused by a blocked dust bin or filter.",
  "probableCause": "Blocked dust bin or clogged filter",
  "confidence": 0.88,
  "stepsPreview": [
    "Empty the dust bin",
    "Clean the filter",
    "Clear the nozzle opening"
  ]
}
```

The client resolves full step detail and 3D assets from `repairCaseRegistry` using `caseId`.

Allowed `caseId` values (server-enforced): `vacuum-weak-suction`.

**Errors**

| Status | Body | Client behavior |
| ------ | ---- | --------------- |
| 400 | `{ "error": "missing_fields" }` | Mock diagnose fallback |
| 503 | `{ "error": "llm_not_configured" }` | Mock diagnose fallback |
| 500 | `{ "error": "internal" }` | Mock diagnose fallback |

---

## Client architecture

| Module | Role |
| ------ | ---- |
| `src/services/ai/httpProvider.ts` | Sole HTTP client for `/api/*` |
| `src/services/ai/mockProvider.ts` | Offline demo fallback |
| `src/services/aiClient.ts` | Facade: try HTTP, then mock |

Screens import only `aiClient` — never Gemini or API keys.

---

## POST /api/transcribe

Transcribe spoken issue description (Quest / server-side STT via Gemini).

**Request:** `multipart/form-data`

| Field | Type | Required |
| ----- | ---- | -------- |
| `audio` | file (webm/mp4/ogg) | yes |

**Response:** `200 OK`

```json
{
  "text": "The suction has gotten really weak lately",
  "confidence": 0.91
}
```

**Errors**

| Status | Body |
| ------ | ---- |
| 400 | `{ "error": "invalid_audio" }` |
| 422 | `{ "error": "no_speech_detected" }` |
| 503 | `{ "error": "llm_not_configured" }` |
| 500 | `{ "error": "internal" }` |

---

## Voice input (client)

| Module | Role |
| ------ | ---- |
| `src/services/voice/browserSpeechProvider.ts` | Web Speech API (PC browser) |
| `src/services/voice/serverSpeechProvider.ts` | MediaRecorder → `/api/transcribe` (Quest) |
| `src/services/voice/voiceInputClient.ts` | Provider selection + cleanup |

Demo text button fills a fixed string without calling the API.

---

## Environment variables

**Server (`.env` in project root):**

| Variable | Example |
| -------- | ------- |
| `OPENAI_API_KEY` | Your Gemini API key |
| `OPENAI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai/` |
| `OPENAI_MODEL` | `gemini-2.5-flash` |
| `PORT` | `3001` (optional, default 3001) |

If `.env` is missing or incomplete, the server still starts; the client uses mock fallback.

**Client (optional):**

| Variable | Purpose |
| -------- | ------- |
| `VITE_API_BASE_URL` | Override API host when not using Vite dev proxy |

---

## POST /api/escalate (Future)

Not required for MVP. Reserved for creating a support ticket with session summary.

```json
{
  "deviceId": "vacuum-cleaner",
  "caseId": "vacuum-weak-suction",
  "issueText": "...",
  "stepsAttempted": 3,
  "resolved": false
}
```

Response would include `ticketId` and optional `videoSessionUrl`.
