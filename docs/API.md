# StepWise Backend API

Contract between the StepWise client and backend services. All endpoints accept and return JSON unless noted.

Base URL: `VITE_API_BASE_URL` (e.g. `https://api.example.com`)

## POST /api/identify

Identify an appliance from a photograph.

**Request:** `multipart/form-data`

| Field | Type | Required |
| ----- | ---- | -------- |
| `image` | file (JPEG/PNG) | yes |

**Response:** `200 OK`

```json
{
  "deviceId": "vacuum-cleaner",
  "label": "Vacuum cleaner",
  "brand": "Generic",
  "model": null,
  "confidence": 0.92
}
```

**Errors**

| Status | Body |
| ------ | ---- |
| 400 | `{ "error": "invalid_image" }` |
| 422 | `{ "error": "unrecognized_device" }` |
| 500 | `{ "error": "internal" }` |

## POST /api/diagnose

Given a identified device and user-described symptoms, return the most likely fix.

**Request:** `application/json`

```json
{
  "deviceId": "vacuum-cleaner",
  "issueText": "The suction has gotten really weak lately"
}
```

**Response:** `200 OK`

```json
{
  "caseId": "vacuum-empty-dust-bin",
  "summary": "A full or clogged dust bin is the most common cause of weak suction.",
  "probableCause": "Dust bin full or blocked airflow path",
  "confidence": 0.88,
  "stepsPreview": [
    "Power off the vacuum",
    "Remove and empty the dust bin",
    "Reseat the bin and test suction"
  ]
}
```

The client resolves full step detail and 3D assets from `repairCaseRegistry` using `caseId`.

**Errors**

| Status | Body |
| ------ | ---- |
| 400 | `{ "error": "missing_fields" }` |
| 404 | `{ "error": "unknown_device" }` |
| 500 | `{ "error": "internal" }` |

## Client Fallbacks (MVP)

When `VITE_API_BASE_URL` is unset or requests fail, the client uses:

**Identify fallback**

```json
{
  "deviceId": "vacuum-cleaner",
  "label": "Vacuum cleaner",
  "confidence": 0.85
}
```

**Diagnose fallback** (when issue text contains suction-related keywords)

```json
{
  "caseId": "vacuum-empty-dust-bin",
  "summary": "Try emptying and reseating the dust bin.",
  "confidence": 0.8
}
```

## POST /api/escalate (Future)

Not required for MVP. Reserved for creating a support ticket with session summary.

```json
{
  "deviceId": "vacuum-cleaner",
  "caseId": "vacuum-empty-dust-bin",
  "issueText": "...",
  "stepsAttempted": 3,
  "resolved": false
}
```

Response would include `ticketId` and optional `videoSessionUrl`.
