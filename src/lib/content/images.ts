/** Canonical image path tokens — use these instead of hardcoding `/images/...`. */
export const IMAGES = {
  logo: "/images/ivaf Logo.png",
  award: "/images/award.png",

  abLadakh: "/images/AB_LD_15.jpg",
  abLingshed: "/images/AB_Lingshed_1.jpg",
  abRainbowOverLake: "/images/AB_Rainbow over Lake.jpg",

  asValleyLight: "/images/AS_DSC5451.jpg",
  asMountainLight: "/images/AS_DSC5687.jpg",

  bgUrbanTales: "/images/BG_DSC_0939.jpg",

  cmExhibition: "/images/CM_DSC_2543-Edit.jpg",
  cmCulturalHeritage: "/images/CM_DSC_4336.jpg",

  ddStreetLife: "/images/DD_xDSC05599.jpg",

  dhStillWaters: "/images/DH_P1120205-1.jpg",
  dhCowboy: "/images/DH_Cowboy.jpg",

  drMorningSaga: "/images/DR_Morning Saga.jpg",
  drSerenity: "/images/DR_Serenity.jpg",
  drTraditionModernity: "/images/DR_Tradition and modernity.jpg",

  smRiverSteps: "/images/DSC_1670 choto soumyo.jpg",
  smGoldenHour: "/images/SM_IMG_0940.jpg",
  smCritique: "/images/SM_IMG_0912.jpg",

  rdEtherealLight: "/images/RD_xDSC_3998.jpg",
  rdEveningGlow: "/images/RDxDSC_7892.jpg",

  sbSilentMoments: "/images/SB_DSC_1118.jpg",
  somnathDeepavali: "/images/Somnath_Deepavali.jpg",
  sumitTimeless: "/images/Sumit_003.jpg",

  tdReflection: "/images/TD_Reflection.jpg",
  tdFieldWork: "/images/TD_Working in the field.jpg",
} as const;

export type ImageToken = (typeof IMAGES)[keyof typeof IMAGES];
