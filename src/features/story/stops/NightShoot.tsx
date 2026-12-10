"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { Lamp } from "../Lamps";
import { live, onAct, onRewind, say, useStage } from "../live";
import { canvasTexture, paint } from "../materials";
import { legAt } from "../route";

const W = 1600, H = 900;
const LIGHTS = ["#ff4d6d", "#ffd166", "#4dd6ff", "#b67bff", "#7dffb0"];

/** Thirty seconds of darkness. Move the pointer and it paints with light. */
export function NightShoot() {
  const { gl } = useThree();
  const drawing = useRef({ x: -1, y: -1, hue: 0, strokes: 0 });
  const wantsPhoto = useRef(false);
  const streaks = useRef<THREE.Group>(null!);

  const film = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = W; el.height = H;
    const c = el.getContext("2d")!;
    const texture = new THREE.CanvasTexture(el);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { c, texture, material: new THREE.MeshBasicMaterial({ map: texture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false }) };
  }, []);
  useEffect(() => () => { film.texture.dispose(); film.material.dispose(); }, [film]);

  const trails = useMemo(() => Array.from({ length: 10 }, (_, i) => {
    const z = -7.4 - (i % 5) * 0.55, y = 0.5 + (i % 3) * 0.28, front = i < 5;
    const points = [-26, -14, -4, 6, 16, 28].map((x, k) => new THREE.Vector3(x, y + Math.sin(k * 1.3 + i) * 0.12, z - (front ? 0 : 3) - Math.sin(k * 0.8) * 1.4));
    return { geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.045 + (i % 3) * 0.02, 5), colour: front ? (i % 2 ? "#ff2d42" : "#ff7a45") : i % 2 ? "#fff3cf" : "#ffd98a" };
  }), []);
  const bokeh = useMemo(() => {
    const disc = canvasTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, "#ffffffb0"); g.addColorStop(0.85, "#ffffffd8"); g.addColorStop(1, "#ffffff00"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    return Array.from({ length: 30 }, (_, i) => ({
      at: [((i * 7.3) % 44) - 18, 0.8 + ((i * 3.7) % 9), -15 - ((i * 5) % 14)] as [number, number, number],
      size: 0.5 + ((i * 11) % 7) * 0.16,
      m: new THREE.SpriteMaterial({ map: disc, color: ["#ff8a3d", "#ffd166", "#ff4d5e", "#4d7dff", "#ffe7b8"][i % 5], transparent: true, opacity: 0.2 + (i % 4) * 0.12, blending: THREE.AdditiveBlending, depthWrite: false }),
    }));
  }, []);

  useEffect(() => onAct(4, () => {
    wantsPhoto.current = true;
    say(4, drawing.current.strokes ? "Saved. Frame it. Credit me." : "Saved. You photographed nothing. Very modern.");
  }), []);

  useEffect(() => onRewind(4, () => { film.c.clearRect(0, 0, W, H); film.texture.needsUpdate = true; drawing.current.strokes = 0; }), [film]);

  // After the picture is fully drawn (LookPass runs at 1), keep a copy of that exact frame.
  useFrame(() => {
    if (!wantsPhoto.current) return;
    wantsPhoto.current = false;
    gl.domElement.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "thirty-seconds-of-darkness.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  }, 2);

  useStage(4, (local, _, t) => {
    streaks.current.children.forEach((m, i) => {
      const geo = (m as THREE.Mesh).geometry, count = geo.index!.count;
      const reach = Math.min(1, Math.max(0, local * 2.2 - (i % 5) * 0.08));
      geo.setDrawRange(0, Math.floor(count * reach));
    });
    if (local < 0.9) live.fx.glow = 1 + Math.sin(t * 2) * 0.08;
  });

  const draw = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv || live.pose.stop !== 4) return;
    const x = e.uv.x * W, y = (1 - e.uv.y) * H, d = drawing.current, { c } = film;
    const jump = Math.hypot(x - d.x, y - d.y);
    if (d.x >= 0 && jump < 260) {
      d.hue += jump / 500;
      c.strokeStyle = c.shadowColor = LIGHTS[Math.floor(d.hue) % LIGHTS.length];
      c.lineCap = "round";
      c.shadowBlur = 26; c.lineWidth = 9;
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(x, y); c.stroke();
      c.strokeStyle = "#ffffff"; c.shadowBlur = 6; c.lineWidth = 3;
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(x, y); c.stroke();
      film.texture.needsUpdate = true;
      d.strokes += 1;
    }
    d.x = x; d.y = y;
  };

  return (
    <group>
      <Cat stop={4} at={[5.4, 0, 2.5]} turn={0.2} />
      {bokeh.map((b, i) => <sprite key={i} position={b.at} scale={b.size} material={b.m} />)}
      <group ref={streaks}>
        {trails.map((t, i) => <mesh key={i} geometry={t.geo}><meshBasicMaterial color={t.colour} toneMapped={false} /></mesh>)}
      </group>

      {/* the sheet of film everybody paints on */}
      <mesh position={[0.6, 4.6, 3]} rotation={[-0.32, 0.55, 0.17]} renderOrder={5} material={film.material} onPointerMove={draw} onPointerLeave={() => { drawing.current.x = -1; }}>
        <planeGeometry args={[21, 11.8]} />
      </mesh>

      {/* headlights */}
      <BusLights />

      <group position={[3.2, 0, -4.2]} rotation-y={-0.3}>
        {[0, 2.1, 4.2].map((a) => <mesh key={a} material={paint("#2c3350")} position={[Math.cos(a) * 0.5, 1.1, Math.sin(a) * 0.5]} rotation={[Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4 + 0.0]} castShadow><cylinderGeometry args={[0.06, 0.08, 2.4, 8]} /></mesh>)}
        <mesh material={paint("#39426b")} position-y={2.55} castShadow><boxGeometry args={[1.2, 0.85, 0.6]} /></mesh>
        <mesh material={paint("#39426b")} position={[0, 2.5, 0.5]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.36, 0.4, 0.6, 20]} /></mesh>
        <mesh position={[0.45, 2.85, 0.31]}><circleGeometry args={[0.06, 12]} /><meshBasicMaterial color="#ff3b3b" /></mesh>
      </group>
      <Hero at={[5.3, 0, -4]} turn={-0.5} age={0.48} pose="point" scale={1.25} />
      <Lamp stop={4} at={[7, 5, 1]} power={60} colour="#8fa8ff" reach={16} />
      <Lamp stop={4} at={[-2, 3, 4]} power={46} colour="#ffb36b" reach={14} />

      {/* the wall: a studio flash */}
      <group position={[12.6, 0, 0]}>
        <mesh material={paint("#3a4163")} position-y={1.5}><cylinderGeometry args={[0.12, 0.12, 3, 8]} /></mesh>
        <mesh position={[-0.3, 3.2, 0]} rotation-z={Math.PI / 2 - 0.2}><coneGeometry args={[1.5, 1, 4, 1, true]} /><meshBasicMaterial color="#fdf6e0" side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
}

/** Two soft beams that ride along with the bus. */
function BusLights() {
  const ref = useRef<THREE.Group>(null!);
  const beam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe7b0", map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#777"); g.addColorStop(0.9, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);
  const pool = useMemo(() => canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  useStage(4, () => { ref.current.position.x = live.pose.x - (legX() + 10); });
  return (
    <group ref={ref}>
      {[0.66, -0.66].map((z) => <mesh key={z} material={beam} position={[4.6, 0.8, z]} rotation-z={Math.PI / 2}><coneGeometry args={[0.95, 4.6, 24, 1, true]} /></mesh>)}
      <mesh position={[4.8, 0.03, 0]} rotation-x={-Math.PI / 2} scale={[1.7, 1, 1]}><circleGeometry args={[2.1, 32]} /><meshBasicMaterial map={pool} color="#ffdf9a" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <mesh position={[2.42, 0.84, 0.66]} rotation-y={Math.PI / 2}><circleGeometry args={[0.17, 16]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>
      <mesh position={[2.42, 0.84, -0.66]} rotation-y={Math.PI / 2}><circleGeometry args={[0.17, 16]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>
    </group>
  );
}
const legX = () => legAt(4).x;
