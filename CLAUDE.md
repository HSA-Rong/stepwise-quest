# StepWise — Contributor Guide

WebXR appliance repair assistant on Meta IWSDK. Read this before changing code.

## Product Goal

One seamless repair flow: photograph device → identify → describe problem → receive diagnosis → follow spatial 3D guide → escalate to support if needed.

**MVP case:** vacuum cleaner, weak suction, fix = empty dust bin (curated GLTF + animations).

## Non-Goals (MVP)

- WebRTC / live video support (UI stub only)
- Full appliance catalog
- Physics-based interaction or grabbing
- Locomotion

## Architecture Rules

1. **IWSDK native** — ECS systems, `AssetManager`, `createTransformEntity`, `PanelUI`, AR hit-test/planes. No raw Three.js loaders, no manual `Raycaster`, no `scene.add()`.
2. **One system per file** in `src/systems/`; colocate components in `src/components/`.
3. **Flow via signals** in `src/flow/repairFlowState.ts` — systems subscribe in `init()`, UI triggers transitions via exported actions.
4. **AI is selective; content is curated** — backend returns `caseId`; client loads pre-built assets from `repairCaseRegistry`. Do not generate 3D content at runtime.
5. **No allocations in `update()`** — reuse temp vectors; use `.peek()` on signals in hot paths.

## Directory Conventions

| Path | Purpose |
| ---- | ------- |
| `src/index.ts` | World.create, assets, system registration only |
| `src/systems/*.ts` | Behavior; one concern each |
| `src/components/*.ts` | ECS component definitions |
| `src/services/*.ts` | API client, static case registry |
| `src/types/*.ts` | Shared interfaces |
| `ui/*.uikitml` | Panel markup; compiles to `public/ui/` |

## Flow Phases

`Idle → Scanning → Identifying → Identified → Diagnosing → Guided → Escalate | Complete`

Implement transitions in flow module; systems react to phase changes via subscription.

## World Config

Keep AR-first settings from current `index.ts`:

- `SessionMode.ImmersiveAR`
- `planeDetection`, `hitTest`, `sceneUnderstanding: true`
- `locomotion: false`, `physics: false`, `grabbing: false`

## API Integration

See [docs/API.md](./docs/API.md). Environment: `VITE_API_BASE_URL`.

Always implement client-side fallbacks for identify/diagnose so demos work offline.

## Repair Case Shape

```typescript
interface RepairCase {
  caseId: string;
  deviceId: string;
  issueId: string;
  title: string;
  summary: string;
  assetKey: string;
  steps: Array<{
    id: string;
    instruction: string;
    animationClip?: string;
  }>;
}
```

Registry entry `vacuum-empty-dust-bin` is the reference implementation.

## UIKitML Panel

- Single primary panel config: `./ui/stepwise.json`
- `PanelSystem` binds buttons/inputs by element id
- Show camera preview region during `Scanning`; hide in `Guided` if it blocks AR view

## RepairGuideSystem Pattern

1. On enter `Guided`: wait for plane hit-test result
2. `AssetManager.getGLTF(case.assetKey)` → `createTransformEntity`
3. Position on hit pose; add `GuidedStep` component
4. Advance `guideStepIndex` → play matching animation clip via Three.js `AnimationMixer` on entity object3D
5. On exit `Guided`: `entity.dispose()` guide root

## Escalate (Stub)

Panel shows support options and copy such as "Schedule a video call with a technician." No session implementation.

## Removing Starter Code

Delete or replace: `src/robot.ts`, demo GLTF references, `ui/welcome.uikitml` when StepWise UI exists.

## Before Testing

```bash
npx tsc --noEmit
```

Check dev server with `npx iwsdk dev status` or MCP `xr_get_session_status` before starting a new one.

## Documentation

- [README.md](./README.md) — overview and setup
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — detailed design
- [docs/API.md](./docs/API.md) — backend contract
- [TODO.md](./TODO.md) — task checklist

## Jury Feedback — Design Responses

- **XR value:** Spatial guides and animations justify XR; text-only diagnosis does not. Always pair diagnosis with in-scene content.
- **Edge vs generic AI:** Structured cases, device-specific assets, and guided escalation—not open-ended chat.
- **Scalability:** New devices = new registry entries + GLTF assets; flow and systems stay unchanged.
