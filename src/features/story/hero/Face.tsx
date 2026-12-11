"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Hero } from "@/features/remix";
import { canvasTexture, displayFont, paint } from "../materials";
import { blinking, MOODS, type Mood, type MoodName } from "./moods";
import { HEAD, ribbon, skull, surface } from "./shape";

const taper = (w: number, from = 0.15) => (t: number) => w * Math.min(1, (from + Math.sin(Math.PI * t)) / (1 + from));
const SIDES = [1, -1] as const;
const EYE = { x: 0.34, y: -0.07 }, BROW = { x: 0.35, y: 0.25 };

/** Every shape on the face, drawn once. Those with a side are drawn for the right and mirrored. */
const make = () => ({
  bare: skull(true),
  stubbly: skull(false),
  brow: ribbon([[0.15, 0.225], [0.27, 0.27], [0.4, 0.27], [0.55, 0.18]], (t) => 0.066 * (1 - 0.72 * t ** 2), 0.02, 0.03).translate(-BROW.x, -BROW.y, -surface(BROW.x, BROW.y)),
  lid: ribbon([[0.145, -0.1], [0.21, 0.04], [0.34, 0.095], [0.47, 0.04], [0.55, -0.075]], taper(0.024), 0.072),
  shut: ribbon([[0.17, -0.09], [0.26, -0.135], [0.36, -0.145], [0.46, -0.13], [0.54, -0.085]], taper(0.02), 0.016),
  smile: ribbon([[0.17, -0.13], [0.24, -0.06], [0.34, -0.03], [0.45, -0.06], [0.54, -0.12]], taper(0.022), 0.016),
  tache: ribbon([[0.015, -0.43], [0.12, -0.42], [0.22, -0.45], [0.31, -0.515]], (t) => 0.046 * (1 - 0.62 * t), 0.02, 0.03),
  tuft: ribbon([[0, -0.7], [0, -0.78], [0, -0.86], [0, -0.94], [0, -1]], (t) => 0.075 + 0.17 * t ** 1.8, 0.015, 0.03),
  lipTop: ribbon([[-0.25, -0.56], [-0.11, -0.525], [0, -0.532], [0.11, -0.525], [0.25, -0.56]], taper(0.036), 0.014, 0.03),
  lipLow: ribbon([[-0.21, -0.58], [-0.1, -0.618], [0, -0.628], [0.1, -0.618], [0.21, -0.58]], taper(0.048), 0.012, 0.035),
  line: ribbon([[-0.24, -0.568], [0, -0.57], [0.24, -0.568]], taper(0.013), 0.048),
  smirkLine: ribbon([[-0.23, -0.575], [0, -0.58], [0.16, -0.56], [0.3, -0.5]], taper(0.015), 0.048),
  grinLips: ribbon([[-0.33, -0.48], [-0.2, -0.565], [0, -0.605], [0.2, -0.565], [0.33, -0.48]], taper(0.12, 0.1), 0.012, 0.02),
  grinDark: ribbon([[-0.3, -0.485], [-0.18, -0.56], [0, -0.597], [0.18, -0.56], [0.3, -0.485]], taper(0.082, 0.05), 0.042),
  teeth: ribbon([[-0.26, -0.485], [-0.16, -0.54], [0, -0.572], [0.16, -0.54], [0.26, -0.485]], taper(0.05, 0.05), 0.05),
});
let made: ReturnType<typeof make> | undefined;

const CURLS = (() => {
  // Fat leaves of hair, swept across and forward, with two that always fall over the forehead.
  const out: THREE.Matrix4[] = [], up = new THREE.Vector3(0, 1, 0), flow = new THREE.Vector3(0.75, -0.35, 0.7);
  const add = (p: THREE.Vector3, along: THREE.Vector3, long: number, fat: number) => out.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(up, along.clone().normalize()), new THREE.Vector3(fat, long, fat * 0.86)));
  const N = 78;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / N) * 1.36, a = i * 2.39996, ring = Math.sqrt(Math.max(0, 1 - y * y)), n = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
    if (n.z > 0.05 && n.y < 0.7) continue; // the face
    if (Math.abs(n.x) > 0.5 && n.z > -0.22 && n.y < (n.z > 0 ? 0.2 : 0.04)) continue; // the ears
    const top = Math.max(0, n.y), p = new THREE.Vector3(n.x * HEAD.x, n.y * HEAD.y, n.z * HEAD.z).addScaledVector(n, 0.05 + top * 0.08);
    const along = flow.clone().addScaledVector(n, -flow.dot(n)).normalize().addScaledVector(n, 0.35 + top * 0.3);
    add(p, along, 0.2 + top * 0.09 + ((i * 7) % 5) * 0.012, 0.145 + top * 0.04);
  }
  // Along the hairline, left to right.
  for (const [x, y, z, dx, dy, long, fat] of [
    [-0.66, 0.4, 0.3, -0.5, -1, 0.17, 0.12], [-0.55, 0.62, 0.4, -0.8, -0.6, 0.18, 0.13], [-0.36, 0.76, 0.52, -1, -0.4, 0.21, 0.14], [-0.1, 0.8, 0.6, -0.8, -0.5, 0.2, 0.14],
    [-0.5, 0.78, 0.36, -1, -0.1, 0.22, 0.16], [-0.2, 0.92, 0.46, -0.9, -0.2, 0.24, 0.17], [0.16, 0.92, 0.5, 0.6, -0.5, 0.25, 0.17], [0.46, 0.8, 0.38, 0.8, -0.4, 0.23, 0.16],
    [0.12, 0.72, 0.7, 0.1, -1, 0.2, 0.145], [0.38, 0.68, 0.6, 0.25, -1, 0.25, 0.155], [0.58, 0.62, 0.42, 0.5, -1, 0.21, 0.14], [0.69, 0.4, 0.3, 0.3, -1, 0.18, 0.12],
    [0.71, 0.6, 0.24, 0.4, -1, 0.2, 0.15], [-0.71, 0.6, 0.22, -0.4, -1, 0.2, 0.15], [0.7, 0.72, 0.1, 0.6, -0.6, 0.2, 0.16], [-0.7, 0.72, 0.08, -0.6, -0.6, 0.2, 0.16],
    // and the fringe, hanging over the forehead
    [-0.54, 0.54, 0.56, -0.5, -1, 0.19, 0.14], [-0.36, 0.62, 0.66, -0.45, -1, 0.21, 0.155], [-0.13, 0.64, 0.74, -0.2, -1, 0.22, 0.155], [0.12, 0.61, 0.76, 0.15, -1, 0.25, 0.16], [0.37, 0.6, 0.68, 0.3, -1, 0.24, 0.155], [0.57, 0.52, 0.53, 0.35, -1, 0.2, 0.14],
  ]) add(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, dy, 0.32), long, fat);
  return out;
})();
/** What sticks out from under a helmet: the back, the temples and one that always gets away. */
const UNDER_HAT = (() => {
  const at = (x: number, y: number, z: number, lean: number, long: number, fat: number) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, lean)), new THREE.Vector3(fat, long, fat * 0.8));
  return [...CURLS.filter((m) => m.elements[13] < 0.3), ...SIDES.flatMap((s) => [at(s * 0.74, 0.2, 0.12, s * 0.2, 0.24, 0.12), at(s * 0.7, 0.24, 0.34, s * 0.05, 0.2, 0.1), at(s * 0.72, 0.18, -0.16, s * 0.35, 0.26, 0.15)]), at(0.2, 0.3, 0.8, -0.5, 0.17, 0.09), at(0.05, 0.33, 0.83, 0.3, 0.13, 0.08)];
})();
const bake = (list: THREE.Matrix4[]) => mergeGeometries(list.map((m) => new THREE.SphereGeometry(1, 12, 9).applyMatrix4(m)))!;
let curls: THREE.BufferGeometry | undefined, underHat: THREE.BufferGeometry | undefined;

const WHITE = paint("#fbfaf6", 0.25), IRIS = paint("#3b2a1e", 0.3), BLACK = paint("#0b0b0d", 0.25), TEETH = paint("#f3f1ea", 0.35), MOUTH = paint("#2a1512", 0.7);

export function Face({ hero, r, mood, grown, hat, skin, hair, laughing }: { hero: Hero; r: number; mood: MoodName; grown: boolean; hat?: boolean; skin: THREE.Material; hair: THREE.Material; laughing: React.RefObject<boolean> }) {
  const g = (made ??= make());
  const eyes = useRef<(THREE.Group | null)[]>([]), balls = useRef<(THREE.Group | null)[]>([]), brows = useRef<(THREE.Mesh | null)[]>([]), lids = useRef<(THREE.Mesh | null)[]>([]), zs = useRef<(THREE.Sprite | null)[]>([]);
  const shut = useRef<(THREE.Mesh | null)[]>([]), smiles = useRef<(THREE.Mesh | null)[]>([]), rest = useRef<THREE.Group>(null!), grin = useRef<THREE.Group>(null!), smirk = useRef<THREE.Mesh>(null!), line = useRef<THREE.Mesh>(null!);
  const now = useRef({ x: 0, y: 0, up: 0, tilt: 0 });
  const beard = hero.beard && grown;
  const face = useMemo(() => new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.6, vertexColors: true }), [hero.skin]);
  const lips = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(hero.skin).multiply(new THREE.Color("#dfb3a6")), roughness: 0.45 }), [hero.skin]);
  const zMap = useMemo(() => canvasTexture(64, 64, (c) => { c.fillStyle = "#3f7be0"; c.font = `58px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Z", 32, 35); }), []);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, m: Mood = laughing.current ? MOODS.laugh : MOODS[mood], k = 1 - Math.exp(-9 * Math.min(dt, 0.1)), n = now.current;
    const open = m.eyes === "open" && !blinking(t, r * 10), [lx, ly] = m.look ?? [Math.sin(t * 0.43) * 0.35, 0], [up, tilt] = m.brow ?? [0, 0];
    n.x += (lx - n.x) * k; n.y += (ly - n.y) * k; n.up += (up - n.up) * k; n.tilt += (tilt - n.tilt) * k;
    SIDES.forEach((s, i) => {
      eyes.current[i]!.visible = open;
      lids.current[i]!.rotation.x = 0.42 - Math.max(0, n.y) * 0.45;
      shut.current[i]!.visible = m.eyes === "shut" || (m.eyes === "open" && !open);
      smiles.current[i]!.visible = m.eyes === "smile";
      balls.current[i]!.position.set(n.x * 0.085, n.y * 0.07, 0.085 - Math.hypot(n.x, n.y) * 0.015);
      if (brows.current[i]) brows.current[i]!.position.y = BROW.y + n.up;
      if (brows.current[i]) brows.current[i]!.rotation.z = -n.tilt;
    });
    grin.current.visible = m.mouth === "grin"; rest.current.visible = m.mouth !== "grin"; smirk.current.visible = m.mouth === "smirk"; line.current.visible = m.mouth === "rest";
    zs.current.forEach((z, i) => { if (!z) return; const part = (t * 0.35 + i / 3) % 1; z.visible = !!m.zzz; z.position.set(1 + part * 0.8, 0.5 + part * 1.3, 0.5); z.scale.setScalar(0.24 + part * 0.34); z.material.opacity = Math.min(1, part * 5, (1 - part) * 3); });
  });

  return (
    <group scale={r}>
      <mesh geometry={beard ? g.stubbly : g.bare} material={face} castShadow />
      {SIDES.map((s, i) => (
        <group key={s}>
          <group position={[s * 0.75, -0.2, -0.02]} rotation={[0, s * 0.5, -s * 0.12]}>
            <mesh material={skin} scale={[0.1, 0.24, 0.17]}><sphereGeometry args={[1, 16, 14]} /></mesh>
            <mesh material={lips} position={[s * 0.035, 0.01, 0.06]} scale={[0.06, 0.14, 0.1]}><sphereGeometry args={[1, 12, 10]} /></mesh>
          </group>
          {/* the eye and everything that moves with it */}
          <group ref={(e) => { eyes.current[i] = e; }}>
            <group position={[s * EYE.x, EYE.y, surface(EYE.x, EYE.y) - 0.045]} rotation-y={s * 0.32}>
              <mesh material={WHITE} scale={[0.19, 0.17, 0.1]}><sphereGeometry args={[1, 24, 18]} /></mesh>
              <group ref={(e) => { balls.current[i] = e; }}>
                <mesh material={IRIS} scale={[0.128, 0.135, 0.03]}><sphereGeometry args={[1, 20, 14]} /></mesh>
                <mesh material={BLACK} position-z={0.016} scale={[0.085, 0.09, 0.024]}><sphereGeometry args={[1, 16, 12]} /></mesh>
                <mesh position={[0.035, 0.045, 0.034]}><sphereGeometry args={[0.024, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
              </group>
              <mesh ref={(e) => { lids.current[i] = e; }} material={skin} scale={[0.2, 0.185, 0.122]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.36]} /></mesh>
            </group>
            <mesh geometry={g.lid} material={ink} scale-x={s} />
          </group>
          <mesh ref={(e) => { shut.current[i] = e; }} geometry={g.shut} scale-x={s} material={ink} />
          <mesh ref={(e) => { smiles.current[i] = e; }} geometry={g.smile} scale-x={s} material={ink} />
          {hero.hair !== "none" && <group scale-x={s}><mesh ref={(e) => { brows.current[i] = e; }} position={[BROW.x, BROW.y, surface(BROW.x, BROW.y)]} geometry={g.brow} material={hair} /></group>}
          {beard && <mesh geometry={g.tache} scale-x={s} material={hair} />}
          <mesh material={skin} position={[s * 0.085, -0.3, 0.86]} scale={[0.07, 0.06, 0.07]}><sphereGeometry args={[1, 14, 10]} /></mesh>
          {hero.glasses && <mesh material={BLACK} position={[s * EYE.x, EYE.y, 0.9]}><torusGeometry args={[0.24, 0.035, 8, 30]} /></mesh>}
        </group>
      ))}
      {hero.glasses && <mesh material={BLACK} position={[0, EYE.y + 0.04, 0.93]}><boxGeometry args={[0.22, 0.05, 0.05]} /></mesh>}
      <mesh material={skin} position={[0, -0.1, 0.815]} rotation-x={0.2} scale={[0.085, 0.2, 0.07]}><sphereGeometry args={[1, 16, 12]} /></mesh>
      <mesh material={skin} position={[0, -0.27, 0.9]} scale={[0.115, 0.1, 0.12]}><sphereGeometry args={[1, 20, 14]} /></mesh>
      <group ref={rest}>
        <mesh geometry={g.lipTop} material={lips} /><mesh geometry={g.lipLow} material={lips} />
        <mesh ref={line} geometry={g.line} material={MOUTH} /><mesh ref={smirk} geometry={g.smirkLine} material={MOUTH} />
      </group>
      <group ref={grin}><mesh geometry={g.grinLips} material={lips} /><mesh geometry={g.grinDark} material={MOUTH} /><mesh geometry={g.teeth} material={TEETH} /></group>
      {beard && (
        <>
          <mesh geometry={g.tuft} material={hair} />
          <mesh material={hair} position={[0, -0.95, 0.38]} scale={[0.22, 0.14, 0.27]} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
        </>
      )}
      {mood === "sleep" && [0, 1, 2].map((i) => <sprite key={i} ref={(e) => { zs.current[i] = e; }}><spriteMaterial map={zMap} transparent depthWrite={false} toneMapped={false} /></sprite>)}

      {hat ? (
        <>
          {hero.hair !== "none" && <mesh geometry={(underHat ??= bake(UNDER_HAT))} material={hair} castShadow />}
          <mesh material={paint("#f9c80e")} position-y={0.4} scale={[0.92, 0.86, 1]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh material={paint("#f9c80e")} position={[0, 0.42, 0.1]} scale={[0.98, 1, 1.16]}><cylinderGeometry args={[1, 1, 0.08, 32]} /></mesh>
          <mesh material={paint("#e0ae00")} position-y={0.5} scale={[0.16, 0.8, 1]}><sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        </>
      ) : <Hair style={hero.hair} material={hair} />}
    </group>
  );
}

const ink = new THREE.MeshStandardMaterial({ color: "#0b0b0d", roughness: 0.5 });

function Hair({ style, material }: { style: Hero["hair"]; material: THREE.Material }) {
  if (style === "none") return null;
  const cap = <mesh material={material} rotation-x={-0.36} scale={[HEAD.x * 1.15, HEAD.y * 1.13, HEAD.z * 1.17]} castShadow><sphereGeometry args={[1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.45]} /></mesh>;
  if (style === "curly") return (
    <>
      {cap}
      <mesh geometry={(curls ??= bake(CURLS))} material={material} castShadow />
      {SIDES.map((s) => <mesh key={s} material={material} position={[s * 0.755, 0.1, 0.15]} rotation-z={s * 0.02} scale={[0.05, 0.3, 0.1]}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
    </>
  );
  return (
    <>
      <mesh material={material} rotation-x={-0.42} scale={[HEAD.x * 1.14, HEAD.y * 1.1, HEAD.z * 1.14]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46]} /></mesh>
      {style === "bun" && <mesh material={material} position={[0, 1.2, -0.3]} castShadow><sphereGeometry args={[0.38, 20, 16]} /></mesh>}
      {style === "long" && (
        <>
          <mesh material={material} position={[0, -0.4, -0.42]} scale={[0.9, 1.3, 0.55]} castShadow><sphereGeometry args={[1, 24, 18]} /></mesh>
          {SIDES.map((s) => <mesh key={s} material={material} position={[s * 0.76, -0.35, 0.02]} rotation-z={s * 0.06} castShadow><capsuleGeometry args={[0.18, 1.1, 6, 12]} /></mesh>)}
        </>
      )}
    </>
  );
}
