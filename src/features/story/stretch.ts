/** After a button the street goes on for longer than it did: more road to ride, and time to read what the button said. In metres. */
export const STRETCH = 36;

/** How far the ride gets ahead of the camera, at any part (0 to 1) of the extra road, before the camera catches up again. */
export function leadAt(part: number, most: number) {
  const t = Math.min(1, Math.max(0, (part - 0.35) / 0.65));
  return most * (1 - Math.exp((-STRETCH * part) / most)) * (1 - t * t * (3 - 2 * t));
}
