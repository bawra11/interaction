"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { onAct, onRewind, say, useStage } from "../live";
import { canvasTexture, displayFont, paint, pageFont } from "../materials";
import { droop, HEIGHT, JOINTS, PANELS, safety, sag, shareOut, SPAN, truss, worst } from "./truss";

/** What lands on a bridge, or on me: twelve tonnes each, shared by two trusses, and in the middle first. */
const STRESS = ["DEADLINE", "REVISIONS", "BUDGET", "MONDAY", "ASAP", "YOU"];
const EACH = 59, PLACES = [-0.95, 0.95, -2.85, 2.85, -4.75, 4.75];
const LINES = ["Deadlines, revisions, Monday, you. It bent. It did not break. It did not write a post about it.", "Six kinds of stress. The bridge bends, comes back, and charges nothing. I only do two of those."];

const note = (text: string, w = 900, h = 96) => canvasTexture(w, h, (c) => {
  c.fillStyle = "#ffffff";
  c.font = `700 ${h * 0.5}px ${pageFont()}`;
  c.textBaseline = "middle";
  c.fillText(text, 8, h / 2);
});
const loadOf = (count: number) => shareOut(PLACES.slice(0, count).map((x) => x + SPAN / 2), EACH);
const FULLEST = worst(loadOf(STRESS.length)), DEEPEST = droop(loadOf(STRESS.length), SPAN / 2);
const LIFT = 3.2, TOP = LIFT + HEIGHT + 0.1;
/** How far the steel is seen to dip in the middle, where in truth it is millimetres; the spring in it; and how finely it bends. */
const DIP = 0.62, SPRING = 130, DAMP = 3.2, BITS = 28;

/** A white pen on clear film. */
function pen(c: CanvasRenderingContext2D) {
  c.strokeStyle = c.fillStyle = "#ffffff";
  c.lineJoin = c.lineCap = "round";
  const line = (points: number[][], width = 3, dash: number[] = []) => { c.lineWidth = width; c.setLineDash(dash); c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]); };
  const text = (words: string, x: number, y: number, size = 34, align: CanvasTextAlign = "left") => { c.font = `700 ${size}px ${pageFont()}`; c.textAlign = align; c.textBaseline = "middle"; c.fillText(words, x, y); };
  return { line, text };
}

/** The instrument panel under the deck. */
function readout(c: CanvasRenderingContext2D, count: number) {
  const { line, text } = pen(c), loads = loadOf(count), fos = safety(loads, FULLEST);
  c.clearRect(0, 0, 1200, 300);
  line([[6, 6], [1194, 6], [1194, 294], [6, 294], [6, 6]], 6); line([[560, 6], [560, 294]], 3); line([[6, 150], [560, 150]], 3);
  text(`STRESS ${count * 12} t`, 40, 80, 64); text(`SAGS ${sag(loads).toFixed(1)} mm`, 40, 224, 64);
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

/** Where I studied. Brighter than any light, so that the blueprint prints it solid: once over for paper, twice for white. */
const PAPER = "#bcbcbc", BRIGHT = new THREE.Color(6, 6, 6);
function crest() {
  const t = canvasTexture(1024, 1024, (c) => { c.fillStyle = PAPER; c.fillRect(0, 0, 1024, 1024); }), logo = new Image();
  logo.onload = () => { (t.image as HTMLCanvasElement).getContext("2d")!.drawImage(logo, 42, 40, 940, 944); t.needsUpdate = true; };
  logo.src = "/story/iiest.png";
  return t;
}

/** A bridge drawn to scale. Drop everything on it at once: it bends in the middle, like anything held up at both ends. */
export function Blueprint() {
  const blocks = useRef<THREE.Group>(null!), bridge = useRef<THREE.Group>(null!), steel = useRef<THREE.Group>(null!), caption = useRef<THREE.Mesh>(null!);
  const pile = useRef({ at: Infinity, now: 0, count: 0, landed: 0, down: STRESS.map(() => false) });
  /** The curve of the bridge: how far down each bit of it is, how fast that changes, and where it wants to be. */
  const curve = useRef({ y: new Float32Array(BITS + 1), v: new Float32Array(BITS + 1), to: new Float32Array(BITS + 1) });
  /** Everything that bends, and where it is when it doesn't. */
  const loose = useRef<{ m: THREE.Object3D; x: number; y: number }[]>([]);
  const deck = useMemo(() => new THREE.BoxGeometry(14.6, 0.24, 2, BITS), []);
  const flat = useMemo(() => Array.from({ length: deck.attributes.position.count }, (_, i) => deck.attributes.position.getY(i)), [deck]);
  const sums = useMemo(() => ({ readout: canvasTexture(1200, 300, (c) => readout(c, 0)), shown: 0 }), []);
  const white = paint("#e9f0ff"), mid = paint("#9db8ee");
  const notes = useMemo(() => ({ load: note("LOAD: ONE SMALL CHANGE", 1200), span: note("7 x 2.0 = 14.0 m", 700), height: note("2.4", 200), pin: note("PIN", 240), roller: note("ROLLER", 340), sheet: canvasTexture(2048, 600, sheet), crest: crest(), words: STRESS.map((w) => canvasTexture(400, 200, (c) => { c.fillStyle = "#ffffff"; c.font = `104px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(w, 200, 104, 350); })) }), []);

  useEffect(() => { loose.current = bridge.current.children.filter((m) => m.name === "loose").flatMap((g) => g.children).map((m) => ({ m, x: m.position.x, y: m.position.y })); }, []);
  useEffect(() => onAct(5, () => { const p = pile.current; p.at = p.now; say(5, LINES[p.count++ % LINES.length]); }), []);
  useEffect(() => onRewind(5, () => {
    const p = pile.current, { y, v, to } = curve.current;
    p.at = Infinity; p.landed = 0; p.down.fill(false);
    for (const a of [y, v, to]) a.fill(0);
  }), []);

  useStage(5, (_, dt, t) => {
    const p = pile.current, { y, v, to } = curve.current;
    p.now = t;
    caption.current.visible = p.at === Infinity;
    for (let i = 0; i <= BITS; i++) { v[i] += ((to[i] - y[i]) * SPRING - v[i] * DAMP) * dt; y[i] += v[i] * dt; }
    /** How far down the bridge is at x, counted from its middle. */
    const dip = (x: number) => { const u = Math.min(BITS - 1e-3, Math.max(0, ((x + SPAN / 2) / SPAN) * BITS)), i = Math.floor(u); return y[i] + (y[i + 1] - y[i]) * (u - i); };

    p.down.forEach((down, i) => {
      const b = blocks.current.children[i], x = PLACES[i], since = t - p.at - i * 0.16, high = down ? 0 : Math.max(0, 9 - 14 * since * since);
      b.visible = since > 0;
      if (!b.visible) return;
      if (!down && high === 0) {
        p.down[i] = true;
        const loads = loadOf(++p.landed);
        for (let k = 0; k <= BITS; k++) to[k] = (droop(loads, (k * SPAN) / BITS) / DEEPEST) * DIP;
      }
      b.position.set(x, TOP + 0.5 + high - dip(x), 0);
      b.rotation.z = high ? Math.sin(i * 9 + since * 5) * 0.12 : dip(x - 0.5) - dip(x + 0.5);
    });
    // Every load that has landed changes the sums: members thicken with the force in them.
    if (p.landed !== sums.shown) {
      sums.shown = p.landed;
      readout((sums.readout.image as HTMLCanvasElement).getContext("2d")!, p.landed); sums.readout.needsUpdate = true;
      const { members } = truss(loadOf(p.landed));
      steel.current.children.forEach((m, i) => { const thick = 1 + Math.abs(members[i % members.length].force) / FULLEST; m.scale.set(1, thick, thick); });
    }
    steel.current.children.forEach((m, i) => {
      const { a, b } = bones[i % bones.length], ya = a.y - dip(a.x - SPAN / 2), yb = b.y - dip(b.x - SPAN / 2);
      m.position.y = (ya + yb) / 2 + LIFT; m.rotation.z = Math.atan2(yb - ya, b.x - a.x);
    });
    for (const { m, x, y: rest } of loose.current) m.position.y = rest - dip(x);
    const at = deck.attributes.position;
    for (let i = 0; i < at.count; i++) at.setY(i, flat[i] - dip(at.getX(i)));
    at.needsUpdate = true;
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
          <mesh geometry={deck} material={white} position-y={2.98} />
          <group ref={steel}>{[1.1, -1.1].flatMap((z) => bones.map((m, i) => beam(`${z}${i}`, [m.a.x - SPAN / 2, m.a.y + LIFT], [m.b.x - SPAN / 2, m.b.y + LIFT], z)))}</group>
          {/* the plates that hold each joint, the beams across the deck, the crosses overhead */}
          <group name="loose">
          {JOINTS.flatMap((j) => [1.2, -1.2].map((z) => <mesh key={`${j.x}${j.y}${z}`} material={mid} position={[j.x - SPAN / 2, j.y + LIFT, z]} rotation={[Math.PI / 2, Math.PI / 8, 0]}><cylinderGeometry args={[0.3, 0.3, 0.06, 8]} /></mesh>))}
          {JOINTS.map((j) => <mesh key={`${j.x}`} material={mid} position={[j.x - SPAN / 2, j.y ? j.y + LIFT : 2.7, 0]}><boxGeometry args={[0.12, j.y ? 0.12 : 0.3, 2.4]} /></mesh>)}
          {Array.from({ length: PANELS - 1 }, (_, k) => [1, -1].map((s) => <mesh key={`${k}${s}`} material={mid} position={[-5 + k * 2, HEIGHT + LIFT, 0]} rotation-y={s * Math.atan2(2.2, 2)}><boxGeometry args={[Math.hypot(2.2, 2), 0.06, 0.06]} /></mesh>))}
          </group>
          <group ref={blocks}>
            {STRESS.map((word, i) => (
              <group key={word} visible={false}>
                <mesh material={white}><boxGeometry args={[1.7, 1, 1.7]} /></mesh>
                <mesh position={[0, 0, 0.87]}><planeGeometry args={[1.6, 0.8]} /><meshBasicMaterial map={notes.words[i]} transparent depthWrite={false} /></mesh>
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
        <mesh ref={caption} position={[0, 6.4, 0]}><planeGeometry args={[9, 0.72]} /><meshBasicMaterial map={notes.load} transparent depthWrite={false} /></mesh>
        <mesh position={[1.4, 1.75, 0.6]}><planeGeometry args={[7.2, 1.8]} /><meshBasicMaterial map={sums.readout} transparent depthWrite={false} /></mesh>
        <Flat map={notes.pin} at={[-7, 1.25, 1.45]} w={1.9} of={240} /><Flat map={notes.roller} at={[7.2, 1.25, 1.45]} w={2.5} of={340} />
        <mesh material={white} position={[8, 4.4, 1.2]}><boxGeometry args={[0.04, 2.4, 0.04]} /></mesh>
        {[3.2, 5.6].map((y) => <mesh key={y} material={white} position={[7.9, y, 1.2]}><boxGeometry args={[0.7, 0.04, 0.04]} /></mesh>)}
        <Flat map={notes.height} at={[8.9, 4.4, 1.2]} w={1.5} of={200} />
      </group>

      <group position={[-5.2, 0.03, 4.4]} rotation={[-Math.PI / 2, 0, -0.42]}>
        <mesh><planeGeometry args={[11.6, 3.4]} /><meshBasicMaterial map={notes.sheet} transparent depthWrite={false} /></mesh>
        <mesh position={[7.9, 0.53, 0]}><planeGeometry args={[4, 4]} /><meshBasicMaterial map={notes.crest} color={BRIGHT} toneMapped={false} /></mesh>
      </group>
      <Flat map={notes.span} at={[5, 0.04, 2.6]} w={6} of={700} lying />
      <mesh material={white} position={[2.2, 0.04, 2]}><boxGeometry args={[14, 0.03, 0.06]} /></mesh>
      {Array.from({ length: PANELS + 1 }, (_, i) => -4.8 + i * 2).map((x, i) => <mesh key={x} material={white} position={[x, 0.04, 2]} scale-z={i % PANELS ? 0.5 : 1}><boxGeometry args={[0.06, 0.03, 0.9]} /></mesh>)}

      <Hero at={[9.6, 0, -1.8]} turn={-0.9} stop={6} pose="hope" mood="laugh" scale={1.25} />

      {/* a rolled-up drawing */}
      {[0, 1, 2].map((i) => <mesh key={i} material={white} position={[12.3 + (i === 2 ? 0.45 : i * 0.9), i === 2 ? 1.25 : 0.45, -4]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.45, 0.45, 5, 20]} /></mesh>)}
    </group>
  );
}

function Flat({ map, at, w, of = 900, lying }: { map: THREE.Texture; at: [number, number, number]; w: number; of?: number; lying?: boolean }) {
  return <mesh position={at} rotation={lying ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}><planeGeometry args={[w, (w * 96) / of]} /><meshBasicMaterial map={map} transparent depthWrite={false} /></mesh>;
}
