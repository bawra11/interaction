import { useMemo } from "react";
import { Hero } from "../hero/Hero";
import { Plate } from "./cars";
import { AMBER, Ball, Box, CHROME, coat, DARK, Disc, GLASS, GOLD, GREY, Hoop, LAMP, loft, Pipe, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";

const BOTH = [1, -1] as const;

/** What any two tall bikes share. The front wheel stands at x 1.05 and the back one at -1. */
function Frame({ rim, spokes, thick, knobs }: { rim: typeof CHROME; spokes: number; thick: number; knobs?: boolean }) {
  return (
    <>
      <Wheel x={1.08} r={0.6} w={0.2} rim={rim} spokes={spokes} thick={thick} knobs={knobs} /><Wheel x={-0.98} r={0.56} w={0.26} rim={rim} spokes={spokes} thick={thick} knobs={knobs} />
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

const Rider = ({ x, y, lean = 1 }: { x: number; y: number; lean?: number }) => <group position={[x, y, 0]}><Hero at={[0, 0, 0]} turn={Math.PI / 2} age={1} pose="moto" scale={0.66 * lean} /></group>;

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
      {driver && <Rider x={-0.42} y={1.1} />}
    </group>
  );
}

/** The honest one: a round lamp, a steel cage round the tank, and mud already included. */
export function Climber({ driver }: { driver?: boolean }) {
  const sand = useMemo(() => coat("#c8a65a", 0.5), []);
  const tank = useMemo(() => loft([[-0.2, 0.14, 1.14, 1.32], [0.08, 0.23, 1.08, 1.5], [0.4, 0.28, 1.06, 1.56], [0.62, 0.2, 1.16, 1.5]], 2.2), []);
  const seat = useMemo(() => loft([[-1.04, 0.16, 1.2, 1.35], [-0.66, 0.18, 1.14, 1.33], [-0.46, 0.18, 1.07, 1.23], [-0.14, 0.16, 1.05, 1.22], [0.02, 0.12, 1.14, 1.26]], 3), []);
  const fender = useMemo(() => loft([[0.6, 0.1, 1.2, 1.26], [0.95, 0.15, 1.2, 1.28], [1.35, 0.13, 1.1, 1.17], [1.62, 0.07, 0.96, 1.0]], 2.6), []);
  return (
    <group scale={1.3}>
      <Frame rim={CHROME} spokes={18} thick={0.035} knobs />
      <mesh geometry={tank} material={sand} /><mesh geometry={seat} material={DARK} /><mesh geometry={fender} material={sand} />
      {/* two cylinders standing up straight */}
      <Box size={[0.66, 0.36, 0.4]} r={0.1} at={[0.06, 0.56, 0]} m={GREY} />
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} size={[0.36, 0.035, 0.42]} r={0.015} at={[0.2 + i * 0.012, 0.76 + i * 0.062, 0]} turn={[0, 0, -0.15]} m={STEEL} />)}
      <Box size={[0.3, 0.34, 0.36]} r={0.04} at={[0.22, 0.88, 0]} turn={[0, 0, -0.15]} m={DARK} /><Box size={[0.34, 0.1, 0.4]} r={0.04} at={[0.27, 1.08, 0]} turn={[0, 0, -0.15]} m={GREY} />
      {BOTH.map((s) => (
        <group key={s}>
          <Disc r={0.17} w={0.06} at={[-0.02, 0.58, s * 0.21]} m={STEEL} />
          <Pipe through={[[0.4, 0.94, s * 0.1], [0.56, 0.76, s * 0.12], [0.46, 0.4, s * 0.14], [0.1, 0.32, s * 0.16], [-0.3, 0.4, 0.2]]} r={0.04} m={STEEL} />
          {/* the cage */}
          <Pipe through={[[0.2, 1.5, s * 0.3], [0.6, 1.48, s * 0.34], [0.82, 1.28, s * 0.32], [0.66, 1.02, s * 0.34], [0.44, 0.62, s * 0.3]]} r={0.034} m={DARK} /><Rod a={[0.22, 1.5, s * 0.3]} b={[0.66, 1.04, s * 0.34]} r={0.028} m={DARK} />
          <Box size={[0.3, 0.2, 0.03]} r={0.02} at={[-0.3, 1, s * 0.2]} turn={[0, 0, 0.3]} m={sand} />
          {/* canvas bags and their straps */}
          <Box size={[0.56, 0.4, 0.22]} r={0.1} at={[-0.9, 0.98, s * 0.34]} m={CANVAS} />{[-1.04, -0.76].map((x) => <Box key={x} size={[0.06, 0.42, 0.24]} r={0.02} at={[x, 0.98, s * 0.34]} m={LEATHER_STRAP} />)}
          <Rod a={[-0.5, 1.14, s * 0.15]} b={[-1.24, 1.26, s * 0.15]} r={0.03} m={DARK} />
        </group>
      ))}
      {[-0.9, -1.1, -1.24].map((x) => <Rod key={x} a={[x, 1.24, -0.15]} b={[x, 1.24, 0.15]} r={0.025} m={DARK} />)}
      <group position={[-0.98, 1.46, 0]} rotation-x={Math.PI / 2}><mesh material={CANVAS}><capsuleGeometry args={[0.13, 0.5, 6, 16]} /></mesh>{[-0.16, 0.16].map((y) => <mesh key={y} material={LEATHER_STRAP} position-y={y}><cylinderGeometry args={[0.14, 0.14, 0.05, 18]} /></mesh>)}</group>
      <Rod a={[-0.4, 0.5, 0.26]} b={[-0.56, 0.54, 0.27]} r={0.05} m={STEEL} /><Rod a={[-0.5, 0.52, 0.28]} b={[-1.16, 0.74, 0.3]} r={0.1} m={STEEL} /><Rod a={[-1.14, 0.733, 0.3]} b={[-1.2, 0.753, 0.3]} r={0.06} m={RUBBER} />
      {/* face: one round honest lamp and a clear screen */}
      <Disc r={0.19} w={0.2} facing="x" at={[0.84, 1.42, 0]} m={DARK} /><Hoop r={0.18} tube={0.025} at={[0.94, 1.42, 0]} turn={[0, Math.PI / 2, 0]} m={CHROME} /><Disc r={0.16} w={0.06} facing="x" at={[0.93, 1.42, 0]} m={LAMP} />
      <Box size={[0.03, 0.48, 0.4]} r={0.015} at={[0.74, 1.8, 0]} turn={[0, 0, 0.3]} m={GLASS} /><Disc r={0.11} w={0.06} facing="x" at={[0.56, 1.72, 0]} m={DARK} />
      {BOTH.map((s) => <Rod key={s} a={[0.8, 1.56, s * 0.15]} b={[0.66, 2, s * 0.15]} r={0.016} m={DARK} />)}
      <Box size={[0.5, 0.04, 0.22]} at={[1.12, 1.26, 0]} m={DARK} />
      <Disc r={0.08} w={0.05} facing="x" at={[-1.32, 1.16, 0]} m={TAIL} /><Rod a={[-1.1, 1.18, 0]} b={[-1.42, 0.9, 0]} r={0.03} m={DARK} /><Plate x={-1.44} y={0.94} w={0.36} back />
      {driver && <Rider x={-0.36} y={1.08} />}
    </group>
  );
}
const CANVAS = coat("#5d6148", 0.9), LEATHER_STRAP = coat("#6b4226", 0.8);
