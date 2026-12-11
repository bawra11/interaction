"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { live, useStage } from "../live";
import { focusAt, zoomAt } from "../lens";
import { canvasTexture, displayFont, paint, pageFont } from "../materials";
import { Ball, Box, CHROME, DARK, Disc, GREY, Hoop, Pipe, Rod, RUBBER, STEEL } from "../rides/kit";

/** Words bent round a circle, for engraving. */
function ringOfWords(words: string, size: number, r: number, start: number, step: number) {
  return canvasTexture(1024, 1024, (c) => {
    c.fillStyle = "#17171a"; c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#ffffff"; c.font = `700 ${size}px ${pageFont()}`; c.textAlign = "center"; c.textBaseline = "middle";
    [...words].forEach((letter, i) => { c.save(); c.translate(512, 512); c.rotate(start + i * step); c.fillText(letter, 0, -r); c.restore(); });
  });
}
const SCALE = ["27", "35", "50", "85", "135", "200", "300", "500", "810"];
const WHITE = new THREE.Color("#ffffff");
const GLOW = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false });
const STRAP: [number, number, number][] = [[2.35, 0.8, 0], [3, 0.2, 0.5], [3.1, -1.4, 0.9], [2.5, -2.9, 1], [1.6, -3.3, 1.2]];
const STRAP2: [number, number, number][] = [[-2.35, 0.8, 0], [-2.9, 0.4, 0.4], [-3.1, -1, 0.8], [-2.7, -2.5, 1], [-3.2, -3.3, 1.3]];

/** A superzoom with nothing left out: telescoping barrel, seven-bladed iris, coated glass, dials, flash and a strap that gets in the way. */
export function Superzoom({ flash, colour }: { flash: React.RefObject<THREE.MeshBasicMaterial | null>; colour: string }) {
  const ring = useRef<THREE.Group>(null!), mid = useRef<THREE.Group>(null!), front = useRef<THREE.Group>(null!), hole = useRef<THREE.Mesh>(null!), blades = useRef<THREE.Group>(null!);
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: colour, roughness: 0.5 }), [colour]), trim = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(colour).lerp(WHITE, 0.17), roughness: 0.35 }), [colour]), red = paint("#d7263d", 0.4), glass = paint("#0b1120", 0.05);
  const art = useMemo(() => ({
    rim: ringOfWords("30x OPTICAL ZOOM  ·  27-810 mm  ·  f/2.8-5.6  ·  MADE FOR SHOWING OFF  ·  ", 62, 446, 0, (Math.PI * 2) / 75),
    dial: ringOfWords("PASMB11", 190, 350, 0, (Math.PI * 2) / 7),
    scale: canvasTexture(2048, 96, (c) => { c.fillStyle = "#17171a"; c.fillRect(0, 0, 2048, 96); c.fillStyle = "#fff"; c.font = `700 58px ${pageFont()}`; c.textAlign = "center"; for (let k = 0; k < 2; k++) SCALE.forEach((mm, i) => { const x = k * 1024 + 60 + i * 113; c.fillText(mm, x, 62); c.fillRect(x - 2, 72, 4, 24); }); }),
    leather: canvasTexture(128, 128, (c) => { c.fillStyle = "#232326"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? "#2d2d31" : "#1a1a1c"; c.fillRect((i * 53) % 128, (i * 97) % 128, 3, 3); } }),
    badge: canvasTexture(256, 64, (c) => { c.fillStyle = "#fff"; c.font = `46px ${displayFont()}`; c.textAlign = "center"; c.fillText("bWr", 128, 50); }),
  }), []);
  const grips = useMemo(() => Array.from({ length: 44 }, (_, i) => (i / 44) * Math.PI * 2), []);

  useStage(3, (local) => {
    const zoom = zoomAt(local);
    mid.current.position.z = zoom * 0.75;
    front.current.position.z = zoom * 1.55;
    ring.current.rotation.z = zoom * 1.7;
    // Tiny hole, huge everything-in-focus; wide open, only one thing sharp.
    const open = 0.5 + 0.42 * focusAt(local);
    hole.current.scale.setScalar(open);
    blades.current.rotation.z = open * 2;
  });

  return (
    <group>
      <Box size={[4.6, 1.8, 1.7]} r={0.14} at={[0, -0.45, 0]} m={skin} />
      <Box size={[4.6, 0.95, 1.6]} r={0.22} at={[0, 0.85, 0]} m={trim} />
      <mesh position={[0, -0.45, 0.856]}><planeGeometry args={[4.2, 1.5]} /><meshStandardMaterial map={art.leather} roughness={0.95} /></mesh>
      <Box size={[1.15, 2.7, 1.5]} r={0.5} at={[-1.95, -0.1, 0.5]} m={RUBBER} />
      {[0.5, 0.1, -0.3, -0.7].map((y) => <Box key={y} size={[0.9, 0.05, 0.06]} r={0.02} at={[-1.95, y, 1.25]} m={GREY} />)}
      {/* the hump, the shoe and the pop-up flash */}
      <Box size={[1.9, 0.85, 1.5]} r={0.26} at={[0.55, 1.55, 0]} m={trim} />
      <mesh position={[0.55, 1.5, 0.76]}><planeGeometry args={[0.9, 0.22]} /><meshBasicMaterial map={art.badge} transparent /></mesh>
      {[-0.2, 0.2].map((x) => <Box key={x} size={[0.1, 0.12, 0.7]} r={0.02} at={[0.55 + x, 2.03, -0.3]} m={CHROME} />)}
      {[-0.55, 0.55].map((x) => <Rod key={x} a={[0.55 + x, 1.85, 0.1]} b={[0.55 + x, 2.5, 0.5]} r={0.05} m={STEEL} />)}
      <Box size={[1.5, 0.5, 0.4]} r={0.1} at={[0.55, 2.6, 0.55]} m={skin} />
      <mesh position={[0.55, 2.6, 0.76]}><planeGeometry args={[1.25, 0.32]} /><meshBasicMaterial ref={flash} color="#c9ccd4" /></mesh>
      {/* dials and buttons */}
      <group position={[-0.85, 1.44, 0]}>
        <mesh material={DARK}><cylinderGeometry args={[0.46, 0.46, 0.3, 30]} /></mesh>
        {grips.filter((_, i) => i % 2).map((a) => <mesh key={a} material={GREY} position={[Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46]} rotation-y={-a}><boxGeometry args={[0.04, 0.28, 0.06]} /></mesh>)}
        <mesh position-y={0.156} rotation-x={-Math.PI / 2}><circleGeometry args={[0.44, 30]} /><meshBasicMaterial map={art.dial} /></mesh>
      </group>
      <group position={[-1.95, 1.4, 0.65]} rotation-x={0.35}>
        <mesh material={CHROME}><cylinderGeometry args={[0.36, 0.38, 0.14, 26]} /></mesh>
        <mesh material={DARK} position-y={0.12}><cylinderGeometry args={[0.2, 0.22, 0.16, 22]} /></mesh>
        <Box size={[0.12, 0.12, 0.34]} r={0.04} at={[0.1, 0.05, 0.42]} m={CHROME} />
      </group>
      <Disc r={0.3} w={0.16} facing="x" at={[2.32, 0.95, 0.1]} m={GREY} />
      <Ball r={0.11} at={[-0.95, 0.85, 0.82]} m={red} />
      <Strap />

      <group position={[0.55, -0.1, 0.8]}>
        <Disc r={1.46} w={0.14} at={[0, 0, 0.1]} m={CHROME} />
        <group ref={ring}>
          <Disc r={1.34} w={0.95} at={[0, 0, 0.62]} m={DARK} />
          {grips.map((a) => <mesh key={a} material={RUBBER} position={[Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0.42]} rotation-z={a}><boxGeometry args={[0.09, 0.11, 0.42]} /></mesh>)}
          <mesh rotation-x={-Math.PI / 2} position-z={0.86}><cylinderGeometry args={[1.355, 1.355, 0.36, 60, 1, true]} /><meshBasicMaterial map={art.scale} /></mesh>
        </group>
        <Hoop r={1.33} tube={0.045} at={[0, 0, 1.1]} m={red} />
        <group ref={mid}>
          <Disc r={1.18} w={1.1} at={[0, 0, 0.62]} m={skin} />
          <Hoop r={1.17} tube={0.03} at={[0, 0, 1.17]} m={CHROME} />
          <group ref={front}>
            <mesh material={trim} rotation-x={Math.PI / 2} position-z={0.72}><cylinderGeometry args={[1.04, 1.04, 1.3, 44, 1, true]} /></mesh>
            <mesh position-z={1.36}><ringGeometry args={[0.74, 1.04, 60]} /><meshBasicMaterial map={art.rim} /></mesh>
            <mesh rotation-x={Math.PI / 2} position-z={1.06}><cylinderGeometry args={[0.74, 0.56, 0.6, 44, 1, true]} /><meshStandardMaterial color="#101012" side={THREE.BackSide} /></mesh>
            {/* seven blades round a seven-sided hole */}
            <mesh material={DARK} position-z={0.82}><circleGeometry args={[0.74, 40]} /></mesh>
            <group ref={blades} position-z={0.83}>{Array.from({ length: 7 }, (_, i) => (i * Math.PI * 2) / 7).map((a) => <mesh key={a} material={GREY} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]} rotation-z={a + 0.9}><planeGeometry args={[0.5, 0.025]} /></mesh>)}</group>
            <mesh ref={hole} material={glass} position-z={0.84}><circleGeometry args={[0.62, 7]} /></mesh>
            {/* coated glass: one hard highlight, two ghosts of it */}
            <mesh position-z={1.2} scale-z={0.3}><sphereGeometry args={[0.73, 32, 20]} /><meshStandardMaterial color="#8fa6d6" roughness={0.02} transparent opacity={0.16} depthWrite={false} /></mesh>
            {[[-0.26, 0.3, 0.17, 1], [0.2, -0.24, 0.1, 0.5], [0.32, -0.38, 0.05, 0.5]].map(([x, y, r]) => <mesh key={x} material={GLOW} position={[x, y, 1.45]} rotation-z={0.6} scale={[1.6, 0.7, 1]}><circleGeometry args={[r, 20]} /></mesh>)}
          </group>
        </group>
      </group>

      <Tripod />
    </group>
  );
}

/** Three legs, a head and a handle. */
export function Tripod() {
  return (
    <>
      <Disc r={0.5} w={0.3} at={[0, -1.5, 0]} m={STEEL} /><Box size={[1.1, 0.16, 0.9]} at={[0, -1.4, 0]} m={GREY} />
      <Rod a={[0.2, -1.6, -0.2]} b={[1.6, -2, -1.4]} r={0.06} m={STEEL} />
      {([[-1.1, 0.9], [0.1, -1.4], [1.3, 0.9]] as const).map(([x, z]) => <group key={x}><Rod a={[x * 0.2, -1.6, z * 0.2]} b={[x * 0.75, -2.7, z * 0.75]} r={0.13} m={DARK} /><Rod a={[x * 0.7, -2.6, z * 0.7]} b={[x, -3.4, z]} r={0.08} m={CHROME} /></group>)}
    </>
  );
}

/** Red, so that black and white can't have it. */
export function Strap() {
  const red = paint("#d7263d", 0.4);
  return <>{[2.35, -2.35].map((x) => <Hoop key={x} r={0.16} tube={0.035} at={[x, 0.85, 0]} turn={[0, Math.PI / 2, 0]} m={CHROME} />)}<Pipe through={STRAP} r={0.1} m={red} /><Pipe through={STRAP2} r={0.1} m={red} /></>;
}
