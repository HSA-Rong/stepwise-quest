/** All UI asset paths under public/ui — single source of truth. */
const UI = "./ui";

export const UI_ASSETS = {
  // Welcome / scan
  logo: `${UI}/sw_logo2.svg`,
  addDevice: `${UI}/1_adddevice.png`,
  addDeviceClicked: `${UI}/1_adddevice_clicked.png`,
  scanGradient: `${UI}/2_scan.png`,
  scanText: `${UI}/2_text_scan.png`,

  // Device result (detected)
  resultCardBg: `${UI}/3_background_result.svg`,
  textDetected: `${UI}/3_text_deteted.svg`,
  confirmFilled: `${UI}/button_Confrim1.svg`,
  confirmOutline: `${UI}/button_Confrim2.svg`,
  rescan: `${UI}/button_Rescan.svg`,
  confidencePill: `${UI}/button_Confidence.svg`,
  back: `${UI}/button_back.svg`,

  // Device hub / troubleshooting entry
  hubCardBg: `${UI}/4.2_background_Troubleshooting.png`,
  hubTroubleshootingLabel: `${UI}/4.1_text_Troubleshooting.png`,
  hubTroubleshootingBtn: `${UI}/4.3_button_Troubleshooting.png`,
  hubTroubleshootingBtnPressed: `${UI}/4.3_button_Troubleshooting_clicked.png`,

  // User guide (optional path)
  userGuideBg: `${UI}/5.png`,
  userGuideDiagram: `${UI}/5_userguide.png`,

  // AR guide labels
  labelDustbin: `${UI}/check1.1.png`,
  labelDustbinActive: `${UI}/check1.2.png`,
  labelDustbinDone: `${UI}/check1.3.png`,
  labelFilter: `${UI}/check2.1.png`,
  labelFilterActive: `${UI}/check2.2.png`,
  labelFilterDone: `${UI}/check2.3.png`,
  labelNozzle: `${UI}/check3.1.png`,
  labelNozzleActive: `${UI}/check3.2.png`,
  labelNozzleDone: `${UI}/check3.3.png`,
} as const;

export type UiAssetKey = keyof typeof UI_ASSETS;

export const SW_COLORS = {
  maroon: "#7e1b3b",
  maroonAlt: "#801b3d",
  cream: "#f2f0eb",
  white: "#ffffff",
  black: "#000000",
} as const;
