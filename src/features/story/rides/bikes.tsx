import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { useRemix } from "@/features/remix";
import { Hero, type Rig } from "../hero/Hero";
import { seen } from "../hero/reach";
import { NOW } from "../hero/wardrobe";
import { Plate } from "./cars";
import { AMBER, Ball, Box, CHROME, coat, DARK, Disc, GLASS, GOLD, GREY, Hoop, LAMP, loft, Pipe, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";

const BOTH = [1, -1] as const;

/** The working half of the motorcycle. The front wheel stands at x 1.05 and the back one at -1. */
function Frame({ rim, spokes, thick }: { rim: typeof CHROME; spokes: number; thick: number }) {
  return (
    <>
      <Wheel x={1.08} r={0.6} w={0.2} rim={rim} spokes={spokes} thick={thick} /><Wheel x={-0.98} r={0.56} w={0.26} rim={rim} spokes={spokes} thick={thick} />
      {BOTH.map((s) => (
        <group key={s}>
          <Rod a={[1.08, 0.58, s * 0.17]} b={[0.84, 1.12, s * 0.17]} r={0.055} m={DARK} /><Rod a={[0.86, 1.08, s * 0.17]} b={[0.62, 1.62, s * 0.17]} r={0.07} m={GOLD} />
          <Disc r={0.21} w={0.02} at={[1.08, 0.6, s * 0.13]} m={STEEL} /><Box size={[0.1, 0.2, 0.06]} at={[0.96, 0.72, s * 0.16]} m={DARK} />
          <Rod a={[-0.1, 0.62, s * 0.18]} b={[-0.98, 0.56, s * 0.2]} r={0.065} m={DARK} />
          {/* handlebar, grip, hand guard, mirror, lever */}
          <Rod a={[0.6, 1.64, s * 0.1]} b={[0.42, 1.72, s * 0.58]} r={0.03} m={DARK} /><Rod a={[0.44, 1.71, s * 0.46]} b={[0.38, 1.73, s * 0.74]} r={0.05} m={RUBBER} />
          <Pipe through={[[0.4, 1.73, s * 0.76], [0.62, 1.74, s * 0.72], [0.66, 1.72, s * 0.5], [0.56, 1.69, s * 0.34]]} r={0.035} m={DARK} /><Box size={[0.04, 0.16, 0.3]} at={[0.65, 1.73, s * 0.6]} turn={[0, s * 0.2, 0]} m={DARK} />
          <Rod a={[0.5, 1.72, s * 0.5]} b={[0.46, 1.98, s * 0.64]} r={0.018} m={DARK} /><Box size={[0.05, 0.14, 0.22]} at={[0.45, 2.02, s * 0.66]} m={DARK} />
          <Rod a={[0.02, 0.5, s * 0.2]} b={[0.02, 0.5, s * 0.44]} r={0.035} m={RUBBER} />
          <Rod a={[-0.5, 1.12, s * 0.14]} b={[-0.1, 0.62, s * 0.16]} r={0.04} m={DARK} /><Rod a={[0.5, 1.4, s * 0.1]} b={[0.34, 0.62, s * 0.2]} r={0.045} m={DARK} />
          <Ball r={0.06} at={[0.78, 1.36, s * 0.3]} m={AMBER} /><Ball r={0.06} at={[-1.16, 1.1, s * 0.26]} m={AMBER} />
        </group>
      ))}
      {/* sump guard, side stand */}
      <Box size={[0.8, 0.06, 0.36]} at={[0.16, 0.36, 0]} turn={[0, 0, 0.12]} m={STEEL} />
      <Rod a={[-0.1, 0.46, -0.2]} b={[-0.24, 0.02, -0.44]} r={0.03} m={DARK} />
      <Box size={[0.16, 0.3, 0.44]} at={[0.58, 0.98, 0]} turn={[0, 0, 0.3]} m={DARK} />
    </>
  );
}

const Rider = ({ seat, scale, rig, pose }: { seat: [number, number]; scale: number; rig: Rig; pose: "moto" | "pedal" }) => <group name="rider" position={[...seat, 0]}><Hero at={[0, 0, 0]} turn={Math.PI / 2} stop={NOW} pose={pose} scale={scale} rig={rig} /></group>;

const TOUR = { seat: [-0.42, 1.1] as [number, number], scale: 0.66 }, HILL = { seat: [-0.48, 1.325] as [number, number], scale: 0.7 };
const onTour = seen(TOUR.seat, TOUR.scale), onHill = seen(HILL.seat, HILL.scale);
const TOUR_RIG: Rig = { grip: onTour(0.41, 1.75, 0.6), axle: onTour(0.02, 0.52, 0), tread: 0.34 / TOUR.scale, crank: 0, arm: 1.2, leg: 1.5 };
/** The middle of the pedals, and how far round they go. */
const AXLE = [-0.16, 0.5] as const, CRANK = 0.24;
const HILL_RIG: Rig = { grip: onHill(0.525, 1.74, 0.56), axle: onHill(...AXLE, 0), tread: 0.3 / HILL.scale, crank: CRANK / HILL.scale, arm: 1.25, leg: 1.8 };

/** The big one: a beak, a flat twin with its elbows out, and luggage for a war. */
export function Tourer({ driver }: { driver?: boolean }) {
  const white = useMemo(() => coat("#eef1f6"), []), blue = useMemo(() => coat("#2456b8"), []);
  const tank = useMemo(() => loft([[-0.22, 0.17, 1.12, 1.34], [0.1, 0.27, 1.06, 1.5], [0.42, 0.34, 1.04, 1.56], [0.7, 0.24, 1.14, 1.5]], 2.6), []);
  const seat = useMemo(() => loft([[-1.06, 0.14, 1.2, 1.36], [-0.8, 0.2, 1.16, 1.36], [-0.56, 0.19, 1.1, 1.27], [-0.2, 0.17, 1.06, 1.24], [0.0, 0.13, 1.12, 1.28]], 3), []);
  const beak = useMemo(() => loft([[0.55, 0.16, 1.28, 1.42], [0.85, 0.17, 1.2, 1.34], [1.25, 0.11, 1.14, 1.22], [1.5, 0.03, 1.12, 1.15]], 2.6), []);
  return (
    <group scale={1.3}>
      <Frame rim={GOLD} spokes={14} thick={0.05} />
      <mesh geometry={tank} material={white} /><mesh geometry={seat} material={DARK} /><mesh geometry={beak} material={white} />
      {/* the engine, all shoulders */}
      <Box size={[0.74, 0.5, 0.36]} r={0.1} at={[0.12, 0.68, 0]} m={DARK} />
      {BOTH.map((s) => (
        <group key={s}>
          {[0.24, 0.31, 0.38, 0.45].map((z) => <Disc key={z} r={0.2} w={0.035} at={[0.24, 0.62, s * z]} m={STEEL} />)}
          <Disc r={0.17} w={0.3} at={[0.24, 0.62, s * 0.36]} m={GREY} /><Box size={[0.34, 0.3, 0.12]} r={0.06} at={[0.24, 0.62, s * 0.52]} m={GREY} />
          <Pipe through={[[0.36, 0.5, s * 0.44], [0.4, 0.34, s * 0.34], [0.1, 0.3, s * 0.22], [-0.3, 0.36, s * 0.14]]} r={0.045} m={STEEL} />
          <Box size={[0.5, 0.26, 0.05]} r={0.02} at={[0.42, 1.28, s * 0.34]} turn={[0, s * 0.12, 0.35]} m={blue} /><Box size={[0.4, 0.06, 0.05]} r={0.02} at={[0.2, 1.36, s * 0.315]} turn={[0, 0, 0.2]} m={DARK} />
          {/* tin trunks */}
          <Box size={[0.66, 0.5, 0.26]} r={0.05} at={[-0.92, 0.98, s * 0.42]} m={STEEL} /><Box size={[0.68, 0.06, 0.28]} r={0.03} at={[-0.92, 1.21, s * 0.42]} m={DARK} /><Box size={[0.1, 0.08, 0.04]} at={[-0.92, 1.08, s * 0.56]} m={DARK} />
          {[-1.1, -0.74].map((x) => <Box key={x} size={[0.04, 0.4, 0.02]} r={0} at={[x, 0.96, s * 0.555]} m={GREY} />)}
          <Rod a={[-0.5, 1.16, s * 0.14]} b={[-1.2, 1.24, s * 0.14]} r={0.03} m={DARK} />
          <Rod a={[0.02, 0.5, s * 0.44]} b={[-0.1, 0.52, s * 0.44]} r={0.03} m={RUBBER} />
        </group>
      ))}
      <Box size={[0.5, 0.32, 0.6]} r={0.07} at={[-1.16, 1.52, 0]} m={STEEL} /><Box size={[0.52, 0.05, 0.62]} r={0.02} at={[-1.16, 1.6, 0]} m={DARK} />
      {/* face: one cross-eyed lamp, a tall screen */}
      <Box size={[0.14, 0.3, 0.36]} r={0.06} at={[0.84, 1.44, 0]} turn={[0, 0, 0.25]} m={DARK} />
      {BOTH.map((s) => <Box key={s} size={[0.04, 0.3, 0.05]} r={0.02} at={[0.915, 1.43, 0]} turn={[s * 0.8, 0, 0.25]} m={LAMP} />)}
      <Ball r={0.07} squash={[0.5, 1, 1]} at={[0.92, 1.43, 0]} m={LAMP} />
      <Box size={[0.03, 0.56, 0.46]} r={0.015} at={[0.68, 1.86, 0]} turn={[0, 0, 0.42]} m={GLASS} /><Box size={[0.05, 0.16, 0.26]} at={[0.6, 1.68, 0]} turn={[0, 0, 0.5]} m={DARK} />
      <Pipe through={[[-0.3, 0.36, 0.14], [-0.5, 0.5, 0.26], [-0.8, 0.62, 0.28]]} r={0.05} m={STEEL} /><Rod a={[-0.62, 0.56, 0.3]} b={[-1.2, 0.78, 0.32]} r={0.11} m={DARK} /><Rod a={[-1.18, 0.772, 0.32]} b={[-1.24, 0.795, 0.32]} r={0.08} m={CHROME} />
      <Box size={[0.36, 0.05, 0.22]} at={[1.1, 1.22, 0]} turn={[0, 0, -0.06]} m={DARK} />
      <Box size={[0.06, 0.08, 0.26]} at={[-1.34, 1.24, 0]} m={TAIL} /><Rod a={[-1.1, 1.2, 0]} b={[-1.42, 0.92, 0]} r={0.03} m={DARK} /><Plate x={-1.44} y={0.96} w={0.36} back />
      {driver && <Rider {...TOUR} rig={TOUR_RIG} pose="moto" />}
    </group>
  );
}

/** A brake disc with holes in it, the sort people buy for the holes. */
const ROTOR = (() => {
  const bar = (a: number, b: number, angle: number, to: number) => {
    const from = new THREE.Vector2(a * Math.cos(angle), a * Math.sin(angle)), end = new THREE.Vector2(b * Math.cos(to), b * Math.sin(to)), way = end.clone().sub(from);
    return new THREE.BoxGeometry(way.length(), 0.022, 0.014).rotateZ(way.angle()).translate((from.x + end.x) / 2, (from.y + end.y) / 2, 0);
  };
  const turn = Math.PI / 6;
  return mergeGeometries([new THREE.TorusGeometry(0.2, 0.02, 4, 36).scale(1, 1, 0.45), new THREE.TorusGeometry(0.1, 0.018, 4, 24).scale(1, 1, 0.45), ...Array.from({ length: 12 }, (_, i) => bar(0.1, 0.2, i * turn, (i + (i % 2 ? 1 : -1) * 0.8) * turn))].map((g) => g.toNonIndexed()));
})();
/** A spring, wound round a line from the bottom up. */
const COIL = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 73 }, (_, i) => new THREE.Vector3(Math.cos((i / 12) * Math.PI * 2) * 0.07, (i / 72) * 0.26, Math.sin((i / 12) * Math.PI * 2) * 0.07))), 110, 0.016, 6);
const ROTOR_BLUE = coat("#7d93bd", 0.4), STAND = coat("#f9c80e", 0.5), GRIP_END = coat("#27408f", 0.5);

/** The hill bicycle: red frame, a coil where your dignity goes, tyres like a crocodile's back. Engine not included, engine is you. */
export function Climber({ driver }: { driver?: boolean }) {
  const { bus } = useRemix(), frame = useMemo(() => coat(bus.body, 0.35), [bus.body]);
  const crank = useRef<THREE.Group>(null), treads = useRef<(THREE.Mesh | null)[]>([]);
  const rig = useMemo(() => ({ ...HILL_RIG, turning: crank }), []);
  // However the cranks turn, a pedal stays level.
  useFrame(() => treads.current.forEach((t) => { if (t) t.rotation.z = -crank.current!.rotation.z; }));
  const saddle = useMemo(() => loft([[-0.72, 0.13, 1.55, 1.63], [-0.56, 0.14, 1.53, 1.6], [-0.36, 0.06, 1.52, 1.585], [-0.18, 0.035, 1.5, 1.56]], 2.4), []);
  return (
    <group scale={1.3}>
      <Wheel x={1.12} r={0.64} w={0.19} rim={DARK} spokes={16} thick={0.024} knobs open /><Wheel x={-1.04} r={0.64} w={0.2} rim={DARK} spokes={16} thick={0.024} knobs open />
      <mesh geometry={ROTOR} material={ROTOR_BLUE} position={[1.12, 0.64, 0.12]} /><mesh geometry={ROTOR} material={ROTOR_BLUE} position={[-1.04, 0.64, 0.12]} /><mesh geometry={ROTOR} material={STEEL} position={[-1.04, 0.64, -0.12]} scale={0.8} />

      {/* the frame: two fat tubes and one stub, smoothly, as if it had been poured */}
      <Rod a={[0.74, 1.24, 0]} b={[0.64, 1.5, 0]} r={0.085} m={frame} />
      <Pipe through={[[0.68, 1.42, 0], [0.4, 1.34, 0], [0.02, 1.16, 0], [-0.26, 1.06, 0], [-0.38, 1.2, 0]]} r={0.07} m={frame} />
      <Pipe through={[[0.72, 1.32, 0], [0.5, 1.12, 0], [0.16, 0.7, 0], [-0.04, 0.5, 0], [-0.2, 0.5, 0]]} r={0.088} m={frame} />
      <Pipe through={[[-0.26, 1.06, 0], [-0.3, 0.86, 0], [-0.24, 0.62, 0], [-0.16, 0.5, 0]]} r={0.06} m={frame} />
      <Rod a={[-0.36, 1.16, 0]} b={[-0.45, 1.54, 0]} r={0.035} m={DARK} /><mesh geometry={saddle} material={RUBBER} />
      <Box size={[0.36, 0.14, 0.012]} r={0} at={[0.3, 0.9, 0.088]} turn={[0, 0, 0.86]} m={DARK} />
      {BOTH.map((s) => (
        <group key={s}>
          {/* swing arm and its link */}
          <Pipe through={[[-0.22, 0.6, s * 0.07], [-0.5, 0.58, s * 0.13], [-1.04, 0.64, s * 0.16]]} r={0.042} m={frame} /><Pipe through={[[-0.16, 1, s * 0.07], [-0.42, 0.98, s * 0.11], [-0.76, 0.8, s * 0.15], [-1.04, 0.64, s * 0.16]]} r={0.038} m={frame} />
          <Rod a={[-0.02, 1.02, s * 0.075]} b={[-0.36, 0.99, s * 0.085]} r={0.05} m={frame} /><Disc r={0.05} w={0.04} at={[-0.28, 1, s * 0.12]} m={GREY} /><Disc r={0.055} w={0.05} at={[-0.22, 0.6, s * 0.1]} m={GREY} /><Disc r={0.05} w={0.05} at={[-1.04, 0.64, s * 0.19]} m={DARK} />
          {/* fork: thin legs sliding into fat ones */}
          <Rod a={[0.7, 1.46, s * 0.15]} b={[0.9, 1.04, s * 0.15]} r={0.045} m={GREY} /><Rod a={[0.87, 1.12, s * 0.15]} b={[1.12, 0.6, s * 0.15]} r={0.062} m={DARK} /><Rod a={[0.885, 1.1, s * 0.15]} b={[0.865, 1.14, s * 0.15]} r={0.072} m={RUBBER} />
          <Rod a={[1.12, 0.64, s * 0.12]} b={[1.12, 0.64, s * 0.22]} r={0.05} m={DARK} />
          {/* handlebar, brake lever, grip and its blue end */}
          <Pipe through={[[0.62, 1.62, 0], [0.62, 1.63, s * 0.12], [0.58, 1.7, s * 0.3], [0.5, 1.7, s * 0.66]]} r={0.028} m={DARK} /><Rod a={[0.548, 1.7, s * 0.44]} b={[0.5, 1.7, s * 0.68]} r={0.048} m={RUBBER} /><Rod a={[0.502, 1.7, s * 0.67]} b={[0.496, 1.7, s * 0.7]} r={0.05} m={GRIP_END} />
          <Box size={[0.07, 0.06, 0.1]} r={0.02} at={[0.6, 1.69, s * 0.38]} m={DARK} /><Rod a={[0.63, 1.68, s * 0.38]} b={[0.6, 1.64, s * 0.6]} r={0.016} m={STEEL} />
        </group>
      ))}
      <Box size={[0.1, 0.07, 0.4]} r={0.03} at={[0.72, 1.44, 0]} turn={[0, 0, -0.45]} m={DARK} /><Box size={[0.12, 0.08, 0.4]} r={0.03} at={[0.81, 1.22, 0]} turn={[0, 0, -0.45]} m={DARK} /><Pipe through={[[0.92, 1.06, -0.15], [0.98, 1.2, -0.1], [0.98, 1.2, 0.1], [0.92, 1.06, 0.15]]} r={0.045} m={DARK} />
      <Rod a={[0.63, 1.5, 0]} b={[0.61, 1.6, 0]} r={0.06} m={DARK} /><Box size={[0.1, 0.1, 0.12]} r={0.03} at={[0.62, 1.62, 0]} m={DARK} />
      {/* the shock: half of it black, half of it spring */}
      <Rod a={[-0.04, 1.02, 0]} b={[-0.06, 0.82, 0]} r={0.07} m={DARK} /><Rod a={[-0.06, 0.84, 0]} b={[-0.1, 0.56, 0]} r={0.025} m={CHROME} /><mesh geometry={COIL} material={DARK} position={[-0.1, 0.57, 0]} rotation-z={-0.14} />
      {/* chain, and the gears it gave up on */}
      {/* Ride turns this; the rider's feet follow. It rests with one pedal a little down. */}
      <group ref={crank} name="crank" position={[...AXLE, 0]} rotation-z={-0.4}>
        <Disc r={0.14} w={0.03} at={[0, 0, -0.12]} m={GREY} />
        {[0, 1, 2].map((i) => <Box key={i} size={[0.3, 0.03, 0.035]} r={0} at={[0, 0, -0.12]} turn={[0, 0, (i * Math.PI) / 3]} m={CHROME} />)}
        {BOTH.map((s, i) => <group key={s}><Rod a={[0, 0, s * 0.15]} b={[s * CRANK, 0, s * 0.19]} r={0.034} m={DARK} /><mesh ref={(m) => { treads.current[i] = m; }} position={[s * CRANK, 0, s * 0.3]} material={RUBBER} castShadow><boxGeometry args={[0.2, 0.05, 0.17]} /></mesh></group>)}
      </group>
      <Disc r={0.12} w={0.05} at={[-1.04, 0.64, -0.1]} m={GREY} /><Rod a={[-0.16, 0.64, -0.12]} b={[-1.04, 0.75, -0.1]} r={0.014} m={DARK} /><Rod a={[-0.16, 0.36, -0.12]} b={[-1.04, 0.53, -0.1]} r={0.014} m={DARK} />
      {driver ? <Rider {...HILL} rig={rig} pose="pedal" /> : (
        // Somebody has to hold it up.
        <group position={[-1.04, 0, 0]}>{BOTH.map((s) => <group key={s}><Rod a={[-0.46, 0.06, s * 0.17]} b={[0.46, 0.06, s * 0.17]} r={0.05} m={STAND} /><Rod a={[-0.46, 0.06, s * 0.17]} b={[0.04, 0.42, s * 0.17]} r={0.05} m={STAND} /><Rod a={[0.04, 0.42, s * 0.17]} b={[0.46, 0.06, s * 0.17]} r={0.05} m={STAND} /></group>)}{[-0.46, 0.46].map((x) => <Rod key={x} a={[x, 0.06, -0.17]} b={[x, 0.06, 0.17]} r={0.05} m={STAND} />)}</group>
      )}
    </group>
  );
}
