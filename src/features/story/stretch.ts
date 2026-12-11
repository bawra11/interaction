/** After a button the street goes on for longer than it did: more road to ride, and three to four seconds to read what the button said. In metres, stop by stop. */
export const ROADS = [0, 18, 18, 21, 19, 18, 18, 18, 6, 18, 0];

/** How far the ride gets ahead of the camera, at any part (0 to 1) of the extra road, before the camera catches up again. */
export function leadAt(part: number, most: number, road: number) {
  const t = Math.min(1, Math.max(0, (part - 0.35) / 0.65));
  return most * (1 - Math.exp((-road * part) / most)) * (1 - (t * t * (3 - t)) / 2); // it goes by at the speed it does after that
}
