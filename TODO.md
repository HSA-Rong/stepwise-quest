# StepWise Implementation Checklist

MVP target: **Scan → Identify → Diagnose → Guide → Escalate** for vacuum weak-suction case.

## Foundation

- [ ] Remove starter demo assets and systems (`robot.ts`, plant, welcome panel)
- [ ] Add `src/types/repair.ts` — `DeviceInfo`, `DiagnosisResult`, `RepairCase`, `RepairStep`
- [ ] Add `src/flow/repairFlowState.ts` — phase signals and transition helpers
- [ ] Add `src/services/repairCaseRegistry.ts` — `vacuum-empty-dust-bin` case
- [ ] Add `src/services/aiClient.ts` — identify/diagnose with fallbacks
- [ ] Add `.env.example` with `VITE_API_BASE_URL`

## UI (UIKitML)

- [ ] Replace `ui/welcome.uikitml` → `ui/stepwise.uikitml`
- [ ] Phases: welcome, camera preview, device result, issue input, guide controls, escalate
- [ ] Wire `PanelSystem` to flow signals and buttons

## Systems

- [ ] `CameraCaptureSystem` — getUserMedia, capture blob
- [ ] `DeviceIdentifySystem` — POST identify, update `identifiedDevice`
- [ ] `DiagnosisSystem` — text input + optional Web Speech API
- [ ] `RepairGuideSystem` — hit-test placement, GLTF spawn, step animations
- [ ] `EscalateSystem` — support CTA stub (no WebRTC)

## Assets

- [ ] Add `public/gltf/vacuum-dust-bin/` — guide model with named animation clips
- [ ] Register in `AssetManifest` in `index.ts`
- [ ] Remove unused starter GLTF from manifest

## Bootstrap

- [ ] Update `src/index.ts` — register new systems, minimal scene (no demo props)
- [ ] Keep AR session config (plane detection, hit-test, scene understanding)

## Quality

- [ ] `npx tsc --noEmit` passes
- [ ] End-to-end flow works with API offline (fallbacks)
- [ ] Guide visible on detected plane in AR session
- [ ] Guide entities disposed on phase exit

## Post-MVP (Out of Scope)

- [ ] Live video support handoff (WebRTC or third-party SDK)
- [ ] Additional device/issue cases
- [ ] Manual device picker when vision fails
- [ ] Partner manual PDF / video embedding
- [ ] Analytics and escalate API integration
