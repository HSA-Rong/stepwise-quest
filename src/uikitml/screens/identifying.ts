import type { UIKitDocument } from "@iwsdk/core";
import type {
  GotoFn,
  ScreenCleanup,
  ScreenParams,
} from "../../types/screens.js";
import { appState } from "../../flow/appState.js";
import { identifyDevice } from "../../services/aiClient.js";

export function showIdentifying(
  _doc: UIKitDocument,
  goto: GotoFn,
  params?: ScreenParams,
): ScreenCleanup {
  let mounted = true;
  const controller = new AbortController();

  void (async () => {
    try {
      const blob = params?.imageBase64
        ? dataUrlToBlob(params.imageBase64)
        : null;
      if (params?.imageBase64) {
        appState.captureImageBase64 = params.imageBase64;
      }
      appState.recognizedDevice = await identifyDevice(blob, controller.signal);
      if (mounted) goto("deviceResult");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
    }
  })();

  return () => {
    mounted = false;
    controller.abort();
  };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
