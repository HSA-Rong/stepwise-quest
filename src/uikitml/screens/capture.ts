import type { UIKitDocument } from "@iwsdk/core";
import type { GotoFn, ScreenCleanup } from "../../types/screens.js";
import { appState, stopCaptureStream } from "../../flow/appState.js";

/**
 * UIKit panels render inside the WebGL canvas and can't host a live <video>.
 * We composite a real, transparent-canvas-friendly <video> element behind the
 * canvas (lower z-index) so it shows through the panel's transparent regions.
 */
let videoEl: HTMLVideoElement | null = null;

export function showCapture(doc: UIKitDocument, goto: GotoFn): ScreenCleanup {
  stopCaptureStream();
  ensureVideoEl();
  void startCamera();

  const captureBtn = doc.getElementById("captureButton");
  const onCapture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = videoEl?.videoWidth || 640;
    canvas.height = videoEl?.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (videoEl && ctx) {
      ctx.drawImage(videoEl, 0, 0);
      appState.captureImageBase64 = canvas.toDataURL("image/jpeg", 0.82);
    } else {
      appState.captureImageBase64 = null;
    }
    stopCaptureStream();
    goto("identifying", { imageBase64: appState.captureImageBase64 });
  };

  captureBtn?.addEventListener("click", onCapture);

  return () => {
    stopCaptureStream();
    removeVideoEl();
    captureBtn?.removeEventListener("click", onCapture);
  };
}

function ensureVideoEl(): void {
  if (videoEl) return;
  videoEl = document.createElement("video");
  videoEl.id = "swUikitCaptureVideo";
  videoEl.autoplay = true;
  videoEl.playsInline = true;
  videoEl.muted = true;
  Object.assign(videoEl.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    objectFit: "cover",
    zIndex: "0",
    pointerEvents: "none",
  });
  document.body.appendChild(videoEl);
}

function removeVideoEl(): void {
  videoEl?.remove();
  videoEl = null;
}

async function startCamera(): Promise<void> {
  try {
    appState.captureStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });
    if (videoEl) {
      videoEl.srcObject = appState.captureStream;
      await videoEl.play();
    }
  } catch (err) {
    console.warn("Camera unavailable, using demo fallback:", err);
    stopCaptureStream();
  }
}
