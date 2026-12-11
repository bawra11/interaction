"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { HalfFloatType, OrthographicCamera, WebGLRenderTarget, type Group, type Scene, type WebGLRenderer } from "three";
import { live } from "./live";
import { legAt, STAGE } from "./route";
import { SCENES } from "./stops/index";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const spring = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/**
 * Stops fold up out of the page like a pop-up book.
 * The first two are built straight away and the rest one by one while nothing else is going on,
 * so the bus never has to wait for a stop to be built.
 */
export function Stages() {
  const [ready, setReady] = useState(2);
  useFrame(() => { if (live.pose.stop + 2 > ready) setReady(Math.min(SCENES.length, live.pose.stop + 2)); });
  useEffect(() => {
    if (ready >= SCENES.length) return;
    const next = () => setReady((n) => Math.min(SCENES.length, n + 1));
    if (!window.requestIdleCallback) { const id = setTimeout(next, 250); return () => clearTimeout(id); }
    const id = requestIdleCallback(next, { timeout: 1500 });
    return () => cancelIdleCallback(id);
  }, [ready]);
  return SCENES.slice(0, ready).map((Scene, i) => <PopUp key={i} stop={i}><Scene /></PopUp>);
}

function PopUp({ stop, children }: { stop: number; children: React.ReactNode }) {
  const ref = useRef<Group>(null!);
  const { gl, scene } = useThree();
  const leg = legAt(stop);

  useEffect(() => {
    let gone = false;
    const look = () => { if (!gone) drawOnce(gl, scene, ref.current); };
    warm(gl, scene, ref.current).then(look);
    return () => { gone = true; };
  }, [gl, scene]);

  useFrame(() => {
    const { pose } = live;
    let up = 0;
    if (pose.stop === stop) up = (stop === 0 ? 1 : spring(clamp01(pose.local / 0.16))) * (stop === SCENES.length - 1 ? 1 : 1 - smooth(clamp01((pose.local - 0.84) / 0.1)));
    // Left behind on a longer street, it folds away before it slides under the words.
    if (pose.stop === stop) up *= 1 - smooth(clamp01((live.gone - 9) / 7));
    const shown = up > 0.01;
    ref.current.visible = shown;
    // A folded stop can still be tapped by accident, so it waits far below the page.
    ref.current.position.y = shown ? 0 : -500;
    // Longer streets: it is the scene that stays behind, so that nothing further on has to move.
    const far = STAGE - (pose.stop === stop ? live.gone : 0);
    ref.current.position.x = leg.x + Math.cos(leg.heading) * far;
    ref.current.position.z = leg.z - Math.sin(leg.heading) * far;
    ref.current.scale.set(1, Math.max(0.001, up), 1);
  });

  return (
    <group ref={ref} position={[leg.x + Math.cos(leg.heading) * STAGE, 0, leg.z - Math.sin(leg.heading) * STAGE]} rotation-y={leg.heading}>
      {children}
    </group>
  );
}

/** A spare canvas just like LookPass's, so that what is prepared here is exactly what is used there. */
let spare: WebGLRenderTarget | undefined;
const sideways = new OrthographicCamera(-40, 40, 40, -40, -200, 200);

/** Prepares a stop's materials in the background. */
function warm(gl: WebGLRenderer, scene: Scene, stop: Group) {
  spare ??= new WebGLRenderTarget(8, 8, { type: HalfFloatType, samples: 4 });
  const was = gl.getRenderTarget();
  gl.setRenderTarget(spare);
  const done = gl.compileAsync(stop, sideways, scene);
  gl.setRenderTarget(was);
  return done;
}

/** Draws a stop once where nobody can see it, so its shapes and pictures are on the graphics card before the bus gets there. */
function drawOnce(gl: WebGLRenderer, scene: Scene, stop: Group) {
  const { visible, position, scale } = stop, y = position.y, up = scale.y;
  stop.visible = true; position.y = 0; scale.y = 1;
  sideways.position.set(position.x, 5, position.z);
  sideways.updateMatrixWorld();
  const was = gl.getRenderTarget();
  gl.setRenderTarget(spare!);
  gl.render(scene, sideways);
  gl.setRenderTarget(was);
  stop.visible = visible; position.y = y; scale.y = up;
}
