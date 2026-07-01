import { UI_ASSETS } from "../constants/uiAssets.js";
import type { GotoFn, ScreenCleanup } from "../types/screens.js";
import { appState, stopCaptureStream } from "../flow/appState.js";

export function showCapture(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  stopCaptureStream();

  el.innerHTML = `
    <style>
      @keyframes sw-pulse-ring {
        0% { transform: scale(1); opacity: 0.85; }
        100% { transform: scale(1.35); opacity: 0; }
      }
      .sw-capture-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 3px solid #fff;
        animation: sw-pulse-ring 1.2s ease-out infinite;
      }
    </style>
    <video id="swCaptureVideo" autoplay playsinline muted
      style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:0;"></video>
    <div class="sw-capture-viewfinder-wrap">
      <img class="sw-capture-scan-text" src="${UI_ASSETS.scanText}" alt="Scan product / QR Code" />
      <div class="sw-capture-frame">
        <img class="sw-capture-scan-beam" src="${UI_ASSETS.scanGradient}" alt="" />
      </div>
    </div>
    <p style="position:absolute;left:50%;top:70%;transform:translateX(-50%);margin:0;color:#fff;font-size:13px;text-align:center;pointer-events:none;z-index:3;text-shadow:0 1px 6px rgba(0,0,0,0.8);">
      Place the appliance inside the frame
    </p>
    <div style="position:absolute;left:50%;bottom:44px;transform:translateX(-50%);width:72px;height:72px;z-index:4;">
      <div class="sw-capture-ring"></div>
      <button id="swCaptureBtn" type="button"
        style="position:absolute;inset:6px;border-radius:50%;background:#fff;border:none;cursor:pointer;pointer-events:auto;"></button>
    </div>
  `;

  void startCamera(el);

  const captureBtn = el.querySelector<HTMLButtonElement>("#swCaptureBtn")!;
  const onCapture = async (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    const video = el.querySelector<HTMLVideoElement>("#swCaptureVideo");
    const canvas = document.createElement("canvas");
    canvas.width = video?.videoWidth || 640;
    canvas.height = video?.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (video && ctx) {
      ctx.drawImage(video, 0, 0);
      appState.captureImageBase64 = canvas.toDataURL("image/jpeg", 0.82);
    } else {
      appState.captureImageBase64 = null;
    }
    stopCaptureStream();
    goto("identifying", { imageBase64: appState.captureImageBase64 });
  };

  captureBtn.addEventListener("click", onCapture);
  return () => {
    stopCaptureStream();
    captureBtn.removeEventListener("click", onCapture);
  };
}

async function startCamera(el: HTMLDivElement): Promise<void> {
  try {
    appState.captureStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });
    const video = el.querySelector<HTMLVideoElement>("#swCaptureVideo");
    if (video) {
      video.srcObject = appState.captureStream;
      await video.play();
    }
  } catch (err) {
    console.warn("Camera unavailable, using demo fallback:", err);
    stopCaptureStream();
  }
}
