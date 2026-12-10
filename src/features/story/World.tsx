"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { Bus } from "./Bus";
import { Director } from "./Director";
import { Ground } from "./Ground";
import { live } from "./live";
import { LookPass } from "./LookPass";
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

export default function World({ page, awake, onLost }: { page: React.RefObject<HTMLElement | null>; awake: boolean; onLost: () => void }) {
  return (
    <Canvas
      eventSource={page as React.RefObject<HTMLElement>}
      eventPrefix="client"
      frameloop={awake ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows="percentage"
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ near: 4, far: 160, fov: 30 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; live.dpr = gl.getPixelRatio(); gl.domElement.addEventListener("webglcontextlost", onLost); }}
    >
      <Director />
      <Lights />
      <Ground />
      <Bus />
      <Stages />
      <LookPass />
    </Canvas>
  );
}
