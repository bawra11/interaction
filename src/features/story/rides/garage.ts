import type { RideName } from "@/features/remix";

/** What a ride says for itself, and where its headlights are: how far ahead, how high, and how far to the side. */
type RideFacts = { say: string; nose: number; lampY: number; lamps: readonly number[] };
/** Everything you can drive through the story. */
export const RIDES: Record<RideName, RideFacts> = {
  bus: { say: "The bus. Paid for, reliable, no app. Practically extinct.", nose: 2.3, lampY: 1.02, lamps: [0.68, -0.68] },
  roadster: { say: "Two seats, no roof, 22 websites. It's not a crisis if you can invoice for it.", nose: 2.2, lampY: 0.66, lamps: [0.62, -0.62] },
  tourer: { say: "Built to cross the Himalayas. Will mostly cross the road, for coffee. 18 websites.", nose: 1.72, lampY: 1.62, lamps: [0] },
  boxy: { say: "The aerodynamics of a cupboard and the confidence of a bank. 9 websites.", nose: 1.98, lampY: 1.02, lamps: [0.56, -0.56] },
  climber: { say: "No engine, no doors, no roof. The suspension alone is 4 websites.", nose: 1.9, lampY: 1.64, lamps: [] },
  auto: { say: "Three wheels, one meter, zero use of the meter. 3 websites.", nose: 1.95, lampY: 1.1, lamps: [0] },
  tuktuk: { say: "The auto's cousin who went abroad once and won't stop about it. 4 websites, neon extra.", nose: 1.7, lampY: 1.4, lamps: [0.42, -0.42] },
  rickshaw: { say: "Runs on legs and samosas. Carbon neutral before it was a slide in your deck. 2 websites.", nose: 2.1, lampY: 1.3, lamps: [] },
  racer: { say: "Weighs less than your feature list. Costs more than your app. 6 websites.", nose: 1.9, lampY: 1.6, lamps: [] },
  scooter: { say: "Tilt it, kick it, pray. Same steps as restarting your old website. 2 websites.", nose: 1.1, lampY: 1.98, lamps: [0] },
  superbike: { say: "Goes from 0 to 100 faster than you change the brief. 14 websites.", nose: 1.85, lampY: 1.5, lamps: [0.15, -0.15] },
  sidecar: { say: "One seat for me. One for the client who likes to watch. 7 websites.", nose: 1.4, lampY: 1.8, lamps: [-0.62] },
  taxi: { say: "Knows every shortcut, takes none, bills by the hour. I feel seen. 5 websites.", nose: 2.1, lampY: 0.9, lamps: [0.56, -0.56] },
  formula: { say: "Four new tyres in two seconds. You took two weeks over a font. 300 websites.", nose: 2.4, lampY: 0.5, lamps: [] },
  monster: { say: "It doesn't find parking. It makes parking. 16 websites.", nose: 2.1, lampY: 2.0, lamps: [0.62, -0.62] },
  tractor: { say: "Slow, loud, never crashes. Everything your startup isn't. 8 websites.", nose: 1.95, lampY: 1.3, lamps: [0.36, -0.36] },
  truck: { say: "Carries nine tonnes, or one client's technical debt. 12 websites.", nose: 2.4, lampY: 0.95, lamps: [0.68, -0.68] },
  firetruck: { say: "For clients who write \"no hurry\" at 11 pm. 25 websites.", nose: 2.25, lampY: 1.1, lamps: [0.55, -0.55] },
  ambulance: { say: "For websites built by somebody's cousin. Siren extra. 10 websites.", nose: 2.3, lampY: 1.02, lamps: [0.68, -0.68] },
  icecream: { say: "Plays one tune for ever, like your morning standup. 3 websites, sprinkles extra.", nose: 2.3, lampY: 0.95, lamps: [0.62, -0.62] },
};

/** Quarter turns of the table that bring a place to the front, going the short way round. */
export function turnTo(from: number, place: number) {
  const apart = (((place - from) % 4) + 4) % 4;
  return from + (apart > 2 ? apart - 4 : apart);
}

/** The turntable, next to where the stop stands: its middle, how high its top is, how far out the rides are, and how askew they're parked. */
export const TABLE = { x: 0.6, y: 1.7, z: -7.6, out: 3.1, askew: -0.25 };
export type Spot = { x: number; y: number; z: number; heading: number };
/** Where a place on the turntable is, with the table turned by `angle`. */
export function slotAt(place: number, angle: number): Spot {
  const a = (place * Math.PI) / 2 + angle;
  return { x: TABLE.x + Math.sin(a) * TABLE.out, y: TABLE.y, z: TABLE.z + Math.cos(a) * TABLE.out, heading: a + TABLE.askew };
}
/** Off the table and down on to the road, `t` from 0 to 1. */
export function hopAt(from: Spot, to: { x: number; z: number }, t: number): Spot {
  const p = t * t * (3 - 2 * t), round = Math.atan2(Math.sin(from.heading), Math.cos(from.heading));
  return { x: from.x + (to.x - from.x) * p, y: from.y * (1 - p) + 7 * t * (1 - t), z: from.z + (to.z - from.z) * p, heading: from.heading - round * p };
}
