import type { GotoFn, ScreenCleanup } from "../types/screens.js";

export function showEscalate(
  el: HTMLDivElement,
  goto: GotoFn,
): ScreenCleanup {
  el.innerHTML = `
    <div class="sw-glass-card">
      <div class="sw-escalate-icon">📞</div>
      <h2>Contact support</h2>
      <p>
        Our technicians can walk you through the repair on a live video call
        and arrange service if needed.
      </p>
      <button id="swVideoAssist" class="sw-primary-btn" type="button">
        Video assistance (coming soon)
      </button>
      <button id="swCallSupport" class="sw-secondary-btn" type="button">
        Email support@stepwise.app
      </button>
      <button id="swEscalateBack" class="sw-secondary-btn" type="button">
        Back to guide
      </button>
    </div>
  `;

  const videoBtn = el.querySelector<HTMLButtonElement>("#swVideoAssist")!;
  const callBtn = el.querySelector<HTMLButtonElement>("#swCallSupport")!;
  const backBtn = el.querySelector<HTMLButtonElement>("#swEscalateBack")!;

  const onVideo = (e: Event) => {
    e.preventDefault();
    videoBtn.textContent = "Video session placeholder — not implemented";
  };
  const onCall = (e: Event) => {
    e.preventDefault();
    window.location.href = "mailto:support@stepwise.app";
  };
  const onBack = (e: Event) => {
    e.preventDefault();
    goto("arGuide");
  };

  videoBtn.addEventListener("click", onVideo);
  callBtn.addEventListener("click", onCall);
  backBtn.addEventListener("click", onBack);

  return () => {
    videoBtn.removeEventListener("click", onVideo);
    callBtn.removeEventListener("click", onCall);
    backBtn.removeEventListener("click", onBack);
  };
}
