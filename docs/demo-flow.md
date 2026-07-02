# StepWise Demo Flow

End-to-end walkthrough for the XRCC MVP demo. All AI responses are mocked locally.

## Flow diagram

```mermaid
flowchart LR
  A[Welcome] --> B[Capture]
  B --> C[Identifying]
  C --> D[Device Result]
  D -->|Confirm| F[Issue Input]
  D -->|Rescan| B
  F --> G[Diagnosis]
  G --> H[Solution]
  H --> I[AR Guide]
  I -->|Not resolved| J[Escalate]
```

## Step-by-step

### 1. Welcome

- Shows scan prompt text and **Add Device** button.
- Assets: `1_adddevice.png`, `2_text_scan.png`, bottom gradient `2_scan.png`.

### 2. Capture

- Rear camera preview with framing guide.
- Tap shutter → saves JPEG to `appState.captureImageBase64`.

### 3. Identifying (~0.9s)

- Mock AI returns vacuum cleaner device info.

### 4. Device result (high-fidelity)

- **Header:** `3_text_deteted.svg`
- **Card:** `3_background_result.svg` with live data:
  - Category: `Akku-Staubsauger`
  - Model: `Miele Triflex HX2 Cat & Dog Obsidianblack`
  - Confidence: `92%` on `button_Confidence.svg` pill
- **Actions:** Confirm / Rescan SVG buttons with pressed states
- **Photo:** captured image, rounded right column

### 5. Issue input

- Shows confirmed device category + model at top.
- “What issue are you experiencing?” + text field + **Use demo text** + **Voice input**
- **Use demo text** → fills `"The suction has gotten really weak lately"`
- **Voice input** → PC: Web Speech API; Quest: record → `/api/transcribe`
- **Start Diagnosis** → diagnosis loading.

### 6. Diagnosis (~0.8s)

- Mock result: blocked dust bin or filter.

### 8. Solution

- Summary + 3 repair steps.
- **View AR Guide** enters AR (if supported) and opens guide screen.

### 9. AR guide

- Hotspots for dustbin / filter / nozzle.
- Spawns GLB animation + `check*.png` billboard labels in scene.

### 10. Escalate

- Support email + video assistance placeholder (no WebRTC).

## Back navigation

| Screen | Back goes to |
| ------ | ------------ |
| Capture | Welcome |
| Device result | Capture |
| Issue input | Device result |
| Solution | Issue input |
| AR guide | Solution |
| Escalate | AR guide |

Back button: `button_back.svg`

## Asset path reference

All paths are defined in `src/constants/uiAssets.ts` — do not hardcode elsewhere.
