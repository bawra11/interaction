/** Faces baWra makes. `look` is where the eyes point, `brow` is how far the brows go up and how far their inner ends do. */
export type Mood = { eyes: "open" | "smile" | "shut"; look?: [number, number]; brow?: [number, number]; mouth: "rest" | "smirk" | "grin"; zzz?: boolean };
export const MOODS = {
  cool: { eyes: "open", mouth: "smirk" },
  laugh: { eyes: "smile", brow: [0.05, 0.1], mouth: "grin" },
  sleep: { eyes: "shut", mouth: "rest", zzz: true },
  roll: { eyes: "open", look: [0.35, 0.95], brow: [0.07, 0.3], mouth: "rest" },
  doubt: { eyes: "open", look: [-0.7, 0.45], brow: [0.01, -0.32], mouth: "rest" },
  proud: { eyes: "open", look: [0, -0.1], brow: [0.06, 0], mouth: "grin" },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

/** Blinking: shut for a moment every few seconds, never in step with anything. */
export const blinking = (time: number, offset = 0) => (time + offset * 1.7) % 3.7 < 0.13;
