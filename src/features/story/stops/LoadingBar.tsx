"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { play } from "@/features/sound";
import { live, onAct, onRewind, say, touched, useStage } from "../live";
import { boardTexture, displayFont, pageFont, paint } from "../materials";

const CW = 1000, CH = 560, COLS = 9, ROWS = 5, WIDE = 11, TALL = 6.2;
const AFTER = ["Fixed. I invoice by the crash.", "It's already broken. Leave it. It's free now."];

/** A page that takes ten seconds to load, until something red takes it personally. */
export function LoadingBar() {
  const pieces = useRef<THREE.Group>(null!);
  const state = useRef({ phase: "waiting" as "waiting" | "ramming" | "smashed" | "rewinding", t: 0, seconds: 0, drawn: "", byHand: false });

  const page = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = CW; el.height = CH;
    const texture = new THREE.CanvasTexture(el);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const geos = Array.from({ length: COLS * ROWS }, (_, i) => {
      const g = new THREE.PlaneGeometry(WIDE / COLS, TALL / ROWS), uv = g.attributes.uv;
      const col = i % COLS, row = Math.floor(i / COLS);
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (col + uv.getX(k)) / COLS, (row + uv.getY(k)) / ROWS);
      return g;
    });
    return { c: el.getContext("2d")!, texture, geos, material: new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false }) };
  }, []);
  const done = useMemo(() => boardTexture("DONE.", "#14784f", "#ffffff", 512, 180), []);
  useEffect(() => () => { page.texture.dispose(); page.material.dispose(); done.dispose(); }, [page, done]);

  const bits = useMemo(() => Array.from({ length: COLS * ROWS }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), s: new THREE.Vector3() })), []);
  const home = (i: number) => new THREE.Vector3(-WIDE / 2 + (WIDE / COLS) * ((i % COLS) + 0.5), 0.5 + (TALL / ROWS) * (Math.floor(i / COLS) + 0.5), 0);
  const reset = () => { bits.forEach((b, i) => { b.p.copy(home(i)); b.r.set(0, 0, 0); b.v.set(0, 0, 0); b.s.set(0, 0, 0); }); state.current = { phase: "waiting", t: 0, seconds: 0, drawn: "", byHand: false }; live.swerve = { turn: 0, out: 0 }; };
  useEffect(() => { reset(); return () => { live.swerve = { turn: 0, out: 0 }; }; }, []);
  // Scroll back and the page puts itself together again. Leave, and it's as if nothing happened.
  useEffect(() => onRewind(8, () => {
    const s = state.current;
    if (live.pose.stop !== 8 || s.phase !== "smashed") { reset(); return; }
    s.phase = "rewinding"; s.t = 0;
    live.swerve = { turn: 0, out: 0 };
  }), []);

  const ram = () => { const s = state.current; if (s.phase === "waiting") { s.phase = "ramming"; s.t = 0; touched(8); } };
  useEffect(() => onAct(8, () => {
    const s = state.current;
    if (s.phase === "waiting") s.byHand = true; else say(8, AFTER[1]);
    ram();
  }), []);

  const drawPage = (seconds: number) => {
    const { c } = page, part = Math.min(0.97, seconds / 10.4);
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, CW, CH);
    c.fillStyle = "#dfe3ea"; c.fillRect(0, 0, CW, 66);
    ["#d7263d", "#f9c80e", "#14784f"].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(40 + i * 40, 33, 12, 0, 7); c.fill(); });
    c.fillStyle = "#ffffff"; c.beginPath(); c.roundRect(180, 14, CW - 220, 38, 19); c.fill();
    c.fillStyle = "#101014"; c.textAlign = "center"; c.font = `72px ${displayFont()}`;
    c.fillText("Loading" + ".".repeat(1 + (Math.floor(seconds * 2) % 3)), CW / 2, 230);
    c.lineWidth = 8; c.strokeStyle = "#101014"; c.strokeRect(150, 290, CW - 300, 84);
    c.fillStyle = "#3f88f5"; c.fillRect(160, 300, (CW - 320) * part, 64);
    c.fillStyle = "#4a4d57"; c.font = `700 40px ${pageFont()}`;
    c.fillText(`${seconds.toFixed(1)} seconds. Please enjoy the bar.`, CW / 2, 460);
    page.texture.needsUpdate = true;
  };

  useStage(8, (local, dt, time) => {
    const s = state.current;
    if (s.phase === "waiting") {
      s.seconds += dt;
      const key = s.seconds.toFixed(1);
      if (key !== s.drawn) { s.drawn = key; drawPage(s.seconds); }
      if (local > 0.52) ram();
    } else if (s.phase === "ramming") {
      s.t += dt;
      const turn = Math.min(1, s.t / 0.3), go = Math.max(0, Math.min(1, (s.t - 0.3) / 0.28));
      live.swerve = { turn: turn * turn * (3 - 2 * turn), out: go * go * 3 };
      if (go >= 1) {
        s.phase = "smashed"; s.t = 0;
        play("crash");
        say(8, s.byHand ? AFTER[0] : "I couldn't watch any longer.");
        bits.forEach((b, i) => {
          const from = new THREE.Vector3(b.p.x, b.p.y - 1.4, 0), far = from.length() + 0.6;
          b.v.set((from.x / far) * 7 + Math.sin(i * 3.1) * 1.5, 4 + (from.y / far) * 5 + (i % 3), -3 - 9 / far + Math.cos(i * 1.7) * 2.5);
          b.s.set(Math.sin(i * 5) * 6, Math.cos(i * 4) * 6, Math.sin(i * 2) * 5);
        });
      }
    } else if (s.phase === "rewinding") {
      s.t += dt;
      const pull = 1 - Math.exp(-dt * 9);
      bits.forEach((b, i) => { b.p.lerp(home(i), pull); b.r.multiplyScalar(1 - pull); });
      if (s.t > 0.7) reset();
    } else {
      s.t += dt;
      const back = Math.max(0, 1 - s.t / 0.9);
      live.swerve = { turn: back, out: 3 * back };
      for (const b of bits) {
        if (b.p.y < 0.08 && b.v.y <= 0) { b.v.multiplyScalar(0.0); b.s.multiplyScalar(0.0); b.p.y = 0.06; b.r.x = -Math.PI / 2; b.r.y = 0; continue; }
        b.v.y -= 16 * dt;
        b.p.addScaledVector(b.v, dt);
        b.r.addScaledVector(b.s, dt);
      }
    }
    pieces.current.children.forEach((m, i) => { const b = bits[i]; m.position.copy(b.p); m.rotation.set(b.r.x, b.r.y, b.r.z); });
    if (s.phase === "waiting") pieces.current.position.x = Math.sin(time * 40) * 0.012;
  });

  return (
    <group>
      <Cat stop={8} at={[2.8, 4, -7.4]} turn={0.2} />
      <group position={[0.6, 0, -4.8]}>
        <group ref={pieces}>{page.geos.map((g, i) => <mesh key={i} geometry={g} material={page.material} position={home(i)} castShadow />)}</group>
        <group position={[0, 0, -2.6]}>
          <mesh position={[0, 2.7, 0]} castShadow><boxGeometry args={[7.2, 2.6, 0.3]} /><meshBasicMaterial map={done} toneMapped={false} /></mesh>
          {[-2.6, 2.6].map((x) => <mesh key={x} material={paint("#3a3d45")} position={[x, 0.7, 0]} castShadow><boxGeometry args={[0.3, 1.4, 0.3]} /></mesh>)}
        </group>
      </group>

      <Hero at={[6.3, 0, -2.2]} turn={-0.35} age={0.86} pose="shrug" scale={1.25} />

      {/* the wall: the close button */}
      <group position={[12.4, 1.5, 0]}>
        <mesh material={paint("#d7263d")} castShadow><boxGeometry args={[1, 3, 3]} /></mesh>
        {[0.785, -0.785].map((r) => <mesh key={r} material={paint("#ffffff")} position-x={-0.52} rotation-x={r}><boxGeometry args={[0.1, 2.4, 0.42]} /></mesh>)}
      </group>
    </group>
  );
}
