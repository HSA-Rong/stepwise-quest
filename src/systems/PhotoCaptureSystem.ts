import {
  CameraUtils,
  createSystem,
  VisibilityState,
  type Entity,
} from "@iwsdk/core";
import { appState, stopCaptureStream } from "../flow/appState.js";

let fallbackVideoEl: HTMLVideoElement | null = null;

/**
 * Native IWSDK photo capture (CameraUtils + globals.cameraEntity) in XR,
 * with getUserMedia DOM preview as fallback on PC without a headset.
 */
export class PhotoCaptureSystem extends createSystem({}) {
  init(): void {
    appState.captureService = {
      ensureXr: () => this.ensureXr(),
      isImmersive: () => this.isImmersive(),
      startPreview: () => void this.startPreview(),
      stopPreview: () => this.stopPreview(),
      capturePhoto: () => this.capturePhoto(),
    };
  }

  update(): void {
    if (!appState.captureScreenActive) return;
    if (this.input.xr.gamepads.right?.getSelectEnd()) {
      void this.captureAndNotify();
    }
  }

  private isImmersive(): boolean {
    return this.world.visibilityState.peek() !== VisibilityState.NonImmersive;
  }

  private async ensureXr(): Promise<void> {
    if (this.isImmersive()) return;
    try {
      await this.world.launchXR();
    } catch (err) {
      console.warn("XR unavailable — using browser camera fallback:", err);
    }
  }

  private async startPreview(): Promise<void> {
    if (this.isImmersive()) {
      this.stopFallbackPreview();
      return;
    }
    await this.startFallbackPreview();
  }

  private stopPreview(): void {
    this.stopFallbackPreview();
  }

  private async capturePhoto(): Promise<string | null> {
    if (this.isImmersive()) {
      const cameraEntity = this.globals.cameraEntity as Entity | undefined;
      if (!cameraEntity) {
        console.warn("cameraEntity not configured on world.globals");
        return null;
      }
      const canvas = CameraUtils.captureFrame(cameraEntity);
      if (!canvas) return null;
      return canvas.toDataURL("image/jpeg", 0.82);
    }

    return this.captureFromFallbackVideo();
  }

  private async captureAndNotify(): Promise<void> {
    const base64 = await this.capturePhoto();
    appState.captureImageBase64 = base64;
    this.stopPreview();
    window.dispatchEvent(
      new CustomEvent("stepwise:photo-captured", { detail: { base64 } }),
    );
  }

  private async startFallbackPreview(): Promise<void> {
    this.ensureFallbackVideoEl();
    if (!fallbackVideoEl) return;

    try {
      stopCaptureStream();
      appState.captureStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      fallbackVideoEl.srcObject = appState.captureStream;
      await fallbackVideoEl.play();
    } catch (err) {
      console.warn("Browser camera fallback unavailable:", err);
      stopCaptureStream();
    }
  }

  private stopFallbackPreview(): void {
    stopCaptureStream();
    fallbackVideoEl?.remove();
    fallbackVideoEl = null;
  }

  private ensureFallbackVideoEl(): void {
    if (fallbackVideoEl) return;
    fallbackVideoEl = document.createElement("video");
    fallbackVideoEl.id = "swUikitCaptureVideo";
    fallbackVideoEl.autoplay = true;
    fallbackVideoEl.playsInline = true;
    fallbackVideoEl.muted = true;
    Object.assign(fallbackVideoEl.style, {
      position: "fixed",
      inset: "0",
      width: "100vw",
      height: "100vh",
      objectFit: "cover",
      zIndex: "0",
      pointerEvents: "none",
    });
    document.body.appendChild(fallbackVideoEl);
  }

  private captureFromFallbackVideo(): Promise<string | null> {
    return new Promise((resolve) => {
      if (!fallbackVideoEl?.videoWidth) {
        resolve(null);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = fallbackVideoEl.videoWidth;
      canvas.height = fallbackVideoEl.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(fallbackVideoEl, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    });
  }
}
