"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Director } from "./Director";
import { Ground } from "./Ground";
import { Lamps } from "./Lamps";
import { live } from "./live";
import { LookPass } from "./LookPass";
import { Ride } from "./Ride";
import { Stages } from "./Stage";

function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null!);
  const sky = useRef<THREE.HemisphereLight>(null!);
  useFrame(() => {
    const { x, z } = live.pose;
    sun.current.position.set(x + 9, 20, z + 7);
    sun.current.target.position.set(x, 0, z);
    sun.current.target.updateMatrixWorld();
    sun.current.intensity = live.look.sun;
    sky.current.intensity = live.look.sky;
  });
  return (
    <>
      <hemisphereLight ref={sky} args={["#ffffff", "#b8b4c8", 1]} />
      <directionalLight ref={sun} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-19, 19, 19, -19, 1, 60]} />
      </directionalLight>
    </>
  );
}

/** Tells when the graphics card drops the picture. A canvas that is being thrown away loses it too, on purpose, and that doesn't count. */
function Pulse({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useLayoutEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

/** Sharp, but never more dots than a laptop can redraw smoothly: a huge screen gets bigger dots, not a slower bus. */
const DOTS = 2_800_000;
const sharpest = () => Math.min(devicePixelRatio, 1.75, Math.sqrt(DOTS / (innerWidth * innerHeight)));

export default function World({ page, awake, onLost }: { page: React.RefObject<HTMLElement | null>; awake: boolean; onLost: () => void }) {
  const [sharpness, setSharpness] = useState(sharpest);
  useEffect(() => {
    const resized = () => setSharpness(sharpest());
    addEventListener("resize", resized);
    return () => removeEventListener("resize", resized);
  }, []);
  return (
    <Canvas
      eventSource={page as React.RefObject<HTMLElement>}
      eventPrefix="client"
      frameloop={awake ? "always" : "never"}
      dpr={sharpness}
      shadows="percentage"
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ near: 4, far: 160, fov: 30 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; live.dpr = gl.getPixelRatio(); }}
    >
      <Pulse onLost={onLost} />
      <Director />
      <Lights />
      <Lamps />
      <Ground />
      <Ride />
      <Stages />
      <LookPass />
    </Canvas>
  );
}
