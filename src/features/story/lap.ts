import type { Pose } from "./route.ts";

/**
 * The long way round: after a button, the ride loops past the front of the scene before it leaves, so that there is
 * time to read what the button said. Pure maths, in metres from where the loop begins: ahead along the road, and to
 * the right of it.
 */
const R = 2.7, STRAIGHT = 5;
export const LAP = 2 * STRAIGHT + 2 * Math.PI * R;
const HALF = Math.PI * R;

/** Where the ride is at any part (0 to 1) of the loop. `front` is how far (0 to 5) it goes on before it turns off; the rest of the straight is behind where it began. */
export function lapAt(part: number, front: number) {
  const rear = STRAIGHT - front, at = (d: number) => d / R;
  let d = part * LAP;
  if (d < front) return { ahead: d, right: 0, turned: 0 };
  d -= front;
  if (d < HALF) return { ahead: front + R * Math.sin(at(d)), right: R * (1 - Math.cos(at(d))), turned: -at(d) };
  d -= HALF;
  if (d < STRAIGHT) return { ahead: front - d, right: 2 * R, turned: -Math.PI };
  d -= STRAIGHT;
  if (d < HALF) return { ahead: -rear - R * Math.sin(at(d)), right: R * (1 + Math.cos(at(d))), turned: -Math.PI - at(d) };
  return { ahead: Math.min(0, d - HALF - rear), right: 0, turned: -2 * Math.PI };
}

/** A ride that far round its loop. */
export function lapped(pose: Pose, part: number, front: number): Pose {
  const { ahead, right, turned } = lapAt(part, front), c = Math.cos(pose.heading), s = Math.sin(pose.heading);
  return { ...pose, x: pose.x + c * ahead + s * right, z: pose.z - s * ahead + c * right, heading: pose.heading + turned };
}
