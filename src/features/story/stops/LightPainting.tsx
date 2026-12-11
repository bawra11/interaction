"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { live, onRewind, touched } from "../live";

const W = 1600, H = 900;
const LIGHTS = ["#ff4d6d", "#ffd166", "#4dd6ff", "#b67bff", "#7dffb0"];

/** A sheet of film in front of everything. Move the pointer and it paints with light. */
export function LightPainting({ stop, at, turn }: { stop: number; at: [number, number, number]; turn: number }) {
  const drawing = useRef({ x: -1, y: -1, hue: 0 });
  const film = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = W; el.height = H;
    const c = el.getContext("2d")!;
    const texture = new THREE.CanvasTexture(el);
    texture.colorSpace = THREE.SRGBColorSpace;
    // Brighter than anything that is only lit, so that it keeps its colours in black and white too.
    return { c, texture, material: new THREE.MeshBasicMaterial({ map: texture, color: new THREE.Color(2.4, 2.4, 2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false }) };
  }, []);
  useEffect(() => () => { film.texture.dispose(); film.material.dispose(); }, [film]);
  useEffect(() => onRewind(stop, () => { film.c.clearRect(0, 0, W, H); film.texture.needsUpdate = true; }), [film, stop]);

  const draw = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv || live.pose.stop !== stop) return;
    const x = e.uv.x * W, y = (1 - e.uv.y) * H, d = drawing.current, { c } = film;
    const jump = Math.hypot(x - d.x, y - d.y);
    if (d.x >= 0 && jump < 260) {
      touched(stop);
      d.hue += jump / 500;
      c.strokeStyle = c.shadowColor = LIGHTS[Math.floor(d.hue) % LIGHTS.length];
      c.lineCap = "round";
      c.shadowBlur = 20; c.lineWidth = 8;
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(x, y); c.stroke();
      c.strokeStyle = "#ffffff"; c.shadowBlur = 6; c.lineWidth = 3;
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(x, y); c.stroke();
      film.texture.needsUpdate = true;
    }
    d.x = x; d.y = y;
  };

  return (
    <mesh position={at} rotation={[-0.34, turn, 0, "YXZ"]} renderOrder={5} material={film.material} onPointerMove={draw} onPointerLeave={() => { drawing.current.x = -1; }}>
      <planeGeometry args={[30, 17]} />
    </mesh>
  );
}
