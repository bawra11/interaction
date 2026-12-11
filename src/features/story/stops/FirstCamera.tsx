"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { angleAt, blurAt, focusAt } from "../lens";
import { live, onAct, say, useStage } from "../live";
import { canvasTexture, displayFont, pageFont, paint } from "../materials";
import { useRemix, DEFAULTS } from "@/features/remix";
import { Editable } from "../edit/Editable";
import { CAMERA_BODIES, CAT_SEATS } from "./cameras";
import { Flat } from "./Flat";
import { LightPainting } from "./LightPainting";

type V = [number, number, number];
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const spot = new THREE.Vector3();
const SNAPS = ["Technically perfect. That's the criticism.", "Lovely composition. Your thumb is a natural.", "We can fix it in post. It's where we put everything we should have discussed."];

/** An old Kolkata house front: louvred shutters, a balcony, and a hundred years of rain. */
function facade(seed: number, w: number, h: number) {
  return canvasTexture(w * 64, h * 64, (c) => {
    const W = w * 64, H = h * 64, grey = ["#8d8a84", "#a8a49b", "#767370", "#b4aea2"][seed % 4];
    c.fillStyle = grey;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(20,18,16,${0.03 + (i % 5) * 0.015})`; c.fillRect(((i * 97 + seed * 31) % W), (i * 61) % (H * 0.5), 6 + (i % 4) * 5, H); }
    for (let floor = 0; floor < Math.floor(h / 2.4); floor++)
      for (let i = 0; i < Math.floor(w / 1.7); i++) {
        const x = 34 + i * 104, y = 34 + floor * 150;
        c.fillStyle = "#3b3936"; c.fillRect(x - 6, y - 6, 72, 112);
        c.fillStyle = (i + floor + seed) % 3 ? "#5d5a55" : "#161514"; c.fillRect(x, y, 28, 100); c.fillRect(x + 32, y, 28, 100);
        c.strokeStyle = "#25231f"; c.lineWidth = 2;
        for (let k = 1; k < 11; k++) { c.beginPath(); c.moveTo(x, y + k * 9); c.lineTo(x + 60, y + k * 9); c.stroke(); }
        c.fillStyle = "#d8d3c8"; c.fillRect(x - 10, y - 16, 80, 8);
      }
    c.fillStyle = "#2a2826"; c.fillRect(0, H - 130, W, 130);
    for (let i = 0; i < W / 150; i++) { c.fillStyle = "#504c47"; c.fillRect(16 + i * 150, H - 116, 118, 116); c.fillStyle = "#6d6861"; for (let k = 0; k < 12; k++) c.fillRect(16 + i * 150, H - 116 + k * 10, 118, 4); }
  });
}

/** The first camera: far too much zoom, and all of it used. Scroll to zoom, then pull focus. */
export function FirstCamera() {
  const { camera } = useThree();
  const kind = useRemix((r) => r.camera), Body = CAMERA_BODIES[kind.model];
  const model = useRef<THREE.Group>(null!);
  const flash = useRef<THREE.MeshBasicMaterial>(null);
  const face = useMemo(() => new THREE.Object3D(), []);
  const shots = useRef({ at: -9, now: 0, count: 0 });
  const houses = useMemo(() => [[-9.5, 5, 9], [-4.4, 4.6, 7.4], [0.6, 5, 10], [5.8, 5.2, 8], [10.8, 4.4, 9.4]].map(([x, w, h], i) => ({ x, w, h, m: new THREE.MeshStandardMaterial({ map: facade(i, w, h), roughness: 1 }) })), []);
  const wires = useMemo(() => [-6.6, -5.6, -4.8].map((z, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-15, -5, 5, 15].map((x, k) => new THREE.Vector3(x, 7.2 - (k % 2 ? 0 : 0.2) - i * 0.22 - Math.abs(Math.sin(k * 1.6)) * 0.5, z))), 40, 0.025, 5)), []);

  useEffect(() => onAct(3, () => { const s = shots.current; s.at = s.now; say(3, SNAPS[s.count++ % SNAPS.length]); }), []);

  useLayoutEffect(() => model.current.traverse((o) => { if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial && !o.material.transparent) o.castShadow = true; }), [kind.model]);
  useEffect(() => { live.keep.set(kind.colour === DEFAULTS.camera.colour ? "#000000" : kind.colour); }, [kind.colour]);

  useStage(3, (local, _, t) => {
    const s = shots.current, fired = clamp01(1 - (t - s.at) / 0.55) ** 2;
    s.now = t;
    flash.current?.color.setScalar(0.6 + fired * 0.4);
    // The viewfinder follows the face, like any camera that has met a person before.
    const away = -face.getWorldPosition(spot).applyMatrix4(camera.matrixWorldInverse).z;
    spot.applyMatrix4(camera.projectionMatrix);
    live.face.x = (spot.x + 1) / 2; live.face.y = (1 - spot.y) / 2;
    if (local > 0.9) return;
    live.fx.fov = angleAt(local);
    // Hunt with everything soft, then pull focus on to the person and leave the street behind.
    live.fx.focus = 6 + (away - 7.6) * focusAt(local);
    live.fx.blur = (13 - 6 * focusAt(local)) * blurAt(local) * (1 - smooth(clamp01((local - 0.78) / 0.1))) * (1 - smooth(clamp01(live.stretch / 0.12))) * live.dpr;
    live.fx.flash = fired;
  });

  const body = paint("#26262a", 0.45);
  return (
    <group>
      <LightPainting stop={3} at={[0.6, 4.6, 3]} turn={-0.485} />
      <Cat stop={3} at={[1.5, 5.5, -6.2]} turn={-0.3} posto={CAT_SEATS[kind.model]} />
      {houses.map((h) => <mesh key={h.x} material={h.m} position={[h.x, h.h / 2, -9.6]} receiveShadow><boxGeometry args={[h.w, h.h, 3]} /></mesh>)}
      {wires.map((g, i) => <mesh key={i} geometry={g} material={body} />)}
      {[-1.1, 1.1].map((z) => <Flat key={z} stop={3} position={[0, 0.02, z * 0.8]}><planeGeometry args={[34, 0.12]} /><meshBasicMaterial color="#5b5b5b" /></Flat>)}

      <group ref={model} position={[1.2, 3.4, -6]} rotation={[0.06, -0.28, 0]}><Editable spot="camera" dot={[1.6, 3.1, 1]}><Body flash={flash} colour={kind.colour} /></Editable></group>

      <Hero at={[6, 0, -3.4]} turn={-0.7} stop={4} pose="hips" scale={1.25} />
      <primitive object={face} position={[6, 3.4, -3.4]} />

      <Film at={[9.6, 0, 0.6]} turn={-0.5} /><Film at={[11.3, 0, -1]} turn={0.5} colour="#e9e6dd" /><Film at={[10.2, 0.42, 2.1]} turn={0.7} lying />
      {[[8.3, 0.06, 2.3, 0.3], [8.8, 0.06, 3.3, -0.5], [8.7, 0.18, 2.55, 1]].map(([x, y, z, turn]) => <Card key={turn} at={[x, y, z]} turn={turn} />)}
    </group>
  );
}

/** A roll of film, with its tongue out: 36 chances, and no way to check. */
function Film({ at, turn, colour = "#d7263d", lying }: { at: V; turn: number; colour?: string; lying?: boolean }) {
  const label = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTexture(512, 200, (c) => {
    c.fillStyle = colour; c.fillRect(0, 0, 512, 200);
    c.fillStyle = "#16161a"; c.fillRect(0, 130, 512, 70);
    for (const x of [20, 276]) { c.fillStyle = colour === "#d7263d" ? "#ffffff" : "#d7263d"; c.font = `96px ${displayFont()}`; c.fillText("400", x, 110, 210); c.fillStyle = "#ffffff"; c.font = `700 34px ${pageFont()}`; c.fillText("36 EXP, 1 GOOD", x, 178, 220); }
  }) }), [colour]);
  const tongue = useMemo(() => {
    const strip = canvasTexture(512, 160, (c) => { c.fillStyle = "#3a2a22"; c.fillRect(0, 0, 512, 160); c.clearRect(400, 0, 112, 80); for (let x = 12; x < 512; x += 32) { c.clearRect(x, 10, 16, 18); c.clearRect(x, 132, 16, 18); } });
    const g = new THREE.PlaneGeometry(2.6, 1.1, 24, 1).translate(1.3, 0, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 1.5) * 0.22 * x); } // film never lies flat again
    g.computeVertexNormals();
    return { g, m: new THREE.MeshStandardMaterial({ map: strip, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.4 }) };
  }, []);
  const black = paint("#26262a", 0.45);
  return (
    <group position={at} rotation={[lying ? Math.PI / 2 : 0, turn, 0]} scale={0.75}>
      <group position-y={lying ? 0 : 0.95}>
        <mesh material={label} castShadow><cylinderGeometry args={[0.62, 0.62, 1.3, 28, 1, true]} /></mesh>
        {[-0.7, 0.7].map((y) => <mesh key={y} material={black} position-y={y} castShadow><cylinderGeometry args={[0.66, 0.66, 0.12, 28]} /></mesh>)}
        <mesh material={black} position-y={0.9} castShadow><cylinderGeometry args={[0.2, 0.2, 0.34, 12]} /></mesh>
        <mesh material={label} position={[0.62, 0, 0.3]} castShadow><boxGeometry args={[0.5, 1.3, 0.2]} /></mesh>
        <mesh geometry={tongue.g} material={tongue.m} position={[0.8, 0, 0.3]} castShadow />
      </group>
    </group>
  );
}

/** What replaced it: a thousand chances, none of them looked at. */
function Card({ at, turn }: { at: V; turn: number }) {
  const { body, label, gold } = useMemo(() => {
    const s = new THREE.Shape([[-0.5, -0.66], [0.5, -0.66], [0.5, 0.42], [0.26, 0.66], [-0.5, 0.66]].map(([x, y]) => new THREE.Vector2(x, y)));
    return {
      body: new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }).translate(0, 0, -0.05),
      label: canvasTexture(256, 220, (c) => { c.fillStyle = "#d7263d"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#f4f1e8"; c.fillRect(0, 64, 256, 156); c.fillStyle = "#16161a"; c.font = `84px ${displayFont()}`; c.fillText("64", 16, 150); c.font = `700 40px ${pageFont()}`; c.fillText("GB", 170, 148); c.font = `700 30px ${pageFont()}`; c.fillText("3 good photos", 16, 200, 230); c.fillStyle = "#ffffff"; c.fillText("SD", 16, 44); }),
      gold: new THREE.MeshStandardMaterial({ color: "#d9b25a", roughness: 0.3, metalness: 0.4 }),
    };
  }, []);
  return (
    <group position={at} rotation={[-Math.PI / 2, 0, turn]}>
      <mesh geometry={body} material={paint("#2b3a67", 0.5)} castShadow />
      <mesh position={[0, -0.14, 0.056]}><planeGeometry args={[0.86, 0.74]} /><meshBasicMaterial map={label} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} material={gold} position={[-0.38 + i * 0.15, 0.48, 0.055]}><boxGeometry args={[0.09, 0.2, 0.02]} /></mesh>)}
    </group>
  );
}
