import type { ComponentType } from "react";
import { Floor } from "./Floor";
import { Sketch } from "./Sketch";

/** The 3D scene of each stop, in order. In a scene, +x is the way the bus goes and +z faces the visitor. */
const Empty = () => null;
export const SCENES: ComponentType[] = [Floor, Sketch, Empty, Empty, Empty, Empty, Empty, Empty, Empty, Empty, Empty];
