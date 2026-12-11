import { Vector3 } from "three";

const way = new Vector3(), out = new Vector3();

/** An arm or a leg: where its joint and its end go, for `to` to be in reach. It bends towards `pole`. */
export function bend(from: Vector3, to: Vector3, upper: number, lower: number, pole: Vector3) {
  way.copy(to).sub(from);
  const d = Math.min(upper + lower - 1e-6, Math.max(Math.abs(upper - lower) + 1e-4, way.length()));
  if (way.lengthSq() < 1e-12) way.set(0, -1, 0);
  way.normalize();
  out.copy(pole).addScaledVector(way, -pole.dot(way));
  if (out.lengthSq() < 1e-9) out.set(way.y, way.z, way.x).addScaledVector(way, -(way.x * way.y + way.y * way.z + way.z * way.x));
  out.normalize();
  const cos = Math.min(1, (upper * upper + d * d - lower * lower) / (2 * upper * d)), sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  return { middle: from.clone().addScaledVector(way, upper * cos).addScaledVector(out, upper * sin), end: from.clone().addScaledVector(way, d) };
}

/** Places on something ridden towards +x, as a rider sitting at `seat` and drawn at `scale` sees them: see Rig. */
export const seen = (seat: [number, number], scale: number) => (x: number, y: number, z: number) => new Vector3(z, y - seat[1], x - seat[0]).divideScalar(scale);

/** Where a pedal is, for a crank of length 1 turned by `angle`. Side 1 starts in front. */
export const pedal = (side: number, angle: number): [x: number, y: number] => [side * Math.cos(angle), -side * Math.sin(angle)];
