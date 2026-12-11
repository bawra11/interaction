import { useMemo } from "react";
import { boardTexture } from "../materials";
import * as THREE from "three";
import { AMBER, Ball, Box, CHROME, CREAM, DARK, Disc, GLASS, GREY, Hoop, LAMP, LEATHER, loft, Pipe, Rod, RUBBER, TAIL, Wheel } from "./kit";
import { Driver, Hatch } from "./Rider";
import { usePaint } from "./store";

const BOTH = [1, -1] as const;

function usePlate() {
  return useMemo(() => [new THREE.MeshBasicMaterial({ map: boardTexture("bWr 11", "#f4f4f4", "#14151d", 256, 72) }), DARK], []);
}
/** A number plate: the easter egg on every ride. */
export function Plate({ x, y, w = 0.62, back }: { x: number; y: number; w?: number; back?: boolean }) {
  const [front, dark] = usePlate();
  return <mesh position={[x, y, 0]} rotation-y={back ? Math.PI : 0} material={[front, dark, dark, dark, dark, dark]}><boxGeometry args={[0.03, w * 0.28, w]} /></mesh>;
}

/** A long bonnet, two seats and no roof. */
export function Roadster({ driver }: { driver?: boolean }) {
  const paint = usePaint("roadster", 0.2);
  const body = useMemo(() => loft([[-2.2, 0.7, 0.5, 0.92], [-2.08, 0.86, 0.36, 1.0], [-1.55, 0.95, 0.28, 1.02], [-0.8, 0.9, 0.25, 0.95], [0.2, 0.89, 0.25, 0.93], [0.9, 0.91, 0.26, 0.92], [1.45, 0.96, 0.28, 0.9], [1.95, 0.88, 0.32, 0.8], [2.22, 0.66, 0.4, 0.66]], 3.4), []);
  const bonnet = useMemo(() => loft([[0.25, 0.5, 0.8, 0.96], [0.9, 0.5, 0.8, 1.0], [1.6, 0.4, 0.7, 0.93], [2.1, 0.24, 0.6, 0.76]], 2.4), []);
  const deck = useMemo(() => loft([[-2.24, 0.62, 0.92, 1.06], [-2.0, 0.74, 0.8, 1.05], [-1.5, 0.66, 0.8, 1.04], [-1.2, 0.5, 0.8, 1.0]], 3), []);
  return (
    <>
      <mesh geometry={body} material={paint} />
      <mesh geometry={bonnet} material={paint} />
      <mesh geometry={deck} material={paint} />
      {/* haunches over the wheels */}
      {BOTH.flatMap((s) => [[1.45, 0.7], [-1.45, 0.76]].map(([x, y]) => <Ball key={`${x}${s}`} r={1} squash={[0.82, 0.2, 0.22]} at={[x, y + 0.13, s * 0.76]} m={paint} />))}
      {BOTH.flatMap((s) => [1.45, -1.45].map((x) => <Disc key={`a${x}${s}`} r={0.5} w={0.1} at={[x, 0.51, s * 0.93]} m={DARK} />))}

      {/* the cabin */}
      <Box size={[1.55, 0.16, 1.5]} r={0.07} at={[-0.45, 0.93, 0]} m={DARK} />
      {BOTH.map((s) => (
        <group key={s} position={[-0.72, 1.02, s * 0.37]}>
          <Box size={[0.5, 0.16, 0.5]} m={LEATHER} /><Box size={[0.18, 0.56, 0.48]} r={0.08} at={[-0.26, 0.2, 0]} turn={[0, 0, 0.2]} m={LEATHER} /><Box size={[0.14, 0.18, 0.28]} r={0.06} at={[-0.34, 0.56, 0]} turn={[0, 0, 0.2]} m={LEATHER} />
          <Hoop r={0.2} tube={0.04} at={[-0.5, 0.28, 0]} turn={[0, Math.PI / 2, 0]} arc={Math.PI} m={CHROME} />
        </group>
      ))}
      <Box size={[0.3, 0.2, 1.4]} r={0.08} at={[0.22, 0.98, 0]} m={DARK} />
      <Hoop r={0.17} tube={0.03} at={[0, 1.12, 0.37]} turn={[0, Math.PI / 2 - 0.2, 0]} m={DARK} />
      <Box size={[0.03, 0.52, 1.42]} r={0.01} at={[0.2, 1.24, 0]} turn={[0, 0, 0.75]} m={GLASS} />
      <Pipe through={[[0.42, 0.96, 0.8], [0.14, 1.3, 0.72], [0.02, 1.44, 0.5], [0.02, 1.45, -0.5], [0.14, 1.3, -0.72], [0.42, 0.96, -0.8]]} r={0.035} m={DARK} />
      {BOTH.map((s) => <group key={s} position={[0.16, 1.06, s * 0.98]}><Ball r={0.12} squash={[0.7, 0.65, 1]} m={paint} /><Rod a={[0, -0.04, 0]} b={[0.06, -0.1, -s * 0.14]} r={0.025} m={DARK} /></group>)}

      {/* doors: shut lines, handles, and the gill behind the front wheel */}
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[0.025, 0.48, 0.03]} r={0} at={[0.48, 0.66, s * 0.885]} m={DARK} /><Box size={[0.025, 0.48, 0.03]} r={0} at={[-0.72, 0.66, s * 0.895]} m={DARK} /><Box size={[1.2, 0.025, 0.03]} r={0} at={[-0.12, 0.43, s * 0.86]} m={DARK} />
          <Box size={[0.24, 0.05, 0.06]} at={[-0.48, 0.76, s * 0.91]} m={CHROME} />
          <Box size={[0.34, 0.07, 0.05]} at={[0.72, 0.7, s * 0.9]} turn={[0, 0, 0.35]} m={DARK} />
          <Box size={[2.1, 0.1, 0.1]} at={[0, 0.3, s * 0.88]} m={DARK} />
        </group>
      ))}

      {/* the face: a wide grille in two, slim eyes, and a hungry mouth */}
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[0.16, 0.3, 0.46]} r={0.07} at={[2.15, 0.62, s * 0.25]} turn={[0, 0, 0.12]} m={CHROME} /><Box size={[0.17, 0.24, 0.39]} r={0.06} at={[2.17, 0.62, s * 0.25]} turn={[0, 0, 0.12]} m={DARK} />{[-0.12, -0.04, 0.04, 0.12].map((z) => <Box key={z} size={[0.18, 0.2, 0.015]} r={0} at={[2.175, 0.62, s * 0.25 + z]} turn={[0, 0, 0.12]} m={GREY} />)}
          <Box size={[0.4, 0.17, 0.4]} r={0.08} at={[1.98, 0.7, s * 0.66]} turn={[0, -s * 0.55, -0.2]} m={DARK} /><Box size={[0.1, 0.08, 0.3]} r={0.04} at={[2.17, 0.7, s * 0.64]} turn={[0, -s * 0.55, -0.2]} m={LAMP} />
          <Box size={[0.16, 0.16, 0.22]} r={0.05} at={[2.06, 0.43, s * 0.68]} turn={[0, -s * 0.5, 0]} m={DARK} />
          {/* tail lights shaped like an L, and a pipe each */}
          <Box size={[0.12, 0.08, 0.5]} r={0.03} at={[-2.18, 0.88, s * 0.56]} turn={[0, s * 0.2, 0]} m={TAIL} /><Box size={[0.3, 0.07, 0.08]} r={0.03} at={[-2.02, 0.88, s * 0.83]} turn={[0, s * 0.3, 0]} m={TAIL} />
          <Disc r={0.085} w={0.16} facing="x" at={[-2.16, 0.4, s * 0.5]} m={CHROME} /><Disc r={0.06} w={0.17} facing="x" at={[-2.17, 0.4, s * 0.5]} m={RUBBER} />
        </group>
      ))}
      <Box size={[0.16, 0.14, 0.9]} r={0.05} at={[2.12, 0.4, 0]} m={DARK} />
      <Box size={[0.2, 0.2, 1.1]} r={0.06} at={[-2.05, 0.42, 0]} m={DARK} />
      <Box size={[0.2, 0.04, 1.3]} r={0.02} at={[-2.2, 1.07, 0]} turn={[0, 0, -0.2]} m={paint} />
      <Plate x={2.24} y={0.41} w={0.5} /><Plate x={-2.23} y={0.7} w={0.5} back />

      {BOTH.flatMap((s) => [1.45, -1.45].map((x) => <Wheel key={`${x}${s}`} x={x} z={s * 0.95} r={0.46} w={0.3} spokes={5} thick={0.15} />))}
      {driver && <Driver at={[-0.72, 0.48, 0.37]} scale={0.72} />}
    </>
  );
}

/** Round in all the places a brick would be square. It has been to every railway station in the city, the long way. */
export function Taxi({ driver }: { driver?: boolean }) {
  const paint = usePaint("taxi", 0.35);
  const { body, hump, glass, roof } = useMemo(() => ({
    body: loft([[-2.24, 0.5, 0.52, 0.86], [-2.05, 0.8, 0.38, 1.06], [-1.2, 0.92, 0.3, 1.16], [0, 0.94, 0.28, 1.16], [1.0, 0.9, 0.3, 1.14], [1.75, 0.76, 0.36, 1.08], [2.12, 0.56, 0.44, 0.96], [2.22, 0.36, 0.52, 0.84]], 3.2),
    hump: loft([[0.7, 0.5, 1.0, 1.16], [1.2, 0.5, 1.0, 1.28], [1.8, 0.4, 0.9, 1.2], [2.2, 0.28, 0.7, 1.0]], 2.2),
    glass: loft([[-1.5, 0.56, 1.0, 1.14], [-1.1, 0.74, 1.05, 1.66], [-0.5, 0.8, 1.05, 1.86], [0.3, 0.78, 1.05, 1.86], [0.75, 0.72, 1.05, 1.62], [1.08, 0.62, 1.0, 1.12]], 3),
    roof: loft([[-1.3, 0.5, 1.5, 1.56], [-1.0, 0.72, 1.62, 1.82], [-0.5, 0.78, 1.7, 1.98], [0.3, 0.76, 1.7, 1.98], [0.62, 0.6, 1.68, 1.82]], 2.6),
  }), []);
  const sign = useMemo(() => [new THREE.MeshBasicMaterial({ map: boardTexture("TAXI", "#14151d", "#ffd21f", 256, 96) }), DARK], []);
  return (
    <>
      <mesh geometry={body} material={paint} /><mesh geometry={hump} material={paint} /><mesh geometry={glass} material={DARK_WINDOW} /><mesh geometry={roof} material={paint} />
      {BOTH.map((s) => (
        <group key={s}>
          {[[0.52, -0.2], [-0.42, 0], [-1.12, 0.28]].map(([x, l]) => <Box key={x} size={[0.1, 0.74, 0.08]} r={0.03} at={[x, 1.48, s * 0.74]} turn={[s * -0.16, 0, -l]} m={paint} />)}
          {[[1.35, 0.56], [-1.35, 0.6]].map(([x, h]) => <Ball key={x} r={1} squash={[0.74, h, 0.26]} at={[x, 0.52, s * 0.82]} m={paint} />)}
          {[1.35, -1.35].map((x) => <Disc key={x} r={0.47} w={0.12} at={[x, 0.48, s * 1.03]} m={DARK} />)}
          <Box size={[4, 0.1, 0.05]} r={0.02} at={[-0.05, 0.86, s * 0.945]} m={DARK} /><Box size={[1.9, 0.1, 0.2]} r={0.04} at={[0, 0.3, s * 0.9]} m={DARK} />
          {[0.5, -0.45].map((x) => <Box key={x} size={[0.02, 0.6, 0.03]} r={0} at={[x, 0.8, s * 0.94]} m={DARK} />)}
          {[0.3, -0.65].map((x) => <Box key={x} size={[0.2, 0.05, 0.06]} at={[x, 1.02, s * 0.94]} m={CHROME} />)}
          <Disc r={0.2} w={0.14} facing="x" at={[2.02, 0.9, s * 0.56]} m={CHROME} /><Disc r={0.16} w={0.18} facing="x" at={[2.02, 0.9, s * 0.56]} m={LAMP} /><Box size={[0.1, 0.22, 0.14]} r={0.05} at={[-2.12, 0.86, s * 0.6]} m={TAIL} />
          <Ball r={0.05} at={[2.06, 0.62, s * 0.62]} m={AMBER} />
        </group>
      ))}
      {/* a smile full of chrome */}
      <Box size={[0.1, 0.3, 0.6]} r={0.05} at={[2.2, 0.74, 0]} m={CHROME} />{[-0.18, -0.06, 0.06, 0.18].map((z) => <Box key={z} size={[0.11, 0.22, 0.05]} r={0.01} at={[2.21, 0.74, z]} m={DARK} />)}
      <Box size={[0.16, 0.16, 1.7]} r={0.07} at={[2.2, 0.44, 0]} m={CHROME} /><Box size={[0.16, 0.16, 1.7]} r={0.07} at={[-2.24, 0.46, 0]} m={CHROME} />
      <Plate x={2.29} y={0.46} w={0.46} /><Plate x={-2.33} y={0.48} w={0.46} back />
      <mesh position={[-1.08, 1.94, 0]} material={[sign[0], sign[0], DARK, DARK, DARK, DARK]}><boxGeometry args={[0.14, 0.26, 0.7]} /></mesh>
      <Hatch at={[-0.5, 1.98, 0]} driver={driver} />
      {BOTH.flatMap((s) => [1.35, -1.35].map((x) => <Wheel key={`${x}${s}`} x={x} z={s * 0.96} r={0.42} w={0.24} rim={CHROME} spokes={12} thick={0.06} />))}
    </>
  );
}

/** A shoebox with ambition: three doors, round eyes and a spare wheel for a tail. */
export function Boxy({ driver }: { driver?: boolean }) {
  const paint = usePaint("boxy", 0.4);
  return (
    <>
      <Box size={[3.5, 0.62, 1.56]} r={0.1} at={[0, 0.98, 0]} m={paint} />
      <Box size={[1.22, 0.2, 1.4]} r={0.08} at={[1.1, 1.3, 0]} m={paint} />
      <Box size={[0.9, 0.06, 0.5]} r={0.03} at={[1.15, 1.42, 0]} m={paint} />
      {/* cabin: dark glass box inside painted pillars, black roof with gutters */}
      <Box size={[2.2, 0.62, 1.42]} r={0.06} at={[-0.62, 1.6, 0]} m={DARK_WINDOW} />
      <Box size={[2.3, 0.1, 1.5]} r={0.05} at={[-0.62, 1.3, 0]} m={paint} />
      <Box size={[2.36, 0.16, 1.54]} r={0.07} at={[-0.64, 1.98, 0]} m={DARK} />
      {BOTH.map((s) => (
        <group key={s}>
          {[[0.48, 0.1, -0.12], [-0.5, 0.13, 0], [-1.02, 0.08, 0], [-1.68, 0.14, 0]].map(([x, w, lean]) => <Box key={x} size={[w, 0.62, 0.1]} r={0.03} at={[x, 1.6, s * 0.69]} turn={[0, 0, -lean]} m={paint} />)}
          <Box size={[2.3, 0.05, 0.08]} r={0.02} at={[-0.64, 1.9, s * 0.76]} m={DARK} />
          {/* shut lines, handle, hinges, the step in the window line */}
          <Box size={[0.02, 0.6, 0.02]} r={0} at={[0.5, 1, s * 0.785]} m={DARK} /><Box size={[0.02, 0.6, 0.02]} r={0} at={[-0.5, 1, s * 0.785]} m={DARK} />
          <Box size={[0.22, 0.07, 0.06]} at={[-0.32, 1.12, s * 0.79]} m={DARK} />
          <Box size={[0.1, 0.06, 0.05]} at={[0.5, 1.14, s * 0.79]} m={DARK} /><Box size={[0.1, 0.06, 0.05]} at={[0.5, 0.86, s * 0.79]} m={DARK} />
          <Box size={[1.2, 0.12, 0.14]} r={0.04} at={[0, 0.66, s * 0.76]} m={DARK} />
          {/* square black arches */}
          {[1.18, -1.2].map((x) => (
            <group key={x}>
              <Box size={[1.02, 0.12, 0.26]} r={0.04} at={[x, 1.12, s * 0.78]} m={DARK} />
              {[-1, 1].map((k) => <Box key={k} size={[0.12, 0.5, 0.26]} r={0.04} at={[x + k * 0.5, 0.92, s * 0.78]} turn={[0, 0, k * 0.35]} m={DARK} />)}
              <Disc r={0.56} w={0.08} at={[x, 0.62, s * 0.74]} m={RUBBER} />
            </group>
          ))}
          <group position={[0.66, 1.5, s * 0.9]}><Box size={[0.12, 0.24, 0.18]} r={0.05} m={DARK} /><Rod a={[0, 0, 0]} b={[-0.08, 0, -s * 0.18]} r={0.03} m={DARK} /></group>
          {/* round eyes, round winkers */}
          <Disc r={0.2} w={0.08} facing="x" at={[1.75, 1.06, s * 0.55]} m={DARK} /><Disc r={0.165} w={0.12} facing="x" at={[1.755, 1.06, s * 0.55]} m={CHROME} /><Disc r={0.145} w={0.13} facing="x" at={[1.76, 1.06, s * 0.55]} m={LAMP} />
          <Disc r={0.07} w={0.1} facing="x" at={[1.76, 1.24, s * 0.72]} m={AMBER} /><Disc r={0.07} w={0.08} facing="x" at={[1.98, 0.68, s * 0.66]} m={CREAM} />
          <Box size={[0.08, 0.1, 0.3]} at={[-1.92, 0.68, s * 0.62]} m={TAIL} /><Box size={[0.085, 0.1, 0.1]} at={[-1.92, 0.68, s * 0.42]} m={AMBER} />
          <Rod a={[-1.6, 2.1, s * 0.5]} b={[0.3, 2.1, s * 0.5]} r={0.035} m={CHROME} />
        </group>
      ))}
      <Box size={[0.03, 0.56, 1.3]} r={0.01} at={[0.52, 1.6, 0]} turn={[0, 0, 0.12]} m={GLASS} />
      {BOTH.map((s) => <Rod key={s} a={[0.6, 1.34, s * 0.1 + 0.2]} b={[0.57, 1.6, s * 0.1 + 0.45]} r={0.016} m={DARK} />)}
      {/* grille of five upright slots, big bumpers, tow hook */}
      <Box size={[0.08, 0.32, 1.46]} r={0.03} at={[1.74, 1.06, 0]} m={DARK} />
      {[-0.24, -0.12, 0, 0.12, 0.24].map((z) => <Box key={z} size={[0.09, 0.24, 0.05]} r={0.015} at={[1.755, 1.06, z]} m={GREY} />)}
      <Box size={[0.3, 0.26, 1.62]} r={0.08} at={[1.84, 0.68, 0]} m={DARK} /><Box size={[0.3, 0.26, 1.62]} r={0.08} at={[-1.8, 0.68, 0]} m={DARK} />
      <Box size={[0.06, 0.1, 0.7]} at={[1.99, 0.62, 0]} m={GREY} />
      <Hoop r={0.07} tube={0.025} at={[1.98, 0.52, 0.42]} turn={[0, Math.PI / 2, 0]} m={TAIL} />
      <Plate x={2} y={0.76} w={0.46} /><Plate x={-1.96} y={0.72} w={0.46} back />
      {/* the spare, worn as a backpack */}
      <group position={[-1.94, 1.3, 0]} rotation-y={Math.PI / 2}><Disc r={0.46} w={0.24} m={RUBBER} /><Disc r={0.3} w={0.26} m={GREY} /><Disc r={0.1} w={0.28} m={DARK} /></group>
      <Rod a={[0.35, 2.05, 0.5]} b={[-0.1, 2.5, 0.55]} r={0.012} m={DARK} />
      {BOTH.flatMap((s) => [1.18, -1.2].map((x) => <Wheel key={`${x}${s}`} x={x} z={s * 0.78} r={0.5} w={0.3} rim={GREY} spokes={5} thick={0.2} knobs />))}
      <Rod a={[1.18, 0.5, -0.7]} b={[1.18, 0.5, 0.7]} r={0.06} m={DARK} /><Rod a={[-1.2, 0.5, -0.7]} b={[-1.2, 0.5, 0.7]} r={0.06} m={DARK} />
      <Hatch at={[-0.55, 2.06, 0]} driver={driver} />
      {driver && <RoofBox />}
    </>
  );
}
const DARK_WINDOW = new THREE.MeshStandardMaterial({ color: "#26344d", roughness: 0.15, metalness: 0.2 });

/** On the road it carries somebody's whole life on its roof. */
function RoofBox() {
  return <><Box size={[0.8, 0.32, 0.9]} at={[-1.25, 2.24, 0]} m={LEATHER} /><Box size={[0.62, 0.24, 0.7]} at={[-1.25, 2.52, 0.06]} m={CREAM} /></>;
}
