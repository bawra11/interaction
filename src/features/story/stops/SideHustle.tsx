"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { live, onAct, onRewind, say, useStage } from "../live";
import { canvasTexture, displayFont, pageFont, paint } from "../materials";

const W = 420, H = 860, GOAL = 10000;
const THANKS = ["{n}. Growth. I'll put it on a slide and lose the axis.", "{n}. You again. The industry calls it retention.", "{n}. Five stars, please, before you open it. That's how it's done."];
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** An app made between two exams on concrete. */
export function SideHustle() {
  const arrows = useRef<THREE.Group>(null!);
  const hands = useRef<(THREE.Mesh | null)[]>([]);
  const cursors = useMemo(() => [["Client: make it pop", "#d7263d"], ["me: it's a tax form", "#6a3fe0"]].map(([words, colour]) => canvasTexture(512, 128, (c) => {
    c.fillStyle = colour; c.beginPath(); c.moveTo(6, 4); c.lineTo(50, 34); c.lineTo(28, 40); c.lineTo(20, 60); c.closePath(); c.fill();
    c.font = `700 40px ${pageFont()}`; c.beginPath(); c.roundRect(44, 44, c.measureText(words).width + 40, 70, 12); c.fill(); c.fillStyle = "#ffffff"; c.fillText(words, 64, 92);
  })), []);
  const extra = useRef(0);
  const shown = useRef(-1);
  const pops = useRef(Array.from({ length: 14 }, () => ({ life: 9, x: 0, spin: 1 })));
  const next = useRef(0);

  const screen = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = W; el.height = H;
    const texture = new THREE.CanvasTexture(el);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { c: el.getContext("2d")!, texture };
  }, []);
  useEffect(() => () => screen.texture.dispose(), [screen]);

  const paintScreen = (count: number) => {
    const { c } = screen;
    const text = (s: string, x: number, y: number, size: number, colour = "#16205c", font = pageFont(), align: CanvasTextAlign = "left") => { c.fillStyle = colour; c.font = `700 ${size}px ${font}`; c.textAlign = align; c.fillText(s, x, y); };
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#d7263d"; c.beginPath(); c.roundRect(36, 74, 108, 108, 26); c.fill();
    c.fillStyle = "#f9c80e"; c.beginPath(); c.moveTo(90, 98); c.quadraticCurveTo(136, 150, 124, 160); c.lineTo(56, 160); c.quadraticCurveTo(44, 150, 90, 98); c.fill();
    text("An app I made", 164, 116, 32); text("at 2 am", 164, 154, 32);
    c.fillStyle = "#14784f"; c.beginPath(); c.roundRect(36, 216, W - 72, 72, 16); c.fill();
    text(count >= GOAL ? "Installed. By everyone." : "Install", W / 2, 262, 30, "#ffffff", pageFont(), "center");
    text(count.toLocaleString("en-IN"), W / 2, 420, 92, "#d7263d", displayFont(), "center");
    text("downloads", W / 2, 466, 30, "#4a5488", pageFont(), "center");
    c.fillStyle = "#eef1f8"; c.beginPath(); c.roundRect(36, 510, W - 72, 132, 18); c.fill(); c.beginPath(); c.roundRect(36, 660, W - 72, 132, 18); c.fill();
    text("★★★★★", 60, 558, 30, "#f0a500"); text("Better than my degree.", 60, 606, 28);
    text("★★★★★", 60, 708, 30, "#f0a500"); text("Who is this genius?", 60, 756, 28);
    screen.texture.needsUpdate = true;
  };

  // Ready before the ride gets here, or the corner stutters.
  useEffect(() => { shown.current = 0; paintScreen(0); }, [screen]); // eslint-disable-line react-hooks/exhaustive-deps

  const pop = () => { const p = pops.current[next.current++ % pops.current.length]; p.life = 0; p.x = -2 + ((next.current * 37) % 40) / 10; p.spin = next.current % 2 ? 2 : -2; };
  useEffect(() => onAct(6, () => {
    extra.current += 1;
    for (let i = 0; i < 3; i++) pop();
    say(6, THANKS[(extra.current - 1) % THANKS.length].replace("{n}", (GOAL + extra.current).toLocaleString("en-IN")));
  }), []);

  useEffect(() => onRewind(6, () => { extra.current = 0; }), []);

  useStage(6, (local, dt, time) => {
    hands.current[0]?.position.set(3.2 + Math.sin(time * 1.3) * 0.5, 2.6 + Math.sin(time * 1.9) * 0.4, 0.7);
    hands.current[1]?.position.set(2.5 + Math.sin(time * 0.9 + 2) * 0.3, -1.4 + Math.sin(time * 2.3) * 0.25, 0.9);
    const t = clamp01((local - 0.1) / 0.38);
    const count = Math.round(GOAL * (1 - (1 - t) ** 3)) + (t === 1 ? extra.current : 0);
    if (count !== shown.current) {
      if (Math.floor(count / 600) !== Math.floor(shown.current / 600)) pop();
      shown.current = count;
      paintScreen(count);
    }
    arrows.current.children.forEach((m, i) => {
      const p = pops.current[i];
      p.life += dt;
      m.visible = p.life < 1.5;
      m.position.set(p.x * (0.5 + p.life), 4.6 + 5.2 * p.life - 4.4 * p.life * p.life, 1 + p.life * 1.6);
      m.rotation.y = p.life * p.spin * 3;
    });
  });

  const frame = useMemo(() => new RoundedBoxGeometry(4.6, 9, 0.5, 5, 0.5), []);
  const arrow = useMemo(() => {
    const s = new THREE.Shape([[-0.2, 0.6], [0.2, 0.6], [0.2, 0], [0.5, 0], [0, -0.6], [-0.5, 0], [-0.2, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false });
  }, []);

  return (
    <group>
      <Cat stop={6} at={[-1.2, 0, 2.9]} turn={0.4} />
      <group position={[0.9, 0, -5]} rotation-y={0.22}>
        <group position-y={4.6} rotation-x={-0.08} onClick={(e) => { e.stopPropagation(); if (live.pose.stop === 6) { extra.current += 1; pop(); say(6, THANKS[(extra.current - 1) % THANKS.length].replace("{n}", (GOAL + extra.current).toLocaleString("en-IN"))); } }}>
          <mesh geometry={frame} material={paint("#16205c", 0.4)} castShadow />
          {/* the same phone, as the design tool sees it, with the client in the file */}
          {[[0, 4.75, 5.2, 0.07], [0, -4.75, 5.2, 0.07], [2.6, 0, 0.07, 9.5], [-2.6, 0, 0.07, 9.5]].map(([x, y, w, h]) => <mesh key={`${x}${y}`} position={[x, y, 0.1]}><boxGeometry args={[w, h, 0.05]} /><meshBasicMaterial color="#2f6bff" /></mesh>)}
          {[[2.6, 4.75], [-2.6, 4.75], [2.6, -4.75], [-2.6, -4.75], [2.6, 0], [-2.6, 0]].map(([x, y]) => <mesh key={`${x}${y}`} position={[x, y, 0.14]}><boxGeometry args={[0.32, 0.32, 0.06]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
          {cursors.map((map, i) => <mesh key={i} ref={(m) => { hands.current[i] = m; }} renderOrder={3}><planeGeometry args={[4.4, 1.1]} /><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} /></mesh>)}
          <mesh position-z={0.262}><planeGeometry args={[4.1, 8.4]} /><meshBasicMaterial map={screen.texture} toneMapped={false} /></mesh>
        </group>
        <group ref={arrows}>{pops.current.map((_, i) => <mesh key={i} geometry={arrow} material={paint("#14784f")} visible={false} castShadow />)}</group>
      </group>

      {/* the actual coursework: cement, bricks, a pillar with its bars showing */}
      {[[5.4, 0.35, -3.4, 0.2], [6.9, 0.35, -3.9, -0.1], [6.1, 1, -3.6, 0.1]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} rotation-y={r} scale={[1, 0.45, 0.68]} material={paint("#c9c2b2")} castShadow><sphereGeometry args={[0.95, 18, 12]} /></mesh>)}
      <Hero at={[6.1, 1.3, -3.4]} turn={-0.35} stop={7} pose="doze" mood="sleep" scale={1.2} hat />
      <group position={[-4.4, 0, -6.4]}>
        <mesh material={paint("#b9bcc4")} position-y={2} castShadow><boxGeometry args={[1.5, 4, 1.5]} /></mesh>
        {[[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, z]) => <mesh key={`${x}${z}`} material={paint("#8c4a2c")} position={[x, 4.6, z]} rotation-z={x * 0.16} castShadow><cylinderGeometry args={[0.07, 0.07, 1.6, 8]} /></mesh>)}
      </group>
    </group>
  );
}
