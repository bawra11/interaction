/** Everything you can drive through the story. */
export const RIDES = {
  bus: { name: "Old bus", say: "The bus. Paid for, reliable, no app. Practically extinct.", nose: 2.3, lampY: 1.02, lamps: [0.68, -0.68] },
  roadster: { name: "Roadster", say: "Two seats, no roof, 22 websites. It's not a crisis if you can invoice for it.", nose: 2.2, lampY: 0.66, lamps: [0.62, -0.62] },
  tourer: { name: "Big tourer", say: "Built to cross the Himalayas. Will mostly cross the road, for coffee. 18 websites.", nose: 1.72, lampY: 1.62, lamps: [0] },
  boxy: { name: "Little 4x4", say: "The aerodynamics of a cupboard and the confidence of a bank. 9 websites.", nose: 1.98, lampY: 1.02, lamps: [0.56, -0.56] },
  climber: { name: "Hill bicycle", say: "No engine, no doors, no roof. The suspension alone is 4 websites.", nose: 1.9, lampY: 1.64, lamps: [] },
} as const;
export type RideName = keyof typeof RIDES;
/** What the story starts on. */
export const START: RideName = "climber";

const PLACES = ["roadster", "tourer", "boxy", "climber"] as const;

/** The four rides on the turntable. The one you are driving is out, so the bus has its place. */
export const onTable = (driving: RideName): RideName[] => PLACES.map((r) => (r === driving ? "bus" : r));

/** Quarter turns of the table that bring a place to the front, going the short way round. */
export function turnTo(from: number, place: number) {
  const apart = (((place - from) % 4) + 4) % 4;
  return from + (apart > 2 ? apart - 4 : apart);
}
