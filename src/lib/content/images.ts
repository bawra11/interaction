/** Gallery / programme / brand tokens — mostly Supabase Storage `gallery/legacy/`.
 * Distinction badge icons are static SVGs under `public/images/`.
 */

import {
  OTHER_DISTINCTIONS_ICON_URL,
  canonicalDistinctionIconUrl,
} from "@/lib/types";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const LEGACY_PREFIX = "gallery/legacy";

/** Match scripts/migrate-images-to-storage.mjs `legacyStoragePath`. */
function legacyObjectName(filename: string) {
  return filename
    .normalize("NFKC")
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9._-]/g, "_");
}

function legacyUrl(filename: string) {
  if (!SUPABASE_URL) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required for media URLs");
  }
  const object = legacyObjectName(filename);
  return `${SUPABASE_URL}/storage/v1/object/public/${LEGACY_PREFIX}/${object}`;
}

export const IMAGES = {
  logo: legacyUrl("ivaf_Logo.png"),
  award: legacyUrl("award.png"),
  badgeAivf: canonicalDistinctionIconUrl("dt-aivf"),
  badgeFivf: canonicalDistinctionIconUrl("dt-fivf"),
  badgeMivf: canonicalDistinctionIconUrl("dt-mivf"),
  badgeHonIvaf: canonicalDistinctionIconUrl("dt-hon-ivaf"),
  badgeOther: OTHER_DISTINCTIONS_ICON_URL,

  abLadakh: legacyUrl("AB_LD_15.jpg"),
  abLingshed: legacyUrl("AB_Lingshed_1.jpg"),
  abRainbowOverLake: legacyUrl("AB_Rainbow over Lake.jpg"),
  abTransit: legacyUrl("ABTransit_2.jpg"),
  abZangla: legacyUrl("ABZangla_6.jpg"),

  asValleyLight: legacyUrl("AS_DSC5451.jpg"),
  asMountainLight: legacyUrl("AS_DSC5687.jpg"),
  asPath: legacyUrl("AS_DSC1510.jpg"),
  asMono: legacyUrl("AS_DSC3653mono.jpg"),
  asLandscape: legacyUrl("AS_DSC4786.jpg"),

  bgUrbanTales: legacyUrl("BG_DSC_0939.jpg"),
  bgStreet: legacyUrl("BG_DSC_0864.jpg"),
  bgMarket: legacyUrl("BG_DSC_0969.jpg"),
  bgNight: legacyUrl("BG_DSC_1864.jpg"),

  cmExhibition: legacyUrl("CM_DSC_2543-Edit.jpg"),
  cmCulturalHeritage: legacyUrl("CM_DSC_4336.jpg"),

  ddStreetLife: legacyUrl("DD_xDSC05599.jpg"),
  ddCrowd: legacyUrl("DD_xDSC02013.jpg"),
  ddMarket: legacyUrl("DD_xDSC05570.jpg"),
  ddAlley: legacyUrl("DD_xDSC05601.jpg"),
  ddPortrait: legacyUrl("DD_xDSC_3942.jpg"),

  dhStillWaters: legacyUrl("DH_P1120205-1.jpg"),
  dhCowboy: legacyUrl("DH_Cowboy.jpg"),

  drMorningSaga: legacyUrl("DR_Morning Saga.jpg"),
  drSerenity: legacyUrl("DR_Serenity.jpg"),
  drTraditionModernity: legacyUrl("DR_Tradition and modernity.jpg"),
  drMorningBath: legacyUrl("DR_Morning bath.jpg"),
  drServantOfGod: legacyUrl("DR_The servant of god.jpg"),

  smRiverSteps: legacyUrl("DSC_1670 choto soumyo.jpg"),
  smGoldenHour: legacyUrl("SM_IMG_0940.jpg"),
  smCritique: legacyUrl("SM_IMG_0912.jpg"),
  smSteps: legacyUrl("SM_IMG_0921.jpg"),

  rdEtherealLight: legacyUrl("RD_xDSC_3998.jpg"),
  rdEveningGlow: legacyUrl("RDxDSC_7892.jpg"),
  rdRiver: legacyUrl("RD_xDSC_2069.jpg"),
  rdMist: legacyUrl("RD_xDSC_7803.jpg"),
  rdDusk: legacyUrl("RD_xDSC_8067.jpg"),

  sbSilentMoments: legacyUrl("SB_DSC_1118.jpg"),
  sbHarbor: legacyUrl("SB_DSC_1784.jpg"),
  sbQuietStreet: legacyUrl("SB_DSC_7916.jpg"),

  somnathDeepavali: legacyUrl("Somnath_Deepavali.jpg"),
  somnathTemple: legacyUrl("Somnath_01 DSC_3012.jpg"),
  somnathImagination: legacyUrl("Somnath_02 Imagination of future.jpg"),
  somnathPortrait: legacyUrl("Somnath_DSC_3192.jpg"),

  sumitTimeless: legacyUrl("Sumit_003.jpg"),
  sumit001: legacyUrl("Sumit_001.jpg"),
  sumit002: legacyUrl("Sumit_002.jpg"),
  sumit004: legacyUrl("Sumit_004.jpg"),
  sumit005: legacyUrl("Sumit_005.jpg"),
  sumit006: legacyUrl("Sumit_006.jpg"),
  sumit008: legacyUrl("Sumit_008.jpg"),
  sumit009: legacyUrl("Sumit_009.jpg"),

  tdReflection: legacyUrl("TD_Reflection.jpg"),
  tdFieldWork: legacyUrl("TD_Working in the field.jpg"),
  tdGossip: legacyUrl("TD_Gossiping in courtyard.jpg"),
  tdTemple: legacyUrl("TD_TAP_0545.jpg"),

  mrcTemple: legacyUrl("MRC_DSC04381.jpg"),
  mrcCourtyard: legacyUrl("MRC_DSC04413.jpg"),
  mrcFestival: legacyUrl("MRC_DSC04441.jpg"),
} as const;

export type ImageToken = (typeof IMAGES)[keyof typeof IMAGES];
