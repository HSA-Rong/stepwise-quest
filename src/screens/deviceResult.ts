import { UI_ASSETS } from "../constants/uiAssets.js";
import { appState } from "../flow/appState.js";
import { MOCK_DEVICE } from "../services/aiClient.js";
import type { GotoFn, ScreenCleanup } from "../types/screens.js";
import {
  deviceTitle,
  escapeHtml,
  formatConfidence,
} from "../utils/html.js";

const PLACEHOLDER_PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260" viewBox="0 0 200 260"><rect fill="#2a2a2a" width="200" height="260" rx="14"/><text x="100" y="130" fill="#888" font-size="14" text-anchor="middle" font-family="sans-serif">No photo</text></svg>`,
  );

/** Matches public/ui/3_background_result.svg — inner glass rect `<rect class="cls-1" …>`. */
const RESULT_CARD_SVG = {
  viewW: 513.12,
  viewH: 375.6,
  inner: { x: 76.77, y: 77.13, w: 359.6, h: 221.69, rx: 25.53 },
} as const;

function resultCardBodyInset(): string {
  const { viewW, viewH, inner } = RESULT_CARD_SVG;
  const top = (inner.y / viewH) * 100;
  const left = (inner.x / viewW) * 100;
  const right = ((viewW - inner.x - inner.w) / viewW) * 100;
  const bottom = ((viewH - inner.y - inner.h) / viewH) * 100;
  return `${top.toFixed(4)}% ${right.toFixed(4)}% ${bottom.toFixed(4)}% ${left.toFixed(4)}%`;
}

/** Inner rect corner radius as % of content box width. */
const RESULT_CARD_INNER_RADIUS =
  (RESULT_CARD_SVG.inner.rx / RESULT_CARD_SVG.inner.w) * 100;

/** Page-local layout — body inset aligned to SVG inner rect. */
const DEVICE_RESULT_LAYOUT_CSS = `
  .sw-device-result-page {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(96vw, ${RESULT_CARD_SVG.viewW}px);
    pointer-events: auto;
    z-index: 1;
  }
  .sw-device-result-page .sw-device-result__header {
    display: block;
    width: min(72vw, 320px);
    margin: 0 auto 16px;
  }
  .sw-device-result-page .sw-device-result__card {
    position: relative;
    width: 100%;
    overflow: hidden;
  }
  .sw-device-result-page .sw-device-result__card-bg {
    width: 100%;
    height: auto;
    display: block;
    pointer-events: none;
  }
  .sw-device-result-page .sw-device-result__body {
    position: absolute;
    inset: ${resultCardBodyInset()};
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: clamp(6px, 1.8vw, 12px);
    align-items: center;
    pointer-events: none;
    box-sizing: border-box;
    overflow: hidden;
    border-radius: ${RESULT_CARD_INNER_RADIUS.toFixed(3)}%;
    padding: 4px 6px;
  }
  .sw-device-result-page .sw-device-result__left {
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-right: 4px;
  }
  .sw-device-result-page .sw-device-result__category {
    font-size: clamp(10px, 2.6vw, 12px);
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: 5px;
    line-height: 1.3;
  }
  .sw-device-result-page .sw-device-result__reason {
    font-size: clamp(9px, 2.2vw, 11px);
    color: rgba(255, 255, 255, 0.65);
    margin-bottom: 8px;
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .sw-device-result-page .sw-device-result__model {
    font-size: clamp(13px, 3.4vw, 17px);
    font-weight: 700;
    color: #fff;
    line-height: 1.2;
    margin-bottom: 10px;
    word-break: break-word;
  }
  .sw-device-result-page .sw-device-result__confidence {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
    font-size: clamp(11px, 2.8vw, 13px);
    color: #fff;
  }
  .sw-device-result-page .sw-device-result__confidence-pill {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 48px;
    height: 22px;
    padding: 0 8px;
  }
  .sw-device-result-page .sw-device-result__confidence-pill-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: fill;
  }
  .sw-device-result-page .sw-device-result__confidence-value {
    position: relative;
    z-index: 1;
    font-weight: 700;
    font-size: 11px;
    color: #7e1b3b;
  }
  .sw-device-result-page .sw-device-result__actions {
    display: flex;
    gap: 8px;
    align-items: center;
    pointer-events: auto;
  }
  .sw-device-result-page .sw-device-result__action {
    flex: 1 1 0;
    min-width: 0;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    transition: transform 0.12s ease, opacity 0.12s ease;
  }
  .sw-device-result-page .sw-device-result__action img {
    width: 100%;
    display: block;
  }
  .sw-device-result-page .sw-device-result__action--pressed {
    transform: scale(0.96);
    opacity: 0.85;
  }
  .sw-device-result-page .sw-device-result__photo-wrap {
    width: 100%;
    height: 100%;
    max-height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: 10px;
    min-height: 0;
  }
  .sw-device-result-page .sw-device-result__photo {
    width: 100%;
    height: 100%;
    max-height: 100%;
    object-fit: cover;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    background: rgba(0, 0, 0, 0.15);
  }
`;

export function showDeviceResult(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  const dev = appState.recognizedDevice ?? MOCK_DEVICE;
  const photo = appState.captureImageBase64 ?? PLACEHOLDER_PHOTO;
  const category = escapeHtml(dev.category);
  const model = escapeHtml(deviceTitle(dev.brand, dev.model));
  const reason = dev.reason ? escapeHtml(dev.reason) : "";
  const pct = formatConfidence(dev.confidence);
  const bgPhoto = appState.captureImageBase64
    ? `style="background-image:url('${appState.captureImageBase64}')"`
    : "";

  el.innerHTML = `
    <style>${DEVICE_RESULT_LAYOUT_CSS}</style>
    <div class="sw-device-result-bg" ${bgPhoto}></div>
    <div class="sw-device-result-page">
      <img class="sw-device-result__header" src="${UI_ASSETS.textDetected}" alt="Device detected" />

      <div class="sw-device-result__card">
        <img class="sw-device-result__card-bg" src="${UI_ASSETS.resultCardBg}" alt="" />
        <div class="sw-device-result__body">
          <div class="sw-device-result__left">
            <div class="sw-device-result__category">${category}</div>
            ${reason ? `<div class="sw-device-result__reason">${reason}</div>` : ""}
            <div class="sw-device-result__model">${model}</div>
            <div class="sw-device-result__confidence">
              <span>Confidence</span>
              <span class="sw-device-result__confidence-pill">
                <img class="sw-device-result__confidence-pill-bg" src="${UI_ASSETS.confidencePill}" alt="" />
                <span class="sw-device-result__confidence-value">${pct}</span>
              </span>
            </div>
            <div class="sw-device-result__actions">
              <button id="swConfirmBtn" class="sw-device-result__action" type="button" aria-label="Confirm">
                <img id="swConfirmImg" src="${UI_ASSETS.confirmOutline}" alt="Confirm" />
              </button>
              <button id="swRescanBtn" class="sw-device-result__action" type="button" aria-label="Rescan">
                <img src="${UI_ASSETS.rescan}" alt="Rescan" />
              </button>
            </div>
          </div>
          <div class="sw-device-result__photo-wrap">
            <img class="sw-device-result__photo" src="${photo}" alt="Captured appliance" />
          </div>
        </div>
      </div>
    </div>
  `;

  const confirmBtn = el.querySelector<HTMLButtonElement>("#swConfirmBtn")!;
  const confirmImg = el.querySelector<HTMLImageElement>("#swConfirmImg")!;
  const rescanBtn = el.querySelector<HTMLButtonElement>("#swRescanBtn")!;

  const setConfirmPressed = (pressed: boolean) => {
    confirmImg.src = pressed
      ? UI_ASSETS.confirmFilled
      : UI_ASSETS.confirmOutline;
    confirmBtn.classList.toggle("sw-device-result__action--pressed", pressed);
  };

  const onConfirmDown = () => setConfirmPressed(true);
  const onConfirmUp = () => setConfirmPressed(false);
  const onConfirm = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmPressed(true);
    window.setTimeout(() => goto("issueInput"), 200);
  };

  const onRescan = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    rescanBtn.classList.add("sw-device-result__action--pressed");
    window.setTimeout(() => goto("capture"), 200);
  };

  confirmBtn.addEventListener("pointerdown", onConfirmDown);
  confirmBtn.addEventListener("pointerup", onConfirmUp);
  confirmBtn.addEventListener("pointerleave", onConfirmUp);
  confirmBtn.addEventListener("click", onConfirm);
  rescanBtn.addEventListener("click", onRescan);

  return () => {
    confirmBtn.removeEventListener("pointerdown", onConfirmDown);
    confirmBtn.removeEventListener("pointerup", onConfirmUp);
    confirmBtn.removeEventListener("pointerleave", onConfirmUp);
    confirmBtn.removeEventListener("click", onConfirm);
    rescanBtn.removeEventListener("click", onRescan);
  };
}
