/** How keenly the ride follows the scroll bar. */
const KEEN = 12;

/**
 * Follows a place that moves in jumps, such as a page under a mouse wheel: pulls away and slows down gently, and never goes past.
 * Places are in any unit you like, and speed in that unit per second.
 */
export function chase({ at, speed }: { at: number; speed: number }, to: number, dt: number) {
  const off = at - to, push = speed + KEEN * off, fade = Math.exp(-KEEN * dt), left = (off + push * dt) * fade;
  if (left * (off || speed) < 0 || (!off && speed)) return { at: to, speed: 0 };
  return { at: to + left, speed: (speed - KEEN * push * dt) * fade };
}
