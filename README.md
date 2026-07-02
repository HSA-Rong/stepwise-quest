# StepWise

StepWise is a WebXR home appliance repair assistant built with Meta Immersive Web SDK (IWSDK). It replaces fragmented troubleshooting—manuals, search, chat, and video—with one guided flow: **Scan → Identify → Diagnose → Guide → Escalate**.

## Problem

Users troubleshooting appliances typically jump between image upload, model lookup, manuals, and unrelated videos without a clear diagnosis or next step. StepWise reduces cognitive load by combining device identification, AI-assisted diagnosis, and spatial repair guidance in a single experience.

## MVP Scope

The MVP implements one end-to-end repair case on mobile browsers and AR-capable headsets:

| Phase | User action | System behavior |
| ----- | ----------- | --------------- |
| **Scan** | Open camera and photograph the appliance | Image sent to backend; device type returned (e.g. vacuum cleaner) |
| **Describe** | Enter issue via text or voice | Backend returns most likely cause and recommended fix |
| **Guide** | Follow on-screen and in-scene instructions | Curated 3D model + step animation placed in AR (e.g. empty dust bin) |
| **Escalate** | Tap if issue persists | UI presents contact support and optional live video handoff (stub only) |

Prepared content ships with the client for the reference case **vacuum cleaner → weak suction → clean dust bin**. Additional devices and fixes extend the same pattern.

## Why WebXR

XR earns its place when spatial guidance matters:

- **3D disassembly cues** — arrows and labels anchored to the real device or a detected surface
- **Reduced ambiguity** — animated GLTF steps show *where* and *how* to act, not just text
- **Hands-free progression** — panel stays readable while the user works on the appliance

Generic chat cannot place a dust-bin removal animation on the user's desk. StepWise pairs AI reasoning with **curated spatial content**—that combination is the product edge.

## Tech Stack

- **Runtime:** IWSDK 0.4.x (ECS, PanelUI, AR session)
- **Build:** Vite + TypeScript
- **UI:** UIKitML panels compiled to `public/ui/`
- **3D:** GLTF assets via `AssetManager`
- **Backend:** REST API for vision identification and diagnosis (see [docs/API.md](./docs/API.md))

## Project Structure

```
stepwise-quest/
├── src/
│   ├── index.ts              # World bootstrap, assets, system registration
│   ├── systems/              # One system per file (IWSDK convention)
│   ├── components/           # ECS components colocated with related systems
│   ├── services/             # API client, repair case registry
│   └── types/                # Shared TypeScript types
├── ui/                       # UIKitML panel sources
├── public/
│   ├── gltf/                 # Device and repair-step models
│   └── audio/
├── docs/
│   ├── ARCHITECTURE.md       # System design and flow
│   └── API.md                # Backend contract
├── CLAUDE.md                 # Agent and contributor conventions
└── TODO.md                   # Implementation checklist
```

## Getting Started

**Prerequisites:** Node.js 20.19+ or 22.12+, npm

```bash
npm install
npm run dev
```

Type-check before testing:

```bash
npx tsc --noEmit
```

Create `.env` in the project root when using Gemini (see [docs/API.md](./docs/API.md)). Without it, the app runs in mock mode.

**Use Gemini (frontend + backend together):**

```bash
npm run dev:all
npm run ai:check   # should show "llmConfigured": true
```

If you only run `npm run dev`, the frontend cannot reach `/api` and will **silently use mock data**. If port 3001 is occupied by an old server started before `.env` existed, restart it: `npm run ai:check` must report `llmConfigured: true`.

## Development Notes

- AR session uses plane detection and hit-test; locomotion and physics are disabled.
- Use `AssetManager` for all GLTF loads; use `createTransformEntity` for scene objects.
- Repair cases are data-driven: each case maps `(deviceId, issueId)` → GLTF asset, animation clips, and step copy.
- Fallback responses exist for demo stability when the backend is unavailable.

## Roadmap (Post-MVP)

- Additional device/issue cases in the repair registry
- Partner manual and video integration
- Live support video handoff
- Brand and service partner integrations

## License

Private — XRCC 2026 submission.
