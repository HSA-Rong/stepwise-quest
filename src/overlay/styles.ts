export const OVERLAY_STYLES = `
  @keyframes sw-scan-move {
    0% { transform: translateY(-24px); }
    50% { transform: translateY(24px); }
    100% { transform: translateY(-24px); }
  }
  @keyframes sw-spin {
    to { transform: rotate(360deg); }
  }
  @keyframes sw-fade-pulse {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 1; }
  }

  #stepwise-overlay {
    font-family: Calibri, "Segoe UI", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .sw-back-btn {
    position: absolute;
    left: 16px;
    top: 16px;
    width: 40px;
    height: 40px;
    padding: 0;
    border: none;
    background: transparent;
    pointer-events: auto;
    cursor: pointer;
    z-index: 4;
  }
  .sw-back-btn img { width: 100%; height: 100%; display: block; }

  .sw-bottom-btn {
    position: absolute;
    left: 50%;
    bottom: 48px;
    transform: translateX(-50%);
    padding: 0;
    border: none;
    background: transparent;
    pointer-events: auto;
    cursor: pointer;
  }
  .sw-bottom-btn img { width: min(320px, 82vw); display: block; }

  .sw-welcome-logo {
    position: absolute;
    left: 50%;
    top: 22%;
    transform: translate(-50%, -50%);
    width: min(72vw, 320px);
    pointer-events: none;
  }

  .sw-scan-line {
    position: absolute;
    left: 8%;
    right: 8%;
    top: 36%;
    width: 84%;
    animation: sw-scan-move 1.6s ease-in-out infinite;
    pointer-events: none;
  }

  .sw-capture-viewfinder-wrap {
    position: absolute;
    left: 50%;
    top: 40%;
    transform: translate(-50%, -50%);
    width: 78vw;
    max-width: 360px;
    z-index: 2;
    pointer-events: none;
  }
  .sw-capture-scan-text {
    display: block;
    width: 100%;
    margin: 0 0 12px;
  }
  .sw-capture-frame {
    position: relative;
    width: 100%;
    height: 52vw;
    max-height: 240px;
    border: 2px solid rgba(255, 255, 255, 0.85);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.32);
  }
  .sw-capture-scan-beam {
    position: absolute;
    left: 0;
    width: 100%;
    animation: sw-capture-beam 1.6s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes sw-capture-beam {
    0%, 100% { top: 0; opacity: 0.85; }
    50% { top: calc(100% - 10px); opacity: 1; }
  }

  .sw-gradient-bar {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    pointer-events: none;
  }

  /* ── Device result (high-fidelity) ── */
  .sw-device-result-bg {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    filter: brightness(0.55);
    pointer-events: none;
    z-index: 0;
  }
  .sw-device-result {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(94vw, 500px);
    pointer-events: auto;
    z-index: 1;
  }
  .sw-device-result__header {
    display: block;
    width: min(78vw, 300px);
    margin: 0 auto 18px;
  }
  .sw-device-result__card {
    position: relative;
    width: 100%;
  }
  .sw-device-result__card-bg {
    width: 100%;
    display: block;
    pointer-events: none;
  }
  .sw-device-result__body {
    position: absolute;
    inset: 11% 7% 13% 9%;
    display: flex;
    align-items: stretch;
    gap: 10px;
    pointer-events: none;
  }
  .sw-device-result__left {
    flex: 1 1 58%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .sw-device-result__category {
    font-size: clamp(11px, 2.9vw, 13px);
    color: rgba(255, 255, 255, 0.88);
    margin-bottom: 6px;
    line-height: 1.3;
  }
  .sw-device-result__model {
    font-size: clamp(14px, 3.9vw, 19px);
    font-weight: 700;
    color: #fff;
    line-height: 1.22;
    margin-bottom: 12px;
    word-break: break-word;
  }
  .sw-device-result__confidence {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    font-size: clamp(12px, 3.1vw, 14px);
    color: #fff;
  }
  .sw-device-result__confidence-pill {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 52px;
    height: 24px;
    padding: 0 10px;
  }
  .sw-device-result__confidence-pill-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: fill;
  }
  .sw-device-result__confidence-value {
    position: relative;
    z-index: 1;
    font-weight: 700;
    font-size: 12px;
    color: #7e1b3b;
  }
  .sw-device-result__actions {
    display: flex;
    gap: 10px;
    align-items: center;
    pointer-events: auto;
  }
  .sw-device-result__action {
    flex: 1 1 0;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    transition: transform 0.12s ease, opacity 0.12s ease;
  }
  .sw-device-result__action img {
    width: 100%;
    display: block;
  }
  .sw-device-result__action--pressed {
    transform: scale(0.96);
    opacity: 0.85;
  }
  .sw-device-result__photo-wrap {
    flex: 0 0 38%;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
  }
  .sw-device-result__photo {
    width: 100%;
    max-height: 130px;
    object-fit: cover;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    background: rgba(0, 0, 0, 0.2);
  }

  /* ── Issue input (device info + problem form) ── */
  .sw-issue {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(92vw, 440px);
    pointer-events: auto;
  }
  .sw-issue__device {
    margin-bottom: 22px;
    text-align: left;
  }
  .sw-issue__category {
    font-size: clamp(11px, 2.8vw, 13px);
    color: rgba(255, 255, 255, 0.88);
    margin-bottom: 6px;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.55);
  }
  .sw-issue__model {
    font-size: clamp(16px, 4.2vw, 22px);
    font-weight: 700;
    color: #fff;
    line-height: 1.25;
    word-break: break-word;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
  }
  .sw-issue__title {
    margin: 0 0 20px;
    font-size: clamp(18px, 4.8vw, 24px);
    font-weight: 700;
    color: #fff;
    text-align: left;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
  }
  .sw-issue__field-wrap {
    position: relative;
    margin-bottom: 16px;
  }
  .sw-issue__input {
    width: 100%;
    box-sizing: border-box;
    padding: 16px 18px;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(8px);
    color: #fff;
    font-size: 16px;
    outline: none;
  }
  .sw-issue__input::placeholder { color: rgba(255, 255, 255, 0.45); }
  .sw-issue__actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 12px;
  }
  .sw-issue__demo {
    display: block;
    width: 100%;
    padding: 12px;
    border-radius: 999px;
    border: 1px dashed rgba(255, 255, 255, 0.45);
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.92);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .sw-issue__voice {
    display: block;
    width: 100%;
    padding: 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.4);
    background: rgba(126, 27, 59, 0.35);
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  }
  .sw-issue__voice--listening {
    background: rgba(126, 27, 59, 0.65);
    box-shadow: 0 0 0 2px rgba(255, 120, 160, 0.45);
  }
  .sw-issue__voice--processing {
    opacity: 0.75;
    cursor: wait;
  }
  .sw-issue__voice:disabled {
    cursor: wait;
    opacity: 0.7;
  }
  .sw-issue__voice-status {
    margin: 0 0 10px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.75);
    text-align: center;
  }
  .sw-issue__voice-error {
    margin: 0 0 12px;
    font-size: 13px;
    color: #ffb4b4;
    text-align: center;
  }
  .sw-issue__error {
    margin: 0 0 12px;
    font-size: 13px;
    color: #ffb4b4;
    text-align: center;
  }
  .sw-issue__submit {
    display: block;
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 999px;
    background: #7e1b3b;
    color: #fff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }
  .sw-issue__submit--outline {
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.5);
  }

  /* ── Diagnosis / solution cards ── */
  .sw-glass-card {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(92vw, 460px);
    max-height: 70vh;
    overflow-y: auto;
    padding: 22px 20px;
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    background: rgba(10, 10, 16, 0.55);
    backdrop-filter: blur(14px);
    color: #fff;
    box-sizing: border-box;
    pointer-events: auto;
  }
  .sw-glass-card h2 {
    margin: 0 0 8px;
    font-size: 18px;
    font-weight: 700;
  }
  .sw-glass-card p {
    margin: 0 0 14px;
    font-size: 14px;
    line-height: 1.55;
    color: rgba(255, 255, 255, 0.88);
  }
  .sw-step-list { list-style: none; padding: 0; margin: 0 0 18px; }
  .sw-step-list li {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
    font-size: 13px;
    line-height: 1.5;
  }
  .sw-step-num {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: rgba(126, 27, 59, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
  }
  .sw-primary-btn {
    display: block;
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 999px;
    background: #7e1b3b;
    color: #fff;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    margin-top: 8px;
  }
  .sw-secondary-btn {
    display: block;
    width: 100%;
    padding: 12px;
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 999px;
    background: transparent;
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    margin-top: 10px;
  }

  /* ── Loading ── */
  .sw-loading {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    color: #fff;
    pointer-events: none;
  }
  .sw-loading__spinner {
    width: 52px;
    height: 52px;
    border: 4px solid rgba(255, 255, 255, 0.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: sw-spin 0.9s linear infinite;
    margin: 0 auto 16px;
  }
  .sw-loading__text {
    font-size: 16px;
    font-weight: 600;
    animation: sw-fade-pulse 1.6s ease-in-out infinite;
  }

  /* ── AR guide hotspots ── */
  .sw-hotspot {
    position: absolute;
    background: rgba(255, 255, 255, 0.04);
    border: none;
    pointer-events: auto;
    cursor: pointer;
  }
  .hotspot-dustbin { left: 54%; top: 14%; width: 38%; height: 14%; }
  .hotspot-filter { left: 10%; top: 28%; width: 38%; height: 14%; }
  .hotspot-nozzle { left: 46%; top: 46%; width: 44%; height: 14%; }

  /* ── Escalate ── */
  .sw-escalate-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(126, 27, 59, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 12px;
    font-size: 22px;
  }
`;
