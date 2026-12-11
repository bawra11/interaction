/** How a visitor has turned the camera at a stop: round it, up or down, and closer. */
export type View = { turn: number; tilt: number; zoom: number };
export const LEVEL: View = { turn: 0, tilt: 0, zoom: 1 };

/** As far as each goes before the scenery runs out. */
const TURN = [-1.2, 1.2], TILT = [-0.26, 0.5], ZOOM = [0.6, 2];
const within = (x: unknown, [lo, hi]: number[], usual: number) => (typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : usual);

export function tidy(x: unknown): View {
  const v = (typeof x === "object" && x !== null ? x : {}) as Partial<View>;
  return { turn: within(v.turn, TURN, LEVEL.turn), tilt: within(v.tilt, TILT, LEVEL.tilt), zoom: within(v.zoom, ZOOM, LEVEL.zoom) };
}

/** Dragged so many dots to the right and down, and pinched. */
export const aim = (v: View, { right = 0, down = 0, zoom = 1 }: { right?: number; down?: number; zoom?: number }) => tidy({ turn: v.turn + right * 0.005, tilt: v.tilt + down * 0.003, zoom: v.zoom * zoom });
