import * as THREE from "three";

export type Grip = "easy" | "palm" | "cross" | "point" | "fist";
/** Four fingers from the first to the little one, then the thumb: [sideways lean, curl, length]. */
const FINGERS: Record<Grip, [number, number, number][]> = {
  easy: [[-0.1, 0.7, 0.8], [0, 0.75, 0.85], [0.08, 0.8, 0.8], [0.16, 0.85, 0.65]],
  palm: [[-0.22, 0, 1.1], [-0.03, 0, 1.2], [0.15, 0, 1.1], [0.36, 0, 0.9]],
  cross: [[0.2, 0, 1.2], [-0.2, -0.16, 1.15], [0.06, 2.3, 0.8], [0.14, 2.3, 0.7]],
  fist: [[-0.04, 1.5, 0.95], [0, 1.5, 1], [0.04, 1.5, 0.95], [0.08, 1.5, 0.8]],
  point: [[0, 0, 1.25], [0, 2.3, 0.8], [0.06, 2.3, 0.8], [0.12, 2.3, 0.7]],
};

/** A hand hanging down from the wrist. The thumb is on the -x side, and a fist holds on from above. */
export function Hand({ grip, skin }: { grip: Grip; skin: THREE.Material }) {
  return (
    <group scale-z={grip === "fist" ? -1 : 1}>
      <mesh material={skin} position-y={-0.11} scale={[0.155, 0.16, 0.085]} castShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
      {FINGERS[grip].map(([lean, curl, long], i) => {
        const l = 0.19 * long;
        return (
          <group key={i} position={[-0.105 + i * 0.07, -0.21 + Math.abs(i - 1.4) * 0.022, 0.01]} rotation={[-curl, 0, lean]}>
            <mesh material={skin} position-y={-l / 2} castShadow><capsuleGeometry args={[0.043, l, 4, 10]} /></mesh>
          </group>
        );
      })}
      <group position={[-0.12, -0.07, 0.02]} rotation={grip === "palm" ? [0, 0, -1] : [0.9, 0.3, grip === "easy" ? -0.45 : 0.35]}><mesh material={skin} position-y={-0.1}><capsuleGeometry args={[0.048, 0.13, 4, 10]} /></mesh></group>
    </group>
  );
}
