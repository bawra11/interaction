/** Canonical image path tokens — use these instead of hardcoding `/images/...`.
 * Source library: `/Users/explorex/Documents/dev/ivaf/images` (copied into `public/images`).
 */
export const IMAGES = {
  logo: "/images/ivaf Logo.png",
  award: "/images/award.png",

  abLadakh: "/images/AB_LD_15.jpg",
  abLingshed: "/images/AB_Lingshed_1.jpg",
  abRainbowOverLake: "/images/AB_Rainbow over Lake.jpg",
  abTransit: "/images/ABTransit_2.jpg",
  abZangla: "/images/ABZangla_6.jpg",

  asValleyLight: "/images/AS_DSC5451.jpg",
  asMountainLight: "/images/AS_DSC5687.jpg",
  asPath: "/images/AS_DSC1510.jpg",
  asMono: "/images/AS_DSC3653mono.jpg",
  asLandscape: "/images/AS_DSC4786.jpg",

  bgUrbanTales: "/images/BG_DSC_0939.jpg",
  bgStreet: "/images/BG_DSC_0864.jpg",
  bgMarket: "/images/BG_DSC_0969.jpg",
  bgNight: "/images/BG_DSC_1864.jpg",

  cmExhibition: "/images/CM_DSC_2543-Edit.jpg",
  cmCulturalHeritage: "/images/CM_DSC_4336.jpg",

  ddStreetLife: "/images/DD_xDSC05599.jpg",
  ddCrowd: "/images/DD_xDSC02013.jpg",
  ddMarket: "/images/DD_xDSC05570.jpg",
  ddAlley: "/images/DD_xDSC05601.jpg",
  ddPortrait: "/images/DD_xDSC_3942.jpg",

  dhStillWaters: "/images/DH_P1120205-1.jpg",
  dhCowboy: "/images/DH_Cowboy.jpg",

  drMorningSaga: "/images/DR_Morning Saga.jpg",
  drSerenity: "/images/DR_Serenity.jpg",
  drTraditionModernity: "/images/DR_Tradition and modernity.jpg",
  drMorningBath: "/images/DR_Morning bath.jpg",
  drServantOfGod: "/images/DR_The servant of god.jpg",

  smRiverSteps: "/images/DSC_1670 choto soumyo.jpg",
  smGoldenHour: "/images/SM_IMG_0940.jpg",
  smCritique: "/images/SM_IMG_0912.jpg",
  smSteps: "/images/SM_IMG_0921.jpg",

  rdEtherealLight: "/images/RD_xDSC_3998.jpg",
  rdEveningGlow: "/images/RDxDSC_7892.jpg",
  rdRiver: "/images/RD_xDSC_2069.jpg",
  rdMist: "/images/RD_xDSC_7803.jpg",
  rdDusk: "/images/RD_xDSC_8067.jpg",

  sbSilentMoments: "/images/SB_DSC_1118.jpg",
  sbHarbor: "/images/SB_DSC_1784.jpg",
  sbQuietStreet: "/images/SB_DSC_7916.jpg",

  somnathDeepavali: "/images/Somnath_Deepavali.jpg",
  somnathTemple: "/images/Somnath_01 DSC_3012.jpg",
  somnathImagination: "/images/Somnath_02 Imagination of future.jpg",
  somnathPortrait: "/images/Somnath_DSC_3192.jpg",

  sumitTimeless: "/images/Sumit_003.jpg",
  sumit001: "/images/Sumit_001.jpg",
  sumit002: "/images/Sumit_002.jpg",
  sumit004: "/images/Sumit_004.jpg",
  sumit005: "/images/Sumit_005.jpg",
  sumit006: "/images/Sumit_006.jpg",
  sumit008: "/images/Sumit_008.jpg",
  sumit009: "/images/Sumit_009.jpg",

  tdReflection: "/images/TD_Reflection.jpg",
  tdFieldWork: "/images/TD_Working in the field.jpg",
  tdGossip: "/images/TD_Gossiping in courtyard.jpg",
  tdTemple: "/images/TD_TAP_0545.jpg",

  mrcTemple: "/images/MRC_DSC04381.jpg",
  mrcCourtyard: "/images/MRC_DSC04413.jpg",
  mrcFestival: "/images/MRC_DSC04441.jpg",
} as const;

export type ImageToken = (typeof IMAGES)[keyof typeof IMAGES];
