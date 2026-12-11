"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useRemix } from "@/features/remix";
import { Editable } from "../edit/Editable";
import { live, onAct, onRewind, say, useStage } from "../live";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { canvasTexture, displayFont, pageFont, paint } from "../materials";
import { W, H, makePainting } from "./painting";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const PAINTS = ["#e5383b", "#f9c80e", "#2a9d5c", "#2f7de1", "#8a3fd1", "#ff7a1a"];

const SAYS = ["You said make it pop. It popped. No revisions.", "Modern art. Only two kinds of people get it: the rich and the polite.", "It was finished two splashes ago. Now you know how your feedback feels."];

/** The picture every Indian child draws. First in pencil, then flooded with paint, then yours to ruin. */
export function Sketch() {
  const drawing = useRemix((r) => r.drawing), page = useMemo(() => makePainting(drawing), [drawing]);
  // Software is only paper that argues back.
  const layers = useMemo(() => canvasTexture(384, 500, (c) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 384, 500); c.fillStyle = "#16205c"; c.fillRect(0, 0, 384, 70);
    c.font = `700 38px ${pageFont()}`; c.textBaseline = "middle"; c.fillStyle = "#ffffff"; c.fillText("Photoshop: Layers", 20, 37);
    ["sun", "sun copy", "sun copy FINAL", "hut_v11", "DO NOT TOUCH"].forEach((name, i) => { const y = 112 + i * 82; c.fillStyle = i === 2 ? "#ffe58a" : "#eef1f8"; c.fillRect(12, y - 34, 360, 70); c.fillStyle = ["#f9c80e", "#f9c80e", "#ff7a1a", "#d7263d", "#2a9d5c"][i]; c.fillRect(24, y - 24, 50, 50); c.fillStyle = "#16205c"; c.fillText(name, 90, y + 3, 270); });
  }), []);
  const spines = useMemo(() => ["PHOTOSHOP", "ILLUSTRATOR", "AFTER EFFECTS", "ENGG DRAWINGS"].map((words, i) => canvasTexture(640, 90, (c) => { c.fillStyle = i === 3 ? "#16205c" : "#ffffff"; c.font = `62px ${displayFont()}`; c.textAlign = "center"; c.fillText(words, 320, 68, 600); })), []);
  const dab = useRef({ hue: 0, x: -1, y: -1 });

  const splash = (x: number, y: number, size: number) => {
    page.dab(x, y, size, PAINTS[Math.floor(dab.current.hue) % PAINTS.length]);
  };
  const thrown = useRef({ at: Infinity, now: 0, count: 0 });
  useEffect(() => onAct(1, () => {
    const t = thrown.current;
    say(1, SAYS[t.count++ % SAYS.length]);
    if (t.at === Infinity) t.at = t.now;
    // Already painted? Then it gets painted on.
    else for (let i = 0; i < 7; i++) { dab.current.hue += 1; splash(W * (0.12 + Math.random() * 0.76), H * (0.12 + Math.random() * 0.76), 60 + Math.random() * 110); }
  }));
  useEffect(() => onRewind(1, () => { page.wipe(); thrown.current.at = Infinity; }), [page]);
  useEffect(() => () => page.texture.dispose(), [page]);

  useStage(1, (local, _, time) => {
    const t = thrown.current, since = time - t.at;
    t.now = time;
    // Pencil, then paint thrown at it, then the colours flood out from where it landed. The button does it without waiting for the scroll.
    const wash = Math.max(clamp01((local - 0.48) / 0.2), clamp01((since - 0.7) / 1.5));
    const splash = Math.max(clamp01((local - 0.42) / 0.09), clamp01(since / 0.8));
    page.show(clamp01((local - 0.1) / 0.26), splash, wash);
    if (local < 0.97) live.fx.fill = 0.06 + 0.5 * splash ** 0.6 + 0.6 * wash ** 1.4;
  });

  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv) return;
    const x = e.uv.x * W, y = (1 - e.uv.y) * H, d = dab.current;
    if (Math.hypot(x - d.x, y - d.y) < 14) return;
    d.x = x; d.y = y; d.hue += 0.06;
    splash(x, y, 22 + Math.random() * 18);
  };

  return (
    <group>
      <Cat stop={1} at={[-3.3, 0, 2.9]} turn={0.2} posto={[-2.1, 0, 3.3]} />
      <group position={[1.4, 0, -5.4]} rotation-y={-0.16} scale={0.86}>
        <group position-y={4.5} rotation-x={-0.1}>
          <Editable spot="drawing" dot={[4.6, 3.1, 0.2]}>
            <mesh onPointerMove={move} onPointerDown={move}>
              <planeGeometry args={[12.6, 8.4]} />
              <meshBasicMaterial map={page.texture} toneMapped={false} />
            </mesh>
          </Editable>
          <mesh position-z={-0.12} material={paint("#b98a55")} castShadow><boxGeometry args={[13.2, 9, 0.16]} /></mesh>
          {[-4.4, 4.4].map((x) => <mesh key={x} position={[x, 0, -0.5]} material={paint("#8a5a2b")} castShadow><boxGeometry args={[0.36, 9.8, 0.36]} /></mesh>)}
        </group>
        <mesh position={[0, 0.2, 0.2]} material={paint("#8a5a2b")} castShadow><boxGeometry args={[11, 0.35, 0.8]} /></mesh>
      </group>
      <Hero at={[7.9, 0, -2.6]} turn={-0.7} stop={2} pose="raise" mood="proud" scale={1.12} />

      {/* paint pots and a fat pencil */}
      {[["#e5383b", -8.2], ["#f9c80e", -7], ["#2f7de1", -7.8]].map(([c, x], i) => (
        <group key={i} position={[x as number, 0, 2.2 + i * 0.9]}>
          <mesh position-y={0.4} material={paint("#ffffff")} castShadow><cylinderGeometry args={[0.46, 0.4, 0.8, 20]} /></mesh>
          <mesh position-y={0.79} material={paint(c as string)}><cylinderGeometry args={[0.4, 0.4, 0.06, 20]} /></mesh>
        </group>
      ))}
      <group position={[1.8, 0.26, 2.9]} rotation={[0, 0.35, Math.PI / 2]}>
        <mesh material={paint("#f2a71b")} castShadow><cylinderGeometry args={[0.26, 0.26, 4.4, 6]} /></mesh>
        <mesh material={paint("#eac9a0")} position-y={2.55} castShadow><coneGeometry args={[0.26, 0.7, 6]} /></mesh>
        <mesh material={paint("#34343f")} position-y={2.82}><coneGeometry args={[0.09, 0.24, 6]} /></mesh>
        <mesh material={paint("#e86a78")} position-y={-2.35}><cylinderGeometry args={[0.26, 0.26, 0.4, 12]} /></mesh>
      </group>

      <mesh position={[11.6, 5, -5.2]} rotation={[0, -0.3, 0.05]} castShadow><planeGeometry args={[3, 3.9]} /><meshBasicMaterial map={layers} toneMapped={false} side={THREE.DoubleSide} /></mesh>

      {/* a stack of sketchbooks */}
      {["#16205c", "#d7263d", "#2a9d5c", "#f9c80e"].map((c, i) => <mesh key={c} position={[12.3, 0.4 + i * 0.8, -2.4]} rotation-y={i * 0.12 - 0.2} material={paint(c)} castShadow><boxGeometry args={[1.8, 0.76, 4.6]} /><mesh position-x={-0.91} rotation-y={-Math.PI / 2}><planeGeometry args={[4.4, 0.62]} /><meshBasicMaterial map={spines[i]} transparent depthWrite={false} /></mesh></mesh>)}
    </group>
  );
}
