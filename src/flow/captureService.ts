/** UIKit capture flow — registered by PhotoCaptureSystem when ?ui=uikitml. */
export interface CaptureService {
  /** Enter immersive AR if not already active; no-op when already in XR. */
  ensureXr(): Promise<void>;
  isImmersive(): boolean;
  /** Start live preview (CameraSource in XR, getUserMedia fallback in browser). */
  startPreview(): void;
  stopPreview(): void;
  capturePhoto(): Promise<string | null>;
}
