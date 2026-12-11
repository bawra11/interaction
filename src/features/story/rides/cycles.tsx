import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Rig } from "../hero/Hero";
import { seen } from "../hero/reach";
import { Ball, Box, CHROME, coat, CREAM, DARK, Disc, GOLD, Hoop, loft, Pipe, Rod, RUBBER, STEEL, Wheel } from "./kit";
import { CRANK, Cranks, Rider } from "./Rider";
import { usePaint } from "./store";

const BOTH = [1, -1] as const;
const saddle = (x: number) => loft([[x - 0.2, 0.12, 1.54, 1.61], [x - 0.08, 0.12, 1.53, 1.6], [x + 0.1, 0.05, 1.52, 1.58], [x + 0.26, 0.03, 1.5, 1.555]], 2.4);

const ROAD = { seat: [-0.5, 1.31] as [number, number], scale: 0.68 }, onRoad = seen(ROAD.seat, ROAD.scale), MIDDLE = [-0.14, 0.52] as const;
const ROAD_RIG: Rig = { grip: onRoad(0.62, 1.6, 0.32), axle: onRoad(...MIDDLE, 0), tread: 0.3 / ROAD.scale, crank: CRANK / ROAD.scale, arm: 1.34, leg: 1.82 };

/** Thin as a promise: two hoops, some string, and somebody in a hurry. */
export function Racer({ driver }: { driver?: boolean }) {
  const frame = usePaint("racer", 0.3), tape = useMemo(() => coat("#f4f5f7", 0.6), []), seat = useMemo(() => saddle(-0.5), []);
  const crank = useRef<THREE.Group>(null), rig = useMemo(() => ({ ...ROAD_RIG, turning: crank }), []);
  return (
    <group scale={1.3}>
      <Wheel x={1.04} r={0.67} w={0.07} wall={0.1} rim={DARK} spokes={20} thick={0.012} open /><Wheel x={-1.04} r={0.67} w={0.07} wall={0.1} rim={DARK} spokes={20} thick={0.012} open />
      <Rod a={[0.56, 1.26, 0]} b={[0.5, 1.5, 0]} r={0.06} m={frame} />
      <Rod a={[0.52, 1.42, 0]} b={[-0.4, 1.36, 0]} r={0.045} m={frame} /><Rod a={[0.55, 1.28, 0]} b={[-0.14, 0.52, 0]} r={0.06} m={frame} /><Rod a={[-0.14, 0.52, 0]} b={[-0.42, 1.4, 0]} r={0.045} m={frame} />
      <Rod a={[-0.42, 1.38, 0]} b={[-0.46, 1.54, 0]} r={0.03} m={DARK} /><mesh geometry={seat} material={RUBBER} />
      {BOTH.map((s) => (
        <group key={s}>
          <Rod a={[-0.14, 0.52, s * 0.05]} b={[-1.04, 0.67, s * 0.09]} r={0.024} m={frame} /><Rod a={[-0.38, 1.26, s * 0.04]} b={[-1.04, 0.67, s * 0.09]} r={0.022} m={frame} />
          <Rod a={[0.57, 1.26, s * 0.06]} b={[1.04, 0.67, s * 0.08]} r={0.032} m={frame} />
          <Pipe through={[[0.52, 1.58, 0], [0.54, 1.6, s * 0.2], [0.66, 1.6, s * 0.28], [0.76, 1.5, s * 0.28], [0.7, 1.36, s * 0.28], [0.54, 1.34, s * 0.28]]} r={0.034} m={tape} />
          <Rod a={[0.7, 1.58, s * 0.28]} b={[0.74, 1.72, s * 0.28]} r={0.035} m={DARK} />
        </group>
      ))}
      <Rod a={[0.5, 1.48, 0]} b={[0.52, 1.58, 0]} r={0.04} m={DARK} />
      <Rod a={[0.1, 0.84, 0]} b={[0.24, 1.0, 0]} r={0.065} m={CREAM} /><Rod a={[0.24, 1.0, 0]} b={[0.28, 1.05, 0]} r={0.035} m={DARK} />
      <Cranks at={MIDDLE} crank={crank} />
      <Disc r={0.11} w={0.05} at={[-1.04, 0.67, -0.07]} m={STEEL} /><Rod a={[-0.14, 0.66, -0.12]} b={[-1.04, 0.77, -0.08]} r={0.013} m={DARK} /><Rod a={[-0.14, 0.38, -0.12]} b={[-1.04, 0.57, -0.08]} r={0.013} m={DARK} />
      {driver && <Rider {...ROAD} rig={rig} pose="pedal" />}
    </group>
  );
}

const CART = { seat: [0.06, 1.31] as [number, number], scale: 0.64 }, onCart = seen(CART.seat, CART.scale), PEDALS = [0.36, 0.5] as const;
const CART_RIG: Rig = { grip: onCart(0.98, 1.74, 0.46), axle: onCart(...PEDALS, 0), tread: 0.3 / CART.scale, crank: CRANK / CART.scale, arm: 1.3, leg: 1.9 };
/** A hood with its back to the wind. */
const HOOD = new THREE.SphereGeometry(0.78, 28, 14, -Math.PI / 2, Math.PI, 0, Math.PI / 2);

/** The front half of a bicycle pulling the back half of a sofa. */
export function Rickshaw({ driver }: { driver?: boolean }) {
  const paint = usePaint("rickshaw", 0.5), seat = useMemo(() => saddle(0.06), []);
  const hood = useMemo(() => { const m = paint.clone(); m.side = THREE.DoubleSide; return m; }, [paint]);
  const crank = useRef<THREE.Group>(null), rig = useMemo(() => ({ ...CART_RIG, turning: crank }), []);
  return (
    <group scale={1.15}>
      <Wheel x={1.5} r={0.6} w={0.12} wall={0.16} rim={CHROME} spokes={16} thick={0.018} open />
      {BOTH.map((s) => <Wheel key={s} x={-1.1} z={s * 0.74} r={0.62} w={0.12} wall={0.16} rim={CHROME} spokes={16} thick={0.018} open />)}
      <Rod a={[1.22, 1.2, 0]} b={[1.14, 1.5, 0]} r={0.06} m={DARK} /><Rod a={[1.2, 1.3, 0]} b={[0.36, 0.5, 0]} r={0.05} m={DARK} /><Rod a={[1.17, 1.4, 0]} b={[0.16, 1.28, 0]} r={0.045} m={DARK} /><Rod a={[0.36, 0.5, 0]} b={[0.1, 1.5, 0]} r={0.045} m={DARK} /><Rod a={[0.2, 1.1, 0]} b={[-0.8, 0.66, 0]} r={0.05} m={DARK} />
      <Rod a={[-1.1, 0.62, -0.74]} b={[-1.1, 0.62, 0.74]} r={0.045} m={STEEL} /><mesh geometry={seat} material={RUBBER} />
      <Hoop r={0.67} tube={0.04} at={[1.5, 0.6, 0]} arc={Math.PI * 0.9} turn={[0, 0, 0.5]} m={paint} /><Ball r={0.09} at={[1.34, 1.36, 0]} m={CHROME} />
      {BOTH.map((s) => (
        <group key={s}>
          <Rod a={[1.2, 1.24, s * 0.09]} b={[1.5, 0.6, s * 0.11]} r={0.03} m={DARK} />
          <Pipe through={[[1.14, 1.56, 0], [1.16, 1.68, s * 0.2], [1.08, 1.72, s * 0.4], [0.92, 1.7, s * 0.5]]} r={0.03} m={CHROME} /><Rod a={[1.0, 1.71, s * 0.45]} b={[0.9, 1.695, s * 0.51]} r={0.045} m={RUBBER} />
          <Box size={[0.74, 0.5, 0.06]} r={0.03} at={[-1.06, 1.36, s * 0.6]} m={paint} /><Hoop r={0.13} tube={0.025} at={[-1.06, 1.36, s * 0.635]} m={GOLD} /><Ball r={0.05} at={[-1.06, 1.36, s * 0.64]} m={GOLD} />
          <Box size={[0.8, 0.06, 0.08]} r={0.03} at={[-1.06, 1.62, s * 0.6]} m={CHROME} />
          <Hoop r={0.68} tube={0.04} at={[-1.1, 0.62, s * 0.74]} arc={Math.PI} m={paint} />
          <Rod a={[-0.5, 0.7, s * 0.4]} b={[-1.1, 0.62, s * 0.4]} r={0.03} m={DARK} />
        </group>
      ))}
      {/* the sofa */}
      <Box size={[0.8, 0.34, 1.16]} r={0.06} at={[-1.06, 1.02, 0]} m={paint} /><Box size={[0.72, 0.16, 1.06]} r={0.07} at={[-1.02, 1.24, 0]} m={CREAM} /><Box size={[0.16, 0.62, 1.1]} r={0.07} at={[-1.42, 1.5, 0]} turn={[0, 0, 0.14]} m={CREAM} />
      <Box size={[0.5, 0.05, 1.0]} r={0.02} at={[-0.46, 0.72, 0]} m={DARK} />
      <mesh geometry={HOOD} material={hood} position={[-0.96, 1.56, 0]} scale={[0.86, 1.2, 0.8]} /><Hoop r={0.62} tube={0.03} at={[-0.96, 1.56, 0]} arc={Math.PI} turn={[0, Math.PI / 2, 0]} m={GOLD} />
      <Cranks at={PEDALS} crank={crank} /><Rod a={[0.36, 0.62, -0.12]} b={[-1.1, 0.7, -0.1]} r={0.013} m={DARK} /><Rod a={[0.36, 0.38, -0.12]} b={[-1.1, 0.54, -0.1]} r={0.013} m={DARK} />
      {driver && <Rider {...CART} rig={rig} pose="pedal" />}
    </group>
  );
}
