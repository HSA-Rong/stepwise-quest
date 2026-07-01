# StepWise Architecture

This document defines the IWSDK-native architecture for the StepWise MVP. Prefer SDK primitives over custom abstractions.

## Design Principles

1. **One system per file** — each system owns its components and queries.
2. **Signal-driven flow** — a single `RepairFlowState` signal drives UI and systems; avoid polling in `update()`.
3. **Curated spatial content** — AI selects a repair case; the client renders pre-authored GLTF and animations.
4. **Thin backend** — vision and language inference live server-side; the client handles capture, display, and AR placement.
5. **Graceful degradation** — local fallbacks when API calls fail so demos remain stable.

## User Flow

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Scanning: startScan
    Scanning --> Identifying: capturePhoto
    Identifying --> Identified: deviceResult
    Identifying --> Scanning: identifyError
    Identified --> Diagnosing: submitIssue
    Diagnosing --> Guided: diagnosisResult
    Diagnosing --> Identified: diagnosisError
    Guided --> Escalate: notResolved
    Guided --> Complete: resolved
    Escalate --> [*]
    Complete --> [*]
```

| Phase | Primary system | XR role |
| ----- | -------------- | ------- |
| Scan | `CameraCaptureSystem` | Browser `getUserMedia` preview in panel |
| Identify | `DeviceIdentifySystem` | Status in panel only |
| Diagnose | `DiagnosisSystem` | Text/voice input in panel |
| Guide | `RepairGuideSystem` | Plane hit-test, anchor 3D guide + animation |
| Escalate | `EscalateSystem` | Panel CTA; video handoff stub |

## Module Layout

```
src/
├── index.ts
├── flow/
│   └── repairFlowState.ts      # Phase enum + Preact signals
├── types/
│   └── repair.ts               # Device, Issue, RepairCase, API DTOs
├── services/
│   ├── aiClient.ts             # fetch wrappers for /identify, /diagnose
│   └── repairCaseRegistry.ts   # Static map: caseId → assets, steps, copy
├── components/
│   ├── RepairFlow.ts           # Entity tag for flow-owned UI entities
│   └── GuidedStep.ts           # Current step index, caseId on guide root
├── systems/
│   ├── PanelSystem.ts          # UIKitML bindings, phase transitions
│   ├── CameraCaptureSystem.ts  # Video stream, snapshot to blob
│   ├── DeviceIdentifySystem.ts # POST image → device label
│   ├── DiagnosisSystem.ts      # POST device + issue → caseId + summary
│   ├── RepairGuideSystem.ts    # Spawn GLTF, play clips, step controls
│   └── EscalateSystem.ts       # Support contact UI (no WebRTC in MVP)
└── ui/                         # (source) ../ui/stepwise.uikitml
```

Remove starter demo code (`robot.ts`, welcome panel) as systems are implemented.

## Flow State

Central state lives in `repairFlowState.ts` using `@preact/signals-core` (available via IWSDK):

```typescript
export enum RepairPhase {
  Idle,
  Scanning,
  Identifying,
  Identified,
  Diagnosing,
  Guided,
  Escalate,
  Complete,
}

export const flowPhase = signal(RepairPhase.Idle);
export const identifiedDevice = signal<DeviceInfo | null>(null);
export const diagnosisResult = signal<DiagnosisResult | null>(null);
export const activeCase = signal<RepairCase | null>(null);
export const guideStepIndex = signal(0);
```

Systems **subscribe in `init()`** and register cleanup via `this.cleanupFuncs.push(...)`. UI reads signals in event handlers; systems use `.peek()` inside `update()`.

## Reference Repair Case

| Field | Value |
| ----- | ----- |
| `deviceId` | `vacuum-cleaner` |
| `issueId` | `weak-suction` |
| `caseId` | `vacuum-empty-dust-bin` |
| `summary` | Weak suction often caused by a full or clogged dust bin |
| `steps` | Open bin → remove bin → empty → reseat → test |
| `assetKey` | `vacuumDustBinGuide` (GLTF in manifest) |
| `animations` | `remove_bin`, `empty_bin`, `reseat_bin` |

The registry resolves `caseId` after diagnosis. If the backend returns a known `caseId`, use it; otherwise map `(deviceId, issueId)` locally for the MVP.

## System Responsibilities

### PanelSystem

- Binds UIKitML elements: scan button, camera preview region, issue input, voice toggle, step next/prev, escalate CTA.
- Calls flow actions (`startScan`, `submitIssue`, etc.)—does not call APIs directly.
- Updates copy from signals on phase change.

### CameraCaptureSystem

- Requests rear-facing camera where available (`facingMode: 'environment'`).
- Renders preview via `<video>` or canvas texture in panel (DOM overlay acceptable for MVP).
- On capture: `canvas.toBlob('image/jpeg')` → hands blob to identify flow.

### DeviceIdentifySystem

- Listens for captured image blob.
- `POST /api/identify` with multipart form.
- Sets `identifiedDevice` and transitions to `Identified`.
- Fallback: `{ deviceId: 'vacuum-cleaner', label: 'Vacuum cleaner', confidence: 0.9 }`.

### DiagnosisSystem

- Accepts text from panel; optional Web Speech API for voice.
- `POST /api/diagnose` with `{ deviceId, issueText }`.
- Response includes `caseId`, `summary`, `confidence`.
- Loads case from registry into `activeCase`, phase → `Guided`.

### RepairGuideSystem

- On `Guided` entry: raycast / hit-test against detected planes.
- Spawns guide root entity with GLTF from `AssetManager.getGLTF(assetKey)`.
- Adds `GuidedStep` with step metadata; plays AnimationMixer clips per step.
- Optional: simple arrow meshes or labels from case data.
- `guideStepIndex` drives which animation and instruction text is active.

### EscalateSystem

- When user taps "Still not working": phase → `Escalate`.
- Shows support phone/chat links and **placeholder** for video session.
- No WebRTC implementation in MVP—UI and copy only.

## World Configuration

Keep the existing AR-first setup from `src/index.ts`:

```typescript
World.create(container, {
  assets, // repair GLTF + UI textures only; remove demo assets
  xr: {
    sessionMode: SessionMode.ImmersiveAR,
    features: {
      hitTest: { required: true },
      planeDetection: { required: true },
      // meshDetection optional for MVP
    },
  },
  features: {
    locomotion: false,
    grabbing: false,
    physics: false,
    sceneUnderstanding: true,
  },
});
```

Panel uses `ScreenSpace` in browser mode; can switch to world-anchored `PanelUI` in AR.

## Asset Manifest

Declare all repair content up front:

```typescript
const assets: AssetManifest = {
  vacuumDustBinGuide: {
    url: './gltf/vacuum-dust-bin/vacuum-dust-bin.gltf',
    type: AssetType.GLTF,
    priority: 'critical',
  },
  // panel UI compiled separately via UIKitML plugin
};
```

## Error Handling

| Failure | Client behavior |
| ------- | --------------- |
| Camera permission denied | Panel message + retry |
| Identify timeout | Retry scan; optional manual device picker (post-MVP) |
| Diagnose low confidence | Show summary + "Try this anyway" / escalate |
| Missing GLTF | Skip to text-only steps from case data |
| API offline | Use registry fallbacks for demo device and case |

## Performance (VR / AR)

- No allocations in `update()`; reuse `Vector3` instances.
- Unsubscribe and `entity.dispose()` guide entities when leaving `Guided` phase.
- Prefer animation clip names from GLTF over procedural motion.

## Testing Checklist

1. `npx tsc --noEmit`
2. Browser: full flow with fallback APIs
3. AR: plane placement, step animation visibility
4. Voice input fallback when Speech API unavailable
