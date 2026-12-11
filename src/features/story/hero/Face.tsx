"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Hero } from "@/features/remix";
import { canvasTexture, displayFont, paint } from "../materials";
import { Hair } from "./hair";
import { blinking, MOODS, type Mood, type MoodName } from "./moods";
import { HEADS, ribbon, skull, surface, type Head } from "./shape";
import type { Look } from "./wardrobe";

const taper = (w: number, from = 0.15) => (t: number) => w * Math.min(1, (from + Math.sin(Math.PI * t)) / (1 + from));
const SIDES = [1, -1] as const;
const EYE = { x: 0.34, y: -0.07 }, BROW = { x: 0.35, y: 0.25 };

/** A star painted round the left eye, following the face. */
function star(head: Head) {
  const ROUND = 100, OUT = 5, at: number[] = [], faces: number[] = [];
  for (let i = 0; i <= ROUND; i++) {
    const a = (i / ROUND) * Math.PI * 2, point = Math.abs((((i / ROUND) * 5 + 0.25) % 1) - 0.5) * 2, far = 0.26 + 0.2 * point ** 1.4;
    for (let k = 0; k <= OUT; k++) {
      const r = 0.185 + ((far - 0.185) * k) / OUT, x = EYE.x + Math.sin(a) * r, y = EYE.y + Math.cos(a) * r;
      at.push(x, y, surface(x, y, head) + 0.014);
      if (i && k) { const n = i * (OUT + 1) + k; faces.push(n - OUT - 2, n, n - 1, n - OUT - 2, n - OUT - 1, n); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}

/** Every shape on the face, drawn once. Those with a side are drawn for the right and mirrored. */
const make = (head: Head) => {
  const strip = (path: [number, number][], width: (t: number) => number, lift?: number, puff?: number) => ribbon(path, width, lift, puff, head);
  return {
  brow: strip([[0.15, 0.225], [0.27, 0.27], [0.4, 0.27], [0.55, 0.18]], (t) => 0.066 * (1 - 0.72 * t ** 2), 0.02, 0.03).translate(-BROW.x, -BROW.y, -surface(BROW.x, BROW.y, head)),
  lid: strip([[0.145, -0.1], [0.21, 0.04], [0.34, 0.095], [0.47, 0.04], [0.55, -0.075]], taper(0.024), 0.072),
  shut: strip([[0.17, -0.09], [0.26, -0.135], [0.36, -0.145], [0.46, -0.13], [0.54, -0.085]], taper(0.02), 0.016),
  smile: strip([[0.17, -0.13], [0.24, -0.06], [0.34, -0.03], [0.45, -0.06], [0.54, -0.12]], taper(0.022), 0.016),
  tache: strip([[0.015, -0.43], [0.12, -0.42], [0.22, -0.45], [0.31, -0.515]], (t) => 0.046 * (1 - 0.62 * t), 0.02, 0.03),
  // an emperor's: past the corners of the mouth, over the cheeks and up
  imperial: strip([[0.01, -0.43], [0.14, -0.405], [0.3, -0.45], [0.43, -0.46], [0.53, -0.4], [0.57, -0.31], [0.53, -0.25]], (t) => 0.095 * (1 - 0.82 * t), 0.03, 0.06),
  // a painter's: thin, with a flick at the end
  dyke: strip([[0.015, -0.425], [0.14, -0.41], [0.28, -0.45], [0.38, -0.475], [0.45, -0.43]], (t) => 0.056 * (1 - 0.72 * t), 0.025, 0.04),
  // a policeman's
  heavy: strip([[-0.01, -0.415], [0.12, -0.405], [0.24, -0.445], [0.34, -0.52], [0.38, -0.6]], (t) => 0.1 * (1 - 0.5 * t), 0.03, 0.065),
  soul: strip([[0, -0.69], [0, -0.75], [0, -0.81]], taper(0.05, 0.4), 0.02, 0.02),
  tuft: strip([[0, -0.7], [0, -0.78], [0, -0.86], [0, -0.94], [0, -1]], (t) => 0.075 + 0.17 * t ** 1.8, 0.015, 0.03),
  lipTop: strip([[-0.25, -0.56], [-0.11, -0.525], [0, -0.532], [0.11, -0.525], [0.25, -0.56]], taper(0.036), 0.014, 0.03),
  lipLow: strip([[-0.21, -0.58], [-0.1, -0.618], [0, -0.628], [0.1, -0.618], [0.21, -0.58]], taper(0.048), 0.012, 0.035),
  // kohl along the lower lid, the flick at the end of it, and a night without sleep
  kohl: strip([[0.15, -0.12], [0.23, -0.205], [0.34, -0.235], [0.46, -0.2], [0.55, -0.09]], taper(0.021), 0.062),
  wing: strip([[0.5, -0.07], [0.58, -0.02], [0.66, 0.05]], (t) => 0.034 * (1 - t), 0.05),
  bag: strip([[0.19, -0.27], [0.27, -0.325], [0.36, -0.335], [0.47, -0.28]], taper(0.034), 0.014, 0.012),
  bindi: strip([[0, 0.29], [0, 0.23]], taper(0.034, 0.5), 0.014, 0.01),
  star: star(head),
  line: strip([[-0.24, -0.568], [0, -0.57], [0.24, -0.568]], taper(0.013), 0.048),
  smirkLine: strip([[-0.23, -0.575], [0, -0.58], [0.16, -0.56], [0.3, -0.5]], taper(0.015), 0.048),
  grinLips: strip([[-0.33, -0.48], [-0.2, -0.565], [0, -0.605], [0.2, -0.565], [0.33, -0.48]], taper(0.12, 0.1), 0.012, 0.02),
  grinDark: strip([[-0.3, -0.485], [-0.18, -0.56], [0, -0.597], [0.18, -0.56], [0.3, -0.485]], taper(0.082, 0.05), 0.042),
  teeth: strip([[-0.26, -0.485], [-0.16, -0.54], [0, -0.572], [0.16, -0.54], [0.26, -0.485]], taper(0.05, 0.05), 0.05),
  };
};
const made: Partial<Record<keyof typeof HEADS, ReturnType<typeof make>>> = {};
const skulls = new Map<string, THREE.BufferGeometry>();
function bare({ head, stubble, scalp }: Look) {
  const key = `${head} ${stubble} ${scalp}`;
  return skulls.get(key) ?? skulls.set(key, skull(stubble, scalp, HEADS[head])).get(key)!;
}

const WHITE = paint("#fbfaf6", 0.25), IRIS = paint("#3b2a1e", 0.3), BLACK = paint("#0b0b0d", 0.25), TEETH = paint("#f3f1ea", 0.35), MOUTH = paint("#2a1512", 0.7);

export function Face({ hero, look, r, mood, hat, skin, hair, laughing }: { hero: Hero; look: Look; r: number; mood: MoodName; hat?: boolean; skin: THREE.Material; hair: THREE.Material; laughing: React.RefObject<boolean> }) {
  const head = HEADS[look.head], g = (made[look.head] ??= make(head)), moustache = { none: null, goatee: g.tache, imperial: g.imperial, vandyke: g.dyke, heavy: g.heavy }[look.face];
  const eyes = useRef<(THREE.Group | null)[]>([]), balls = useRef<(THREE.Group | null)[]>([]), brows = useRef<(THREE.Mesh | null)[]>([]), lids = useRef<(THREE.Mesh | null)[]>([]), zs = useRef<(THREE.Sprite | null)[]>([]);
  const shut = useRef<(THREE.Mesh | null)[]>([]), smiles = useRef<(THREE.Mesh | null)[]>([]), rest = useRef<THREE.Group>(null!), grin = useRef<THREE.Group>(null!), smirk = useRef<THREE.Mesh>(null!), line = useRef<THREE.Mesh>(null!);
  const now = useRef({ x: 0, y: 0, up: 0, tilt: 0 });
  const face = useMemo(() => new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.6, vertexColors: true }), [hero.skin]);
  const lips = useMemo(() => new THREE.MeshStandardMaterial({ color: look.lips ?? new THREE.Color(hero.skin).multiply(new THREE.Color("#dfb3a6")), roughness: look.lips ? 0.25 : 0.45 }), [hero.skin, look.lips]);
  const earTone = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(hero.skin).multiply(new THREE.Color("#dfb3a6")), roughness: 0.45 }), [hero.skin]), bags = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(hero.skin).multiply(new THREE.Color("#8f6f86")), roughness: 0.7 }), [hero.skin]);
  const kohl = look.eyes === "kajal" || look.eyes === "winged";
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
      <mesh geometry={bare(look)} material={face} castShadow />
      {SIDES.map((s, i) => (
        <group key={s}>
          <group position={[s * (head.x - 0.05), -0.2, -0.02]} rotation={[0, s * 0.5, -s * 0.12]}>
            <mesh material={skin} scale={[0.1, 0.24, 0.17]}><sphereGeometry args={[1, 16, 14]} /></mesh>
            <mesh material={earTone} position={[s * 0.035, 0.01, 0.06]} scale={[0.06, 0.14, 0.1]}><sphereGeometry args={[1, 12, 10]} /></mesh>
          </group>
          {/* the eye and everything that moves with it */}
          <group ref={(e) => { eyes.current[i] = e; }}>
            <group position={[s * EYE.x, EYE.y, surface(EYE.x, EYE.y, head) - 0.045]} rotation-y={s * 0.32}>
              <mesh material={WHITE} scale={[0.19, 0.17, 0.1]}><sphereGeometry args={[1, 24, 18]} /></mesh>
              <group ref={(e) => { balls.current[i] = e; }}>
                <mesh material={IRIS} scale={[0.128, 0.135, 0.03]}><sphereGeometry args={[1, 20, 14]} /></mesh>
                <mesh material={BLACK} position-z={0.016} scale={[0.085, 0.09, 0.024]}><sphereGeometry args={[1, 16, 12]} /></mesh>
                <mesh position={[0.035, 0.045, 0.034]}><sphereGeometry args={[0.024, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
              </group>
              <mesh ref={(e) => { lids.current[i] = e; }} material={skin} scale={[0.2, 0.185, 0.122]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.36]} /></mesh>
            </group>
            <mesh geometry={g.lid} material={ink} scale-x={s} />
            {kohl && <mesh geometry={g.kohl} material={ink} scale-x={s} />}
          </group>
          {look.eyes === "winged" && <mesh geometry={g.wing} material={ink} scale-x={s} />}
          {look.tired && <mesh geometry={g.bag} material={bags} scale-x={s} />}
          {look.ears && <Earring kind={look.ears} at={[s * (head.x + 0.02), -0.42, 0.04]} />}
          <mesh ref={(e) => { shut.current[i] = e; }} geometry={g.shut} scale-x={s} material={ink} />
          <mesh ref={(e) => { smiles.current[i] = e; }} geometry={g.smile} scale-x={s} material={ink} />
          {hero.hair !== "none" && <group scale-x={s}><mesh ref={(e) => { brows.current[i] = e; }} position={[BROW.x, BROW.y, surface(BROW.x, BROW.y, head)]} geometry={g.brow} material={hair} /></group>}
          {moustache && <mesh geometry={moustache} scale-x={s} material={hair} castShadow />}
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
      {look.eyes === "star" && <mesh geometry={g.star} material={PAINTED} />}
      {look.bindi && <mesh geometry={g.bindi} material={BINDI} />}
      {look.nosePin && <mesh material={GOLD} position={[0.15, -0.28, 0.93]}><sphereGeometry args={[0.032, 12, 10]} /></mesh>}
      {look.face === "goatee" && (
        <>
          <mesh geometry={g.tuft} material={hair} />
          <mesh material={hair} position={[0, -0.95, 0.38]} scale={[0.22, 0.14, 0.27]} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
        </>
      )}
      {look.face === "vandyke" && (
        <>
          <mesh geometry={g.soul} material={hair} /><mesh geometry={g.tuft} material={hair} />
          <mesh material={hair} position={[0, -1.06, 0.46]} rotation-x={Math.PI - 0.25} scale={[1, 1, 0.9]} castShadow><coneGeometry args={[0.19, 0.5, 16]} /></mesh>
        </>
      )}
      {mood === "sleep" && [0, 1, 2].map((i) => <sprite key={i} ref={(e) => { zs.current[i] = e; }}><spriteMaterial map={zMap} transparent depthWrite={false} toneMapped={false} /></sprite>)}

      <group scale={[head.x / HEADS.egg.x, head.y / HEADS.egg.y, head.z / HEADS.egg.z]}><Hair style={look.hair} material={hair} hat={hat} /></group>
      {hat && (
        <>
          <mesh material={paint("#f9c80e")} position-y={0.4} scale={[0.92, 0.86, 1]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh material={paint("#f9c80e")} position={[0, 0.42, 0.1]} scale={[0.98, 1, 1.16]}><cylinderGeometry args={[1, 1, 0.08, 32]} /></mesh>
          <mesh material={paint("#e0ae00")} position-y={0.5} scale={[0.16, 0.8, 1]}><sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        </>
      )}
    </group>
  );
}

const GOLD = new THREE.MeshStandardMaterial({ color: "#e2b040", roughness: 0.25, metalness: 0.35 }), BINDI = paint("#c1121f", 0.6);
const PAINTED = new THREE.MeshStandardMaterial({ color: "#ff3d86", roughness: 0.6, side: THREE.DoubleSide });

/** Hangs from the lobe. A jhumka is a small bell. */
function Earring({ kind, at }: { kind: NonNullable<Look["ears"]>; at: [number, number, number] }) {
  if (kind === "studs") return <mesh material={GOLD} position={at}><sphereGeometry args={[0.055, 14, 12]} /></mesh>;
  if (kind === "hoops") return <mesh material={GOLD} position={[at[0], at[1] - 0.19, at[2]]} rotation-y={0.35} castShadow><torusGeometry args={[0.19, 0.026, 10, 36]} /></mesh>;
  return (
    <group position={at}>
      <mesh material={GOLD}><sphereGeometry args={[0.06, 14, 12]} /></mesh>
      <mesh material={GOLD} position-y={-0.22} castShadow><sphereGeometry args={[0.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={GOLD} position-y={-0.1}><cylinderGeometry args={[0.02, 0.03, 0.12, 8]} /></mesh>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} material={GOLD} position={[Math.cos(i * 0.9) * 0.115, -0.25, Math.sin(i * 0.9) * 0.115]}><sphereGeometry args={[0.03, 8, 8]} /></mesh>)}
    </group>
  );
}

const ink = new THREE.MeshStandardMaterial({ color: "#0b0b0d", roughness: 0.5 });
