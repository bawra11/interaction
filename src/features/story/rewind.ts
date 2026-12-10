/** How far back you must scroll before a stop undoes what its button did. A whole stop is 1. */
const BACK = 0.12;

/** Decides when a stop goes back to how you found it: when you scroll back after using it, or leave. */
export function makeRewinder() {
  let at = 0, far: number | null = null;
  return {
    /** Somebody did something at this stop. */
    touched(stop: number, local: number) {
      if (stop === at) far = Math.max(far ?? 0, local);
    },
    /** Call every frame. Gives the stop to put back, if any. */
    step(stop: number, local: number): number | null {
      if (stop !== at) {
        const left = at;
        at = stop; far = null;
        return left;
      }
      if (far === null) return null;
      far = Math.max(far, local);
      if (local >= far - BACK) return null;
      far = null;
      return stop;
    },
  };
}
