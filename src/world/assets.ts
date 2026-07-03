import { AssetManifest, AssetType } from "@iwsdk/core";

export const assets: AssetManifest = {
  step1EmptyDustBin: {
    // url: "./gltf/vacuum/Step1_EmptyDustBin.glb",
    url: "./gltf/bluevacuum/bluevacuum-1-filter.glb",
    type: AssetType.GLTF,
    priority: "critical",
  },
  step2CleanFilter: {
    //url: "./gltf/vacuum/Step2_CleanFilter.glb",
    url: "./gltf/bluevacuum/bluevacuum-2-tube.glb",
    type: AssetType.GLTF,
    priority: "critical",
  },
  step3CleanBrushHead: {
    // url: "./gltf/vacuum/Step3_CleanBrushHead.glb",
    url: "./gltf/bluevacuum/bluevacuum-3-head.glb",
    type: AssetType.GLTF,
    priority: "critical",
  },
  uprightVacuum: {
    url: "./gltf/vacuum/upright_vacuum.glb",
    type: AssetType.GLTF,
    priority: "background",
  },
};
