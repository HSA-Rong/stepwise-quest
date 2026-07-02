/** Quest Browser and similar XR browsers often lack reliable Web Speech API. */
export function isLikelyQuestBrowser(): boolean {
  return /Quest|OculusBrowser|Oculus|FBAN|FBAV/i.test(navigator.userAgent);
}
