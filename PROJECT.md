# StepWise Quest — Project Brief

XRCC 2026 MVP: AI-assisted appliance repair with WebXR spatial guidance.

## UI assets location

All design assets live under **`public/ui/`** (27 files).  
Compiled UIKit JSON (if any) also outputs to `public/ui/` via Vite.

### Screen map

| Screen | Route key | Primary assets |
| ------ | --------- | -------------- |
| Welcome | `welcome` | `1_adddevice.png`, `1_adddevice_clicked.png`, `2_scan.png`, `2_text_scan.png` |
| Capture | `capture` | Live camera + frame overlay |
| Identifying | `identifying` | Loading spinner (CSS) |
| **Device result** | `deviceResult` | `3_text_deteted.svg`, `3_background_result.svg`, `button_Confrim1.svg`, `button_Confrim2.svg`, `button_Rescan.svg`, `button_Confidence.svg` |
| Issue input | `issueInput` | Device info + problem form (CSS) |
| Diagnosis | `diagnosis` | Loading spinner |
| Solution | `solution` | Glass card + step list |
| AR guide | `arGuide` | `check1–3.*.png` labels + vacuum GLBs |
| Escalate | `escalate` | Glass card + support CTAs |

### Device result display rules

Mock `DeviceInfo` drives the result card:

```typescript
interface DeviceInfo {
  brand: string;
  model: string;
  confidence: number;
  category: string;
  reason: string;
}
```

- Header: `3_text_deteted.svg` (“✓ Device detected”)
- Card frame: `3_background_result.svg` (glass, camera visible behind)
- Category → small title (e.g. Akku-Staubsauger)
- Brand + model → main title
- Confidence → pill using `button_Confidence.svg` + percentage text
- Confirm → `button_Confrim2.svg` normal, `button_Confrim1.svg` pressed
- Rescan → `button_Rescan.svg`
- Photo → captured JPEG or placeholder, rounded clip

## Architecture

```
src/
├── constants/uiAssets.ts    # All public/ui paths
├── flow/appState.ts         # Session state
├── services/aiClient.ts     # Mock identify + diagnose
├── screens/*.ts             # One module per screen
├── navigator.ts             # Flow routing + back stack
├── overlay/                 # DOM overlay (2D UI)
├── world/                   # IWSDK World.create
└── ar/                      # Labels + GLB animations (ECS entities)
```

2D flow uses a DOM overlay with `dom-overlay` in AR.  
3D repair content uses `AssetManager`, `createTransformEntity`, `entity.dispose()`.

## Demo data

No backend required. Mock device:

- Category: Akku-Staubsauger
- Model: Miele Triflex HX2 Cat & Dog Obsidianblack
- Confidence: 92%

Mock diagnosis: weak suction → clean dust bin / filter (`vacuum-weak-suction` case).

## Run

```bash
npm install
npm run dev
npx tsc --noEmit
```
