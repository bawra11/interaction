import { useMemo } from "react";
import * as THREE from "three";
import type { Rig } from "../hero/Hero";
import { seen } from "../hero/reach";
import { Frame } from "./bikes";
import { Plate } from "./cars";
import { AMBER, Ball, Box, CHROME, coat, CREAM, DARK, DARK_GLASS, Disc, GLASS, GREY, Hoop, LAMP, LEATHER, loft, Pipe, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";
import { Rider } from "./Rider";
import { usePaint } from "./store";

const BOTH = [1, -1] as const;

const STEP = { seat: [-0.5, 0.94] as [number, number], scale: 0.64 }, onStep = seen(STEP.seat, STEP.scale);
const STEP_RIG: Rig = { grip: onStep(0.34, 1.52, 0.5), axle: onStep(0.16, 0.36, 0), tread: 0.26 / STEP.scale, crank: 0, arm: 1.24, leg: 1.42 };

/** All cheeks. You tilt it to the left before it starts, as you would a pensioner. */
export function Scooter({ driver }: { driver?: boolean }) {
  const paint = usePaint("scooter", 0.35);
  const { cheeks, shield, seat } = useMemo(() => ({
    cheeks: loft([[-1.22, 0.1, 0.52, 0.8], [-1.0, 0.3, 0.42, 0.94], [-0.6, 0.36, 0.4, 0.98], [-0.25, 0.24, 0.42, 0.9], [-0.1, 0.14, 0.44, 0.7]], 2.3),
    shield: loft([[0.44, 0.34, 0.46, 0.8], [0.5, 0.42, 0.44, 1.3], [0.6, 0.3, 0.5, 1.4], [0.72, 0.1, 0.6, 1.36]], 2.4),
    seat: loft([[-1.08, 0.14, 0.94, 1.06], [-0.8, 0.22, 0.94, 1.12], [-0.4, 0.2, 0.94, 1.1], [-0.12, 0.1, 0.92, 1.04]], 2.8),
  }), []);
  return (
    <group scale={1.4}>
      <Wheel x={0.88} r={0.36} w={0.18} rim={CHROME} spokes={5} thick={0.2} /><Wheel x={-0.8} r={0.36} w={0.18} rim={CHROME} spokes={5} thick={0.2} />
      <mesh geometry={cheeks} material={paint} /><mesh geometry={shield} material={paint} /><mesh geometry={seat} material={LEATHER} />
      <Box size={[0.9, 0.07, 0.5]} r={0.03} at={[0.15, 0.4, 0]} m={paint} /><Box size={[0.6, 0.02, 0.34]} r={0.01} at={[0.15, 0.445, 0]} m={DARK} />
      <Rod a={[0.88, 0.36, 0.11]} b={[0.66, 0.86, 0.06]} r={0.045} m={CHROME} /><Rod a={[0.64, 1.2, 0]} b={[0.5, 1.5, 0]} r={0.06} m={paint} />
      <Hoop r={0.42} tube={0.075} at={[0.88, 0.38, 0]} arc={2.1} turn={[0, 0, 0.3]} m={paint} />
      <Box size={[0.24, 0.16, 0.34]} r={0.07} at={[0.52, 1.52, 0]} m={paint} /><Disc r={0.12} w={0.1} facing="x" at={[0.66, 1.53, 0]} m={CHROME} /><Disc r={0.095} w={0.12} facing="x" at={[0.67, 1.53, 0]} m={LAMP} /><Box size={[0.03, 0.3, 0.4]} r={0.015} at={[0.58, 1.74, 0]} turn={[0, 0, 0.4]} m={GLASS} />
      {BOTH.map((s) => (
        <group key={s}>
          <Rod a={[0.5, 1.53, s * 0.14]} b={[0.4, 1.54, s * 0.42]} r={0.03} m={CHROME} /><Rod a={[0.4, 1.54, s * 0.4]} b={[0.34, 1.54, s * 0.62]} r={0.045} m={RUBBER} />
          <Rod a={[0.42, 1.56, s * 0.36]} b={[0.42, 1.78, s * 0.46]} r={0.015} m={CHROME} /><Ball r={0.085} squash={[0.5, 1, 1]} at={[0.42, 1.82, s * 0.47]} m={CHROME} />
          <Hoop r={0.18} tube={0.018} at={[-0.62, 0.7, s * 0.35]} m={CHROME} /><Ball r={0.05} at={[-1.18, 0.82, s * 0.16]} m={AMBER} />
        </group>
      ))}
      <Box size={[0.06, 0.1, 0.16]} r={0.03} at={[-1.23, 0.72, 0]} m={TAIL} /><Plate x={-1.23} y={0.54} w={0.3} back />
      <group position={[-1.14, 1.12, 0]} rotation-y={Math.PI / 2}><Disc r={0.3} w={0.12} m={RUBBER} /><Disc r={0.17} w={0.14} m={CREAM} /></group>
      {driver && <Rider {...STEP} rig={STEP_RIG} pose="moto" />}
    </group>
  );
}

const TUCK = { seat: [-0.62, 1.2] as [number, number], scale: 0.64 }, onTuck = seen(TUCK.seat, TUCK.scale);
const TUCK_RIG: Rig = { grip: onTuck(0.36, 1.46, 0.42), axle: onTuck(-0.38, 0.6, 0), tread: 0.26 / TUCK.scale, crank: 0, arm: 1.3, leg: 1.3 };

/** Mostly nose, then attitude. */
export function Superbike({ driver }: { driver?: boolean }) {
  const paint = usePaint("superbike", 0.22), white = useMemo(() => coat("#f4f5f7"), []);
  const { tank, tail, nose, belly } = useMemo(() => ({
    tank: loft([[-0.34, 0.12, 1.12, 1.24], [-0.05, 0.24, 1.06, 1.44], [0.3, 0.27, 1.06, 1.48], [0.55, 0.2, 1.1, 1.4]], 2.4),
    tail: loft([[-1.42, 0.05, 1.5, 1.56], [-1.15, 0.14, 1.34, 1.54], [-0.8, 0.18, 1.2, 1.42], [-0.5, 0.16, 1.14, 1.32], [-0.3, 0.12, 1.12, 1.26]], 2.6),
    nose: loft([[0.3, 0.3, 0.98, 1.4], [0.62, 0.32, 0.96, 1.5], [0.9, 0.24, 1.0, 1.42], [1.16, 0.12, 1.08, 1.28], [1.28, 0.03, 1.12, 1.18]], 2.3),
    belly: loft([[-0.4, 0.14, 0.32, 0.6], [-0.1, 0.25, 0.26, 0.86], [0.35, 0.28, 0.3, 1.1], [0.62, 0.26, 0.5, 1.1], [0.76, 0.18, 0.7, 1.04]], 2.8),
  }), []);
  return (
    <group scale={1.3}>
      <Wheel x={1.06} r={0.58} w={0.22} wall={0.24} rim={GREY} spokes={5} thick={0.1} /><Wheel x={-1.0} r={0.58} w={0.32} wall={0.24} rim={GREY} spokes={5} thick={0.1} />
      <mesh geometry={tank} material={paint} /><mesh geometry={tail} material={paint} /><mesh geometry={nose} material={paint} /><mesh geometry={belly} material={paint} />
      <Box size={[0.46, 0.06, 0.26]} r={0.03} at={[-0.6, 1.36, 0]} turn={[0, 0, -0.08]} m={DARK} /><Box size={[0.5, 0.5, 0.4]} r={0.1} at={[0.1, 0.74, 0]} m={DARK} />
      <Box size={[0.03, 0.36, 0.34]} r={0.015} at={[0.8, 1.58, 0]} turn={[0, 0, 0.95]} m={GLASS} />
      {BOTH.map((s) => (
        <group key={s}>
          <Rod a={[1.06, 0.58, s * 0.16]} b={[0.66, 1.28, s * 0.16]} r={0.055} m={STEEL} /><Disc r={0.24} w={0.02} at={[1.06, 0.58, s * 0.13]} m={STEEL} />
          <Rod a={[-0.1, 0.62, s * 0.19]} b={[-1.0, 0.58, s * 0.22]} r={0.07} m={GREY} />
          <Box size={[0.6, 0.09, 0.02]} r={0.01} at={[0.2, 0.86, s * 0.275]} turn={[0, 0, 0.6]} m={white} /><Box size={[0.4, 0.06, 0.02]} r={0.01} at={[0.05, 0.7, s * 0.27]} turn={[0, 0, 0.6]} m={white} />
          <Box size={[0.2, 0.06, 0.14]} r={0.03} at={[1.1, 1.24, s * 0.12]} turn={[0, -s * 0.5, 0.3]} m={LAMP} />
          <Rod a={[0.5, 1.42, s * 0.16]} b={[0.36, 1.44, s * 0.5]} r={0.045} m={RUBBER} /><Rod a={[0.62, 1.48, s * 0.26]} b={[0.6, 1.66, s * 0.44]} r={0.015} m={DARK} /><Box size={[0.05, 0.08, 0.18]} r={0.03} at={[0.6, 1.68, s * 0.48]} m={paint} />
          <Rod a={[-0.38, 0.58, s * 0.18]} b={[-0.38, 0.58, s * 0.38]} r={0.03} m={DARK} />
          <Rod a={[-0.5, 0.62, s * 0.22]} b={[-1.24, 0.92, s * 0.3]} r={0.085} m={DARK} /><Rod a={[-1.22, 0.91, s * 0.3]} b={[-1.27, 0.93, s * 0.3]} r={0.065} m={CHROME} />
          <Box size={[0.5, 0.02, 0.3]} r={0.01} at={[0.78, 1.02, s * 0.36]} turn={[s * 0.2, 0, -0.1]} m={DARK} />
        </group>
      ))}
      <Hoop r={0.66} tube={0.06} at={[1.06, 0.58, 0]} arc={1.2} turn={[0, 0, 1.2]} m={paint} /><Box size={[0.08, 0.05, 0.16]} r={0.02} at={[-1.44, 1.52, 0]} m={TAIL} /><Plate x={-1.42} y={1.16} w={0.28} back />
      {driver && <Rider {...TUCK} rig={TUCK_RIG} pose="pedal" />}
    </group>
  );
}

const CALM = { seat: [-0.42, 1.14] as [number, number], scale: 0.66 }, onCalm = seen(CALM.seat, CALM.scale);
const CALM_RIG: Rig = { grip: onCalm(0.41, 1.75, 0.6), axle: onCalm(0.02, 0.52, 0), tread: 0.34 / CALM.scale, crank: 0, arm: 1.2, leg: 1.5 };

/** A motorbike that could not travel without its friend. */
export function Sidecar({ driver }: { driver?: boolean }) {
  const paint = usePaint("sidecar", 0.45);
  const { tank, tub, mouth } = useMemo(() => ({
    tank: loft([[-0.24, 0.13, 1.1, 1.3], [0.05, 0.24, 1.06, 1.46], [0.4, 0.26, 1.08, 1.5], [0.6, 0.16, 1.16, 1.42]], 2.1),
    tub: loft([[-1.0, 0.1, 0.62, 0.8], [-0.86, 0.34, 0.42, 1.02], [-0.3, 0.42, 0.36, 1.08], [0.3, 0.4, 0.36, 1.02], [0.8, 0.28, 0.42, 0.88], [1.15, 0.06, 0.58, 0.7]], 2.4),
    mouth: loft([[-0.62, 0.2, 1.0, 1.1], [-0.4, 0.32, 1.0, 1.12], [0.1, 0.3, 1.0, 1.09], [0.3, 0.16, 0.96, 1.05]], 2.2),
  }), []);
  return (
    <group scale={1.3} position-z={-0.6}>
      <Frame rim={CHROME} spokes={14} thick={0.04} />
      <mesh geometry={tank} material={paint} /><Box size={[0.6, 0.48, 0.34]} r={0.12} at={[0.1, 0.72, 0]} m={STEEL} /><Box size={[0.46, 0.12, 0.34]} r={0.06} at={[-0.42, 1.24, 0]} m={LEATHER} /><Box size={[0.36, 0.1, 0.3]} r={0.05} at={[-0.92, 1.24, 0]} m={LEATHER} />
      <Hoop r={0.66} tube={0.07} at={[1.08, 0.6, 0]} arc={1.9} turn={[0, 0, 0.8]} m={paint} /><Hoop r={0.64} tube={0.08} at={[-0.98, 0.56, 0]} arc={2.2} turn={[0, 0, 0.8]} m={paint} />
      <Ball r={0.2} squash={[0.9, 1, 1]} at={[0.82, 1.42, 0]} m={paint} /><Disc r={0.18} w={0.06} facing="x" at={[0.95, 1.42, 0]} m={CHROME} /><Disc r={0.15} w={0.08} facing="x" at={[0.955, 1.42, 0]} m={LAMP} />
      <Pipe through={[[0.2, 0.5, -0.2], [0, 0.4, -0.28], [-0.5, 0.42, -0.3], [-1.3, 0.5, -0.3]]} r={0.06} m={CHROME} /><Box size={[0.06, 0.1, 0.2]} at={[-1.3, 1.2, 0]} m={TAIL} /><Plate x={-1.34} y={1.0} w={0.34} back />
      {/* the friend */}
      <group position={[0, 0, 0.98]}>
        <mesh geometry={tub} material={paint} /><mesh geometry={mouth} material={DARK} /><Hoop r={0.36} tube={0.04} at={[-0.18, 1.1, 0]} turn={[Math.PI / 2, 0, 0]} m={CHROME} /><Box size={[0.03, 0.3, 0.56]} r={0.015} at={[0.34, 1.22, 0]} turn={[0, 0, 0.5]} m={GLASS} /><Box size={[0.2, 0.36, 0.5]} r={0.08} at={[-0.5, 1.18, 0]} turn={[0, 0, 0.2]} m={LEATHER} />
        <Box size={[1.5, 0.05, 0.02]} r={0.01} at={[-0.1, 0.72, 0.42]} m={CREAM} /><Disc r={0.09} w={0.06} facing="x" at={[0.98, 0.84, 0]} m={LAMP} />
      </group>
      <group position={[-0.98, 1.0, 0.98]} rotation-y={Math.PI / 2}><Disc r={0.34} w={0.14} m={RUBBER} /><Disc r={0.2} w={0.16} m={CHROME} /></group>
      <Wheel x={-0.2} z={1.52} r={0.5} w={0.2} rim={CHROME} spokes={14} thick={0.04} /><Hoop r={0.57} tube={0.07} at={[-0.2, 0.5, 1.52]} arc={Math.PI} m={paint} />
      <Rod a={[0.3, 0.46, 0.1]} b={[0.3, 0.46, 0.7]} r={0.04} m={DARK} /><Rod a={[-0.5, 0.5, 0.1]} b={[-0.5, 0.5, 0.7]} r={0.04} m={DARK} /><Rod a={[0.4, 1.0, 0.1]} b={[0.4, 0.8, 0.66]} r={0.03} m={DARK} />
      <Ball r={0.1} squash={[1, 1, 0.5]} at={[-0.06, 1.18, 1.16]} m={DARK_GLASS} /><Ball r={0.1} squash={[1, 1, 0.5]} at={[-0.06, 1.18, 0.9]} m={DARK_GLASS} />
      {driver && <Rider {...CALM} rig={CALM_RIG} pose="moto" />}
    </group>
  );
}
