"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { Lamp } from "../Lamps";
import { live, onAct, onRewind, say, useStage } from "../live";
import { canvasTexture, pageFont, paint } from "../materials";

const COUNT = 200;
const spot = (i: number) => { const row = Math.floor(i / 20); return [-6.4 + (i % 20) * 1.6 + (row % 2) * 0.8, 2.1 + ((i * 29) % 7) * 0.07, -3.6 - row * 2.3] as const; };
/** Only windmills in plain sight get sick. */
const SICK = [24, 43, 27, 8, 45, 6, 47, 22];
const WELL = new THREE.Color("#3fe0c5"), ILL = new THREE.Color("#ff3347");
const WRONG = ["That one is healthy. It would like that in writing.", "No. Look for the one with the confidence of a first-time founder.", "Also wrong. My model is being very professional about this."];
const RIGHT = ["Correct. The model trained for three weeks. I won't mention it.", "Again. Once is luck, twice is a conference talk.", "Fine, you're good. So is my contract."];

/** Two hundred windmills made of data. One is about to fail, and spins like it. */
export function Windmills() {
  const towers = useRef<THREE.InstancedMesh>(null!);
  const blades = useRef<THREE.InstancedMesh>(null!);
  const hits = useRef<THREE.InstancedMesh>(null!);
  const alarm = useRef<THREE.Group>(null!);
  const game = useRef({ round: 0, shown: false, right: 0, wrong: 0, nextAt: 0 });
  const angle = useMemo(() => Float32Array.from({ length: COUNT }, (_, i) => i * 1.7), []);
  const fan = useMemo(() => mergeGeometries([0, 1, 2].map((k) => new THREE.BoxGeometry(0.13, 0.95, 0.04).translate(0, 0.52, 0).rotateZ((k * Math.PI * 2) / 3))), []);
  const sheet = useMemo(() => canvasTexture(560, 394, (c) => {
    c.fillStyle = "#06292a"; c.fillRect(0, 0, 560, 394); c.fillStyle = "#14784f"; c.fillRect(0, 0, 560, 62);
    c.fillStyle = "#ffffff"; c.font = `700 32px ${pageFont()}`; c.textBaseline = "middle"; c.fillText("Excel: wind_final_v11.xlsx", 18, 33);
    [["MILL", "WOBBLE", "VERDICT"], ["41", "0.2", "FINE"], ["42", "0.3", "FINE"], ["43", "9.7", "=PANIC()"], ["44", "0.1", "SMUG"]].forEach((row, y) => row.forEach((cell, x) => { const left = [0, 130, 320][x], bad = y === 3; c.fillStyle = bad ? "#5c1220" : y % 2 ? "#0b3a3a" : "#06292a"; c.fillRect(left, 66 + y * 66, [128, 188, 240][x], 63); c.fillStyle = bad ? "#ff8f9b" : y ? "#8ff5e0" : "#f9c80e"; c.fillText(cell, left + 16, 99 + y * 66); }));
    c.strokeStyle = "#45ff9a"; c.lineWidth = 6; c.strokeRect(320, 264, 237, 63);
  }), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  const sick = () => SICK[game.current.round % SICK.length];

  useLayoutEffect(() => {
    for (let i = 0; i < COUNT; i++) {
      const [x, y, z] = spot(i);
      o.rotation.set(0, 0, 0);
      o.position.set(x, y / 2, z); o.scale.set(1, y, 1); o.updateMatrix();
      towers.current.setMatrixAt(i, o.matrix); hits.current.setMatrixAt(i, o.matrix);
      blades.current.setColorAt(i, WELL);
    }
    o.scale.setScalar(1);
    towers.current.instanceMatrix.needsUpdate = hits.current.instanceMatrix.needsUpdate = true;
    hits.current.computeBoundingSphere();
  }, [o]);

  const reveal = () => {
    game.current.shown = true;
    const [x, y, z] = spot(sick());
    alarm.current.position.set(x, y, z);
  };
  useEffect(() => onAct(7, () => {
    if (game.current.shown) { nextRound(); return; }
    reveal();
    say(7, `Number ${sick()}. It has eleven days left, and nobody has told it.`);
  }));
  useEffect(() => onRewind(7, () => { game.current.shown = false; }), []);
  const nextRound = () => { game.current.round += 1; game.current.shown = false; say(7, "Another one is failing. It says it's fine. You know how that goes."); };

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const g = game.current;
    if (g.shown) { nextRound(); return; }
    if (e.instanceId === sick()) { reveal(); say(7, RIGHT[g.right++ % RIGHT.length]); }
    else say(7, WRONG[g.wrong++ % WRONG.length]);
  };

  useStage(7, (local, dt, t) => {
    // Past the farm, what light there was is gone: some more, to ride by.
    const by = Math.min(1, live.stretch * 3, Math.max(0, (0.9 - local) / 0.15));
    if (by) { live.fx.sun = 0.7 + 1.1 * by; live.fx.sky = 0.5 + 0.5 * by; }
    const bad = sick(), { shown } = game.current;
    for (let i = 0; i < COUNT; i++) {
      const [x, y, z] = spot(i), ill = i === bad;
      angle[i] -= dt * (ill ? 0.9 + Math.sin(t * 9) * 4 : 2.4 + (i % 5) * 0.12);
      o.position.set(x, y, z + 0.12);
      o.scale.setScalar(ill && shown ? 1.35 : 1);
      o.rotation.set(ill ? Math.sin(t * 13) * 0.14 : 0, 0, angle[i]);
      o.updateMatrix();
      blades.current.setMatrixAt(i, o.matrix);
      blades.current.setColorAt(i, ill && shown ? ILL : WELL);
    }
    blades.current.instanceMatrix.needsUpdate = true;
    if (blades.current.instanceColor) blades.current.instanceColor.needsUpdate = true;
    alarm.current.visible = shown;
    alarm.current.children[0].scale.setScalar(1 + ((t * 0.9) % 1) * 1.4);
  });

  return (
    <group>
      <Cat stop={7} at={[-3.2, 0, 2]} turn={-0.5} />
      <instancedMesh ref={towers} args={[undefined, undefined, COUNT]} frustumCulled={false}><cylinderGeometry args={[0.045, 0.1, 1, 6]} /><meshStandardMaterial color="#1a6b68" roughness={0.6} /></instancedMesh>
      <instancedMesh ref={blades} args={[fan, undefined, COUNT]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={hits} args={[undefined, undefined, COUNT]} onClick={click} frustumCulled={false}><boxGeometry args={[1.5, 1.8, 1]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} /></instancedMesh>
      <group ref={alarm} visible={false}>
        <mesh><torusGeometry args={[1.1, 0.05, 8, 40]} /><meshBasicMaterial color="#ff3347" toneMapped={false} /></mesh>
        <mesh position-y={4}><boxGeometry args={[0.06, 6, 0.06]} /><meshBasicMaterial color="#ff3347" toneMapped={false} /></mesh>
      </group>

      {/* where all of this actually started: a spreadsheet */}
      <group position={[6.1, 2.1, 2.4]} rotation-y={-0.4} scale={0.9}><mesh><planeGeometry args={[4.4, 3.1]} /><meshBasicMaterial map={sheet} toneMapped={false} /></mesh><mesh position={[0, -2, 0]} material={paint("#1a6b68")}><cylinderGeometry args={[0.06, 0.06, 1.2, 8]} /></mesh></group>
      <Hero at={[6.2, 0, -2.6]} turn={-0.6} stop={8} pose="hips" mood="doubt" scale={1.25} />
      <Lamp stop={7} at={[5, 5, 5]} power={90} colour="#b8fff0" reach={22} />

      {/* a rack of servers that has read everything */}
      <group position={[12.6, 1.6, -3.4]}>
        <mesh material={paint("#0e2f33")} castShadow><boxGeometry args={[1.4, 3.2, 2.4]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-0.72, -1.2 + Math.floor(i / 3) * 0.75, -0.7 + (i % 3) * 0.7]}><boxGeometry args={[0.04, 0.12, 0.36]} /><meshBasicMaterial color={i % 4 ? "#3fe0c5" : "#f9c80e"} toneMapped={false} /></mesh>)}
      </group>
    </group>
  );
}
