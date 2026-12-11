"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { onAct, onRewind, say, useStage } from "../live";
import { canvasTexture, displayFont, paint, pageFont } from "../materials";
import { HEIGHT, JOINTS, momentAt, PANELS, safety, sag, shareOut, SPAN, truss, worst } from "./truss";

const MAX = 24;
const LINES: Record<number, string> = {
  1: "One bus. The bridge hasn't been told.",
  4: "Four buses. The bridge is checking its phone.",
  8: "Eight. In software this would be a successful launch.",
  12: "Twelve. This is contingency, when nobody cuts it from the quote.",
  18: "Eighteen. At this point you're the one being tested.",
  24: "You've run out of buses. The factor of safety sends its regards.",
};

const note = (text: string, w = 900, h = 96) => canvasTexture(w, h, (c) => {
  c.fillStyle = "#ffffff";
  c.font = `700 ${h * 0.5}px ${pageFont()}`;
  c.textBaseline = "middle";
  c.fillText(text, 8, h / 2);
});
/** Where bus number n comes to rest: rows of six along the deck, in layers. */
const seat = (n: number) => ({ x: -4.6 + (n % 6) * 1.85 + (Math.floor(n / 6) % 2) * 0.35, y: 3.5 + Math.floor(n / 6) * 0.95, tilt: ((n * 37) % 11 - 5) * 0.015, yaw: ((n * 53) % 13 - 6) * 0.04 });

/** One bus, twelve tonnes, shared by two trusses. */
const BUS = 59;
const loadOf = (count: number) => shareOut(Array.from({ length: count }, (_, n) => seat(n).x + SPAN / 2), BUS);
const FULLEST = worst(loadOf(MAX));
const LIFT = 3.2;

/** A white pen on clear film. */
function pen(c: CanvasRenderingContext2D) {
  c.strokeStyle = c.fillStyle = "#ffffff";
  c.lineJoin = c.lineCap = "round";
  const line = (points: number[][], width = 3, dash: number[] = []) => { c.lineWidth = width; c.setLineDash(dash); c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]); };
  const text = (words: string, x: number, y: number, size = 34, align: CanvasTextAlign = "left") => { c.font = `700 ${size}px ${pageFont()}`; c.textAlign = align; c.textBaseline = "middle"; c.fillText(words, x, y); };
  const arrow = (x: number, y: number, length: number) => { line([[x, y - length], [x, y]], 4); line([[x - 10, y - 16], [x, y], [x + 10, y - 16]], 4); };
  return { line, text, arrow };
}

/** What the buses are doing to the bridge: the push on every joint, and the bending between the piers. Drawn to the bridge's own scale. */
function diagram(c: CanvasRenderingContext2D, count: number) {
  const { line, text, arrow } = pen(c), W = 1460, loads = loadOf(count), px = (x: number) => 30 + x * 100;
  c.clearRect(0, 0, W, 380);
  const peak = momentAt(loadOf(MAX), SPAN / 2), y0 = 372;
  if (!count) { text("LOAD: ONE SMALL CHANGE", W / 2, 320, 60, "center"); return; }
  const curve = Array.from({ length: 57 }, (_, i) => [px((i * SPAN) / 56), y0 - (momentAt(loads, (i * SPAN) / 56) / peak) * 210]);
  line([[px(0), y0], [px(SPAN), y0]], 4);
  line(curve, 6);
  curve.forEach(([x, y], i) => { if (i % 3 === 0) line([[x, y0], [x, y]], 2); });
  loads.forEach((load, i) => { if (load > 1) arrow(px((i * SPAN) / PANELS), y0 - (momentAt(loads, (i * SPAN) / PANELS) / peak) * 210 - 12, 20 + (load / BUS) * 9); });
  text(`BENDING ${Math.round(Math.max(...loads.map((_, i) => momentAt(loads, (i * SPAN) / PANELS))))} kNm`, W / 2, 60, 60, "center");
}

/** The instrument panel under the deck. */
function readout(c: CanvasRenderingContext2D, count: number) {
  const { line, text } = pen(c), loads = loadOf(count), fos = safety(loads, FULLEST);
  c.clearRect(0, 0, 1200, 300);
  line([[6, 6], [1194, 6], [1194, 294], [6, 294], [6, 6]], 6); line([[560, 6], [560, 294]], 3); line([[6, 150], [560, 150]], 3);
  text(`${count} ${count === 1 ? "BUS" : "BUSES"}, ${count * 12} t`, 40, 80, 64); text(`SAGS ${sag(loads).toFixed(1)} mm`, 40, 224, 64);
  text("FACTOR OF SAFETY", 600, 66, 56);
  c.font = `132px ${displayFont()}`; c.textBaseline = "alphabetic"; c.fillText(Number.isFinite(fos) ? fos.toFixed(fos < 100 ? 1 : 0) : "INFINITE", 600, 244, 560);
}

/** What goes with a drawing nobody asked for: a cut through a pier, and a title block. */
function sheet(c: CanvasRenderingContext2D) {
  const { line, text } = pen(c);
  line([[40, 70], [400, 70], [400, 430], [40, 430], [40, 70]], 8);
  c.lineWidth = 6; c.beginPath(); c.roundRect(84, 114, 272, 272, 30); c.stroke();
  for (const x of [112, 220, 328]) for (const y of [142, 250, 358]) if (x !== 220 || y !== 250) { c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); }
  line([[328, 142], [450, 110], [480, 110]], 4); line([[356, 250], [480, 250]], 4); line([[400, 390], [480, 390]], 4);
  text("8 BARS, 20 mm", 500, 110, 62); text("RINGS AT 150", 500, 250, 62); text("M25, 1 : 1 : 2", 500, 390, 62);
  text("SECTION A-A", 40, 510, 70);
  line([[1050, 40], [2010, 40], [2010, 560], [1050, 560], [1050, 40]], 8);
  [190, 313, 436].forEach((y) => line([[1050, y], [2010, y]], 4)); line([[1540, 190], [1540, 436]], 4);
  c.font = `92px ${displayFont()}`; c.textBaseline = "middle"; c.fillText("TRUST, IN STEEL", 1080, 120, 900);
  text("DRAWN: ME", 1080, 254, 62); text("CHECKED: CATS", 1566, 254, 56); text("SCALE 1 : 11", 1080, 377, 62); text("SHEET 11 / 11", 1566, 377, 60);
  text("REV: FINAL_FINAL_V2_REAL", 1080, 500, 62);
}

/** A bridge drawn to scale, and then some. Drop buses on it until you feel silly. */
export function Blueprint() {
  const buses = useRef<THREE.Group>(null!);
  const bridge = useRef<THREE.Group>(null!);
  const pile = useRef({ count: 0, falling: [] as { n: number; y: number; v: number }[], shake: 0 });
  const busGeo = useMemo(() => [new RoundedBoxGeometry(1.6, 0.62, 0.8, 2, 0.1), new THREE.CylinderGeometry(0.17, 0.17, 0.9, 14).rotateX(Math.PI / 2)], []);
  const sums = useMemo(() => ({ diagram: canvasTexture(1460, 380, (c) => diagram(c, 0)), readout: canvasTexture(1200, 300, (c) => readout(c, 0)), shown: 0 }), []);
  const steel = useRef<THREE.Group>(null!);
  const white = paint("#e9f0ff"), mid = paint("#9db8ee");
  const notes = useMemo(() => ({ span: note("7 x 2.0 = 14.0 m", 700), height: note("2.4", 200), pin: note("PIN", 240), roller: note("ROLLER", 340), sheet: canvasTexture(2048, 600, sheet) }), []);

  useEffect(() => onAct(5, () => {
    const p = pile.current;
    if (p.count >= MAX) { say(5, LINES[MAX]); return; }
    p.falling.push({ n: p.count, y: 12, v: 0 });
    p.count += 1;
    if (LINES[p.count]) say(5, LINES[p.count]);
  }), []);

  useEffect(() => onRewind(5, () => { pile.current = { count: 0, falling: [], shake: 0 }; }), []);

  useStage(5, (_, dt) => {
    const p = pile.current;
    for (let i = 0; i < MAX; i++) buses.current.children[i].visible = i < p.count;
    p.falling = p.falling.filter((f) => {
      const s = seat(f.n), m = buses.current.children[f.n];
      f.v -= 30 * dt;
      f.y += f.v * dt;
      let landed = false;
      if (f.y <= s.y) { f.y = s.y; p.shake = Math.max(p.shake, Math.min(0.25, Math.abs(f.v) * 0.015)); f.v = Math.abs(f.v) > 3 ? -f.v * 0.28 : 0; landed = f.v === 0; }
      m.position.set(s.x, f.y, 0);
      m.rotation.set(0, s.yaw, landed ? s.tilt : s.tilt + f.v * 0.01);
      return !landed;
    });
    p.shake *= Math.exp(-dt * 5);
    // Every bus that has landed changes the sums: members thicken with the force in them.
    const landed = p.count - p.falling.length;
    if (landed !== sums.shown) {
      sums.shown = landed;
      for (const [texture, draw] of [[sums.diagram, diagram], [sums.readout, readout]] as const) { draw((texture.image as HTMLCanvasElement).getContext("2d")!, landed); texture.needsUpdate = true; }
      const { members } = truss(loadOf(landed));
      steel.current.children.forEach((m, i) => { const thick = 1 + Math.abs(members[i % members.length].force) / FULLEST; m.scale.set(1, thick, thick); });
    }
    bridge.current.position.y = -Math.abs(Math.sin(performance.now() * 0.03)) * p.shake;
  });

  const beam = (key: string, a: [number, number], b: [number, number], z: number, w = 0.17) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return <mesh key={key} material={white} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation-z={Math.atan2(dy, dx)}><boxGeometry args={[Math.hypot(dx, dy), w, w]} /></mesh>;
  };
  const bones = truss(loadOf(0)).members;

  return (
    <group>
      <Cat stop={5} at={[-5.2, 2.8, -4.3]} turn={-0.3} posto={[-3.6, 0, -1.6]} />
      <group position={[2.2, 0, -5.2]}>
        <group ref={bridge}>
          <mesh material={white} position-y={2.98}><boxGeometry args={[14.6, 0.24, 2]} /></mesh>
          <group ref={steel}>{[1.1, -1.1].flatMap((z) => bones.map((m, i) => beam(`${z}${i}`, [m.a.x - SPAN / 2, m.a.y + LIFT], [m.b.x - SPAN / 2, m.b.y + LIFT], z)))}</group>
          {/* the plates that hold each joint, the beams across the deck, the crosses overhead */}
          {JOINTS.flatMap((j) => [1.2, -1.2].map((z) => <mesh key={`${j.x}${j.y}${z}`} material={mid} position={[j.x - SPAN / 2, j.y + LIFT, z]} rotation={[Math.PI / 2, Math.PI / 8, 0]}><cylinderGeometry args={[0.3, 0.3, 0.06, 8]} /></mesh>))}
          {JOINTS.map((j) => <mesh key={`${j.x}`} material={mid} position={[j.x - SPAN / 2, j.y ? j.y + LIFT : 2.7, 0]}><boxGeometry args={[0.12, j.y ? 0.12 : 0.3, 2.4]} /></mesh>)}
          {Array.from({ length: PANELS - 1 }, (_, k) => [1, -1].map((s) => <mesh key={`${k}${s}`} material={mid} position={[-5 + k * 2, HEIGHT + LIFT, 0]} rotation-y={s * Math.atan2(2.2, 2)}><boxGeometry args={[Math.hypot(2.2, 2), 0.06, 0.06]} /></mesh>))}
          <group ref={buses}>
            {Array.from({ length: MAX }, (_, i) => (
              <group key={i} visible={false}>
                <mesh geometry={busGeo[0]} material={white} position-y={0.18} />
                {[-0.45, 0.45].map((x) => <mesh key={x} geometry={busGeo[1]} material={mid} position={[x, -0.15, 0]} />)}
                <mesh material={mid} position={[0, 0.28, 0]}><boxGeometry args={[1.3, 0.22, 0.84]} /></mesh>
              </group>
            ))}
          </group>
        </group>
        {/* two piers: one holds tight, one lets the steel breathe */}
        {[-7, 7].map((x) => (
          <group key={x} position-x={x}>
            <mesh material={mid} position-y={0.15}><boxGeometry args={[2.2, 0.3, 4]} /></mesh>
            <mesh material={mid} position-y={1.15}><boxGeometry args={[1.1, 1.7, 2.6]} /></mesh>
            <mesh material={mid} position-y={2.12}><boxGeometry args={[1.7, 0.24, 3.2]} /></mesh>
            {[-0.9, 0.9].map((z) => (x < 0
              ? <mesh key={z} material={white} position={[0, 2.52, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.4, 3]} /></mesh>
              : [-0.22, 0.22].map((dx) => <mesh key={`${z}${dx}`} material={white} position={[dx, 2.5, z]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.18, 0.18, 0.4, 14]} /></mesh>)))}
          </group>
        ))}
        <mesh position={[0, 7.75, 0]}><planeGeometry args={[14.6, 3.8]} /><meshBasicMaterial map={sums.diagram} transparent depthWrite={false} /></mesh>
        <mesh position={[1.4, 1.75, 0.6]}><planeGeometry args={[7.2, 1.8]} /><meshBasicMaterial map={sums.readout} transparent depthWrite={false} /></mesh>
        <Flat map={notes.pin} at={[-7, 1.25, 1.45]} w={1.9} of={240} /><Flat map={notes.roller} at={[7.2, 1.25, 1.45]} w={2.5} of={340} />
        <mesh material={white} position={[8, 4.4, 1.2]}><boxGeometry args={[0.04, 2.4, 0.04]} /></mesh>
        {[3.2, 5.6].map((y) => <mesh key={y} material={white} position={[7.9, y, 1.2]}><boxGeometry args={[0.7, 0.04, 0.04]} /></mesh>)}
        <Flat map={notes.height} at={[8.9, 4.4, 1.2]} w={1.5} of={200} />
      </group>

      <mesh position={[-5.2, 0.03, 4.4]} rotation={[-Math.PI / 2, 0, -0.42]}><planeGeometry args={[11.6, 3.4]} /><meshBasicMaterial map={notes.sheet} transparent depthWrite={false} /></mesh>
      <Flat map={notes.span} at={[5, 0.04, 2.6]} w={6} of={700} lying />
      <mesh material={white} position={[2.2, 0.04, 2]}><boxGeometry args={[14, 0.03, 0.06]} /></mesh>
      {Array.from({ length: PANELS + 1 }, (_, i) => -4.8 + i * 2).map((x, i) => <mesh key={x} material={white} position={[x, 0.04, 2]} scale-z={i % PANELS ? 0.5 : 1}><boxGeometry args={[0.06, 0.03, 0.9]} /></mesh>)}

      <Hero at={[9.6, 0, -1.8]} turn={-0.9} age={0.58} pose="hope" mood="laugh" scale={1.25} hat />

      {/* a rolled-up drawing */}
      {[0, 1, 2].map((i) => <mesh key={i} material={white} position={[12.3 + (i === 2 ? 0.45 : i * 0.9), i === 2 ? 1.25 : 0.45, -4]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.45, 0.45, 5, 20]} /></mesh>)}
    </group>
  );
}

function Flat({ map, at, w, of = 900, lying }: { map: THREE.Texture; at: [number, number, number]; w: number; of?: number; lying?: boolean }) {
  return <mesh position={at} rotation={lying ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}><planeGeometry args={[w, (w * 96) / of]} /><meshBasicMaterial map={map} transparent depthWrite={false} /></mesh>;
}
