"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { openFor } from "../lens";
import { Lamp } from "../Lamps";
import { live, onAct, useStage } from "../live";
import { canvasTexture, displayFont, pageFont } from "../materials";
import { Ball, Box, Disc, Pipe, Rod } from "../rides/kit";

// Black kit on a black night would be very authentic, and invisible.
const tone = (color: string, roughness = 0.5) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.1 });
const KIT = tone("#343c5c"), LIGHTER = tone("#5a6490"), METAL = tone("#aab4d6", 0.3), WOOD = tone("#8a5f3a", 0.8), CLOTH = tone("#c8354a", 0.9);
const bright = (color: string) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
const RED = bright("#ff2f45"), GREEN = bright("#45ff9a"), LENS = bright("#22356e");
const screen = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => new THREE.MeshBasicMaterial({ map: canvasTexture(w, h, draw), toneMapped: false });
const HANDLE: [number, number, number][] = [[-0.5, 0.45, 0], [-0.45, 0.85, 0], [0.2, 0.92, 0], [0.5, 0.75, 0], [0.5, 0.45, 0]];

/** What the camera sees, with everything a nervous cinematographer wants drawn on top. */
function monitor(c: CanvasRenderingContext2D) {
  c.fillStyle = "#070a1c"; c.fillRect(0, 0, 480, 300);
  [["#ff3a4d", 170], ["#ff7a45", 182], ["#ffd98a", 150], ["#fff3cf", 142]].forEach(([colour, y], i) => { c.strokeStyle = colour as string; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y as number); c.bezierCurveTo(160, (y as number) - 40 + i * 9, 300, (y as number) + 30, 480, (y as number) - 26); c.stroke(); });
  for (let i = 0; i < 14; i++) { c.fillStyle = ["#ff8a3d88", "#ffd16688", "#4d7dff88"][i % 3]; c.beginPath(); c.arc((i * 71) % 480, 60 + ((i * 37) % 60), 8 + (i % 4) * 3, 0, 7); c.fill(); }
  c.strokeStyle = "#ffffffc0"; c.lineWidth = 2; c.strokeRect(24, 50, 432, 181); // 2.39 to 1
  c.strokeStyle = "#ffffff50"; for (const x of [168, 312]) { c.beginPath(); c.moveTo(x, 50); c.lineTo(x, 231); c.stroke(); }
  c.fillStyle = "#ff2f45"; c.beginPath(); c.arc(36, 28, 9, 0, 7); c.fill();
  c.fillStyle = "#ffffff"; c.font = `700 26px ${pageFont()}`; c.fillText("REC", 54, 37); c.fillText("2.39 : 1", 360, 37);
  // the waveform: how bright, from left to right
  c.fillStyle = "#45ff9a"; for (let x = 0; x < 180; x += 3) { const h = 10 + Math.abs(Math.sin(x * 0.07) * Math.sin(x * 0.19)) * 40; c.fillRect(24 + x, 294 - h, 2, h); }
  c.fillText("f/11  ISO 100", 270, 282);
}

/** A cinema camera, lens along x: matte box, gears, rods, follow focus, battery, handle and monitor. */
function CineCamera() {
  const view = useMemo(() => screen(480, 300, monitor), []);
  const side = useMemo(() => screen(256, 128, (c) => { c.fillStyle = "#0a1030"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#9fd2ff"; c.font = `700 34px ${pageFont()}`; c.fillText("30 s  f/11", 16, 50); c.fillText("3200 K", 16, 100); }), []);
  const teeth = useMemo(() => Array.from({ length: 22 }, (_, i) => (i / 22) * Math.PI * 2), []);
  return (
    <group>
      <Box size={[1.5, 0.9, 0.8]} r={0.08} m={KIT} /><Box size={[0.9, 0.12, 0.5]} at={[0.1, 0.48, 0]} m={LIGHTER} />
      {[1, -1].map((s) => <mesh key={s} material={side} position={[-0.1, 0.08, s * 0.406]} rotation-y={s > 0 ? 0 : Math.PI}><planeGeometry args={[0.8, 0.4]} /></mesh>)}
      <Box size={[0.36, 0.8, 0.62]} at={[-0.94, 0, 0]} m={LIGHTER} />{[0, 1, 2, 3].map((i) => <Ball key={i} r={0.04} at={[-1.13, 0.2, -0.18 + i * 0.12]} m={i < 3 ? GREEN : KIT} />)}
      <Pipe through={HANDLE} r={0.07} m={METAL} />
      {/* the lens, with geared rings */}
      <Disc r={0.36} w={1} facing="x" at={[1.2, 0, 0]} m={KIT} />
      {[0.95, 1.25, 1.55].map((x, i) => <group key={x} position-x={x} rotation-y={Math.PI / 2}><Disc r={0.41} w={0.13} m={LIGHTER} />{teeth.map((a) => <mesh key={a} material={METAL} position={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0]} rotation-z={a}><boxGeometry args={[0.07, 0.05, 0.13]} /></mesh>)}{i === 0 && <Disc r={0.425} w={0.03} at={[0, 0, 0.1]} m={bright("#f9c80e")} />}</group>)}
      <Disc r={0.3} w={0.05} facing="x" at={[1.73, 0, 0]} m={LENS} />
      {/* matte box and its flag */}
      <mesh material={KIT} position={[2, 0, 0]} rotation={[Math.PI / 4, 0, -Math.PI / 2]}><cylinderGeometry args={[0.95, 0.66, 0.5, 4, 1, true]} /></mesh>
      <mesh position={[2, 0, 0]} rotation={[Math.PI / 4, 0, -Math.PI / 2]}><cylinderGeometry args={[0.94, 0.65, 0.5, 4, 1, true]} /><meshStandardMaterial color="#10142a" side={THREE.BackSide} /></mesh>
      <Box size={[0.75, 0.04, 1.35]} r={0.01} at={[2.48, 0.86, 0]} turn={[0, 0, 0.35]} m={LIGHTER} />
      {/* rods and follow focus */}
      {[0.22, -0.22].map((z) => <Rod key={z} a={[-0.9, -0.62, z]} b={[2, -0.62, z]} r={0.045} m={METAL} />)}
      <Box size={[0.7, 0.2, 0.6]} at={[0, -0.55, 0]} m={LIGHTER} />
      {[1, -1].map((s) => <group key={s}><Disc r={0.26} w={0.12} at={[0.95, -0.45, s * 0.6]} m={METAL} /><Disc r={0.2} w={0.14} at={[0.95, -0.45, s * 0.6]} m={bright("#e8ecff")} /><Rod a={[0.95, -0.45, s * 0.2]} b={[0.95, -0.45, s * 0.6]} m={METAL} /></group>)}
      {/* monitor, facing whoever is behind */}
      <Rod a={[-0.3, 0.5, 0]} b={[-0.5, 1.1, 0]} r={0.04} m={METAL} />
      <group position={[-0.55, 1.4, 0]} rotation={[0, -Math.PI / 2 + 0.5, 0]}>
        <Box size={[1.36, 0.9, 0.1]} at={[0, 0, -0.06]} m={KIT} /><mesh material={view}><planeGeometry args={[1.24, 0.78]} /></mesh>
      </group>
      <Ball r={0.07} at={[-0.65, 0.55, 0.25]} m={RED} /><Ball r={0.07} at={[0.7, 0.36, 0.35]} m={RED} />
    </group>
  );
}

/** Where the lamp stands: up ahead, so that it shines in the face of whoever rides in. And where that face is. */
const STAND = [5.4, 0, 1.6] as const, HEAD = 3.6, FACE = 2.5;
const face = new THREE.Vector3(), lamp = new THREE.Vector3();

/** Everything a night shoot needs, carried by one person: rig, rail, lamp, slate, chair and a laptop doing the rest. */
export function NightCrew() {
  const carriage = useRef<THREE.Group>(null!), stick = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!), beam = useRef<THREE.Group>(null!), key = useRef<THREE.Group>(null!);
  const clap = useRef({ at: -9, now: 0 });
  const slate = useMemo(() => screen(512, 400, (c) => {
    c.fillStyle = "#20243a"; c.fillRect(0, 0, 512, 400);
    c.strokeStyle = "#ffffff"; c.lineWidth = 4; for (const y of [90, 190, 290]) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); } for (const x of [170, 341]) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x, 190); c.stroke(); }
    c.fillStyle = "#ffffff"; c.font = `52px ${displayFont()}`; c.fillText("MY LIFE STORY", 20, 66, 470);
    c.font = `700 25px ${pageFont()}`; ["ROLL", "SCENE", "TAKE"].forEach((t, i) => c.fillText(t, 16 + i * 171, 118));
    c.font = `62px ${displayFont()}`; ["B", "5", "11"].forEach((t, i) => c.fillText(t, 60 + i * 171, 178));
    c.font = `700 40px ${pageFont()}`; c.fillText("DIRECTOR: ME", 20, 254); c.fillText("CAMERA: ALSO ME", 20, 354);
  }), []);
  const stripes = useMemo(() => screen(512, 64, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 512, 64); c.fillStyle = "#20243a"; for (let x = -64; x < 512; x += 128) { c.beginPath(); c.moveTo(x, 64); c.lineTo(x + 64, 0); c.lineTo(x + 128, 0); c.lineTo(x + 64, 64); c.fill(); } }), []);
  const name = useMemo(() => new THREE.MeshStandardMaterial({ map: canvasTexture(256, 96, (c) => { c.fillStyle = "#c8354a"; c.fillRect(0, 0, 256, 96); c.fillStyle = "#fff"; c.font = `44px ${displayFont()}`; c.textAlign = "center"; c.fillText("THE BOSS", 128, 64, 230); }), emissive: "#c8354a", emissiveIntensity: 0.25 }), []);
  const timeline = useMemo(() => screen(512, 320, (c) => {
    c.fillStyle = "#1d2133"; c.fillRect(0, 0, 512, 320); c.fillStyle = "#0b0e1e"; c.fillRect(150, 8, 354, 150);
    c.strokeStyle = "#ff4d6d"; c.lineWidth = 5; c.beginPath(); c.moveTo(150, 120); c.quadraticCurveTo(300, 40, 504, 110); c.stroke(); c.strokeStyle = "#ffd166"; c.beginPath(); c.moveTo(150, 90); c.quadraticCurveTo(330, 130, 504, 60); c.stroke();
    c.fillStyle = "#ffffff"; c.font = `700 24px ${pageFont()}`; c.fillText("After Effects", 8, 36, 136); c.fillText("comp_11", 8, 70, 136); c.fillText("_final_v9", 8, 100, 136);
    ["#8a7bff", "#4dd6ff", "#ff7a45", "#7dffb0"].forEach((colour, i) => { const y = 176 + i * 36, x = 150 + ((i * 47) % 90); c.fillStyle = colour; c.fillRect(x, y, 300 - i * 34, 24); c.fillStyle = "#fff"; for (let k = 0; k < 3; k++) { c.save(); c.translate(x + 24 + k * 70, y + 12); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore(); } c.fillText(["trails", "glow", "bus", "ego"][i], 14, y + 21); });
    c.fillStyle = "#ff2f45"; c.fillRect(300, 164, 4, 156);
  }), []);
  const haze = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffcf8a", map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#999"); g.addColorStop(0.9, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);

  useEffect(() => onAct(4, () => { clap.current.at = clap.current.now; }), []);
  useStage(4, (local, _, t) => {
    const c = clap.current;
    c.now = t;
    // The rail moves the camera a little between exposures: that is what makes it a time-lapse and not a slide show.
    carriage.current.position.x = -1.1 + (openFor(local) / 30) * 2.2;
    // The lamp follows the rider's face, and the light lands on it.
    face.set(live.pose.x, FACE, live.pose.z);
    head.current.lookAt(face);
    const far = head.current.getWorldPosition(lamp).distanceTo(face);
    beam.current.scale.set(far + 0.6, far * 0.15, far * 0.15);
    key.current.position.copy(head.current.parent!.parent!.worldToLocal(face.lerp(lamp, Math.min(0.5, 2 / far))));
    const since = t - c.at;
    stick.current.rotation.z = since < 0.5 ? 0.45 * Math.min(1, Math.abs(since - 0.12) * 6) : 0.45;
  });

  return (
    <group>
      <group position={[2.4, 0, -4.4]} rotation-y={0.25}>
        {[0.2, -0.2].map((z) => <Rod key={z} a={[-2.2, 1.95, z]} b={[2.2, 1.95, z]} r={0.06} m={METAL} />)}
        {[-2, 2].map((x) => <group key={x} position-x={x}>
          <Box size={[0.3, 0.2, 0.7]} at={[0, 1.9, 0]} m={LIGHTER} /><Ball r={0.2} at={[0, 1.7, 0]} m={METAL} />
          {[0.4, 2.5, 4.6].map((a) => <group key={a}><Rod a={[0, 1.65, 0]} b={[Math.cos(a) * 0.45, 0.8, Math.sin(a) * 0.45]} r={0.075} m={KIT} /><Rod a={[Math.cos(a) * 0.42, 0.85, Math.sin(a) * 0.42]} b={[Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8]} r={0.05} m={METAL} /></group>)}
        </group>)}
        <group ref={carriage} position-y={2.15}>
          <Box size={[0.8, 0.16, 0.7]} m={LIGHTER} /><Ball r={0.22} at={[0, 0.2, 0]} m={METAL} /><Box size={[0.8, 0.1, 0.5]} at={[0, 0.38, 0]} m={METAL} />
          <group position-y={1.05} rotation-y={2.35}><CineCamera /></group>
        </group>
      </group>

      {/* a warm lamp with barn doors, and the air it catches */}
      <group position={STAND}>
        <Rod a={[0, 0, 0]} b={[0, HEAD - 0.2, 0]} r={0.06} m={METAL} />{[0.5, 2.6, 4.7].map((a) => <Rod key={a} a={[0, 0.9, 0]} b={[Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]} r={0.05} m={METAL} />)}
        <group ref={head} position-y={HEAD}>
          <group rotation-y={-Math.PI / 2}>
            <Disc r={0.5} w={0.85} facing="x" m={LIGHTER} /><Disc r={0.46} w={0.04} facing="x" at={[0.44, 0, 0]} m={bright("#fff0c8")} />
            {[0, 1, 2, 3].map((i) => <group key={i} rotation-x={(i * Math.PI) / 2}><Box size={[0.55, 0.03, 0.85]} r={0.01} at={[0.66, 0.62, 0]} turn={[0, 0, 0.5]} m={KIT} /></group>)}
            <group ref={beam}><mesh material={haze} position-x={0.5} rotation-z={Math.PI / 2}><coneGeometry args={[1, 1, 28, 1, true]} /></mesh></group>
          </group>
        </group>
      </group>
      <group ref={key}><Lamp stop={4} at={[0, 0, 0]} power={11} colour="#ffe6c4" reach={5} /></group>

      <group position={[0.6, 0, 3.5]} rotation={[-0.16, 0.3, 0]}>
        <mesh material={slate} position-y={0.78}><boxGeometry args={[1.9, 1.48, 0.08]} /></mesh>
        <mesh material={stripes} position-y={1.62}><boxGeometry args={[1.9, 0.2, 0.09]} /></mesh>
        <group ref={stick} position={[-0.95, 1.72, 0]}><mesh material={stripes} position={[0.95, 0.12, 0]}><boxGeometry args={[1.9, 0.2, 0.09]} /></mesh></group>
      </group>

      <group position={[7, 0, -2.4]} rotation-y={0.1}>
        {[-0.55, 0.55].map((x) => <group key={x}><Rod a={[x, 0, -0.5]} b={[x, 1.2, 0.5]} r={0.06} m={WOOD} /><Rod a={[x, 0, 0.5]} b={[x, 1.2, -0.5]} r={0.06} m={WOOD} /><Rod a={[x, 1.2, 0.5]} b={[x, 2.4, 0.5]} r={0.06} m={WOOD} /><Rod a={[x, 1.6, -0.5]} b={[x, 1.6, 0.55]} r={0.07} m={WOOD} /></group>)}
        <Box size={[1.2, 0.08, 1]} at={[0, 1.2, 0]} m={CLOTH} /><Box size={[1.25, 0.6, 0.05]} at={[0, 2.1, 0.5]} m={CLOTH} /><mesh material={name} position={[0, 2.1, 0.535]}><planeGeometry args={[1.2, 0.5]} /></mesh>
      </group>

      <group position={[7.7, 0, 2.4]} rotation-y={0.3}>
        <Box size={[1.9, 0.8, 1.2]} at={[0, 0.4, 0]} m={WOOD} />
        <Box size={[1.6, 0.06, 1]} at={[0, 0.83, 0]} m={METAL} />
        <group position={[0, 0.86, -0.48]} rotation-x={-0.28}><Box size={[1.7, 1.15, 0.05]} at={[0, 0.58, -0.04]} m={METAL} /><mesh material={timeline} position-y={0.58}><planeGeometry args={[1.6, 1.04]} /></mesh></group>
      </group>

      {/* tape on the floor: stand here */}
      {[["#f9c80e", 7, -1.9], ["#ff4d6d", 3.2, 1.7]].map(([c, x, z]) => <group key={String(c)} position={[x as number, 0.02, z as number]} rotation-y={0.3}><mesh><boxGeometry args={[0.8, 0.02, 0.12]} /><meshBasicMaterial color={c as string} /></mesh><mesh position-z={0.25}><boxGeometry args={[0.12, 0.02, 0.5]} /><meshBasicMaterial color={c as string} /></mesh></group>)}
    </group>
  );
}
