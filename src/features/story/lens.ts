/** The numbers on the camera at stop 4 and the film camera at stop 5, worked out from how far you have scrolled. */
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The first camera's whole range, in millimetres: thirty times zoom. */
export const WIDE = 27, LONG = 810;
/** How far zoomed in, 0 to 1: in, then most of the way out again. */
export const zoomAt = (local: number) => smooth(clamp01((local - 0.26) / 0.22)) * (1 - 0.75 * smooth(clamp01((local - 0.74) / 0.14)));
/** The angle the world is seen at: as anywhere else on the way in and on the way out. */
export const angleAt = (local: number) => 30 + (3 - 9 * zoomAt(local)) * smooth(clamp01(local / 0.2)) * (1 - smooth(clamp01((local - 0.76) / 0.14)));
export const focalAt = (zoom: number) => Math.round(WIDE * (LONG / WIDE) ** zoom);
/** A small camera's lens lets in less light the longer it gets. */
export const apertureAt = (zoom: number) => Math.round((2.8 + 2.8 * zoom) * 10) / 10;
/** A steady hand needs one over the focal length. */
export const shutterAt = (zoom: number) => [60, 125, 250, 500, 1000].find((s) => s >= focalAt(zoom))!;
/** Hunts, misses, then locks. 1 is perfectly out of focus. */
export const blurAt = (local: number) => clamp01((local - 0.3) / 0.12);
export const focusAt = (local: number) => smooth(clamp01((local - 0.46) / 0.16));
export const locked = (local: number) => local < 0.3 || focusAt(local) > 0.97;

/** One long exposure: thirty seconds, f/11, ISO 100. */
export const EXPOSURE = 30;
export const openFor = (local: number) => EXPOSURE * clamp01((local - 0.14) / 0.6);
/** Every exposure is one frame of a time-lapse: 264 of them make 11 seconds at 24 a second. */
export const FRAMES = 264;
export const frameAt = (local: number) => Math.round(FRAMES * clamp01((local - 0.14) / 0.6));
