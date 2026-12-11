/** The sound of a bicycle bell, slow enough to see: rings spreading flat through the air. */
const SOUND = 343, SLOWED = 100, HERTZ = 2350, EVERY = 4; // every fourth wave, or they would be one solid disc
const SPEED = SOUND / SLOWED, APART = (SOUND / HERTZ) * EVERY, LIFE = 1.15;
export const RINGS = 8;
/** Seconds until the last of it has gone. */
export const LASTS = LIFE + (RINGS * APART) / SPEED;

/** One ring, some time after the bell was struck: how wide, and how much of it is left. */
export function ringAt(i: number, time: number) {
  const age = time - (i * APART) / SPEED;
  return age > 0 && age < LIFE ? { radius: SPEED * age, fade: 1 - age / LIFE } : null;
}
