import { AssetManifest, AssetType } from "@iwsdk/core";

export const assets: AssetManifest = {
  step1EmptyDustBin: {
    url: "./gltf/vacuum/Step1_EmptyDustBin.glb",
    type: AssetType.GLTF,
    priority: "critical",
  },
  step2CleanFilter: {
    url: "./gltf/vacuum/Step2_CleanFilter.glb",
    type: AssetType.GLTF,
    priority: "critical",
  },
  step3CleanBrushHead: {
    url: "./gltf/vacuum/Step3_CleanBrushHead.glb",
    type: AssetType.GLTF,
    priority: "critical",
  },
  uprightVacuum: {
    url: "./gltf/vacuum/upright_vacuum.glb",
    type: AssetType.GLTF,
    priority: "background",
  },
};
