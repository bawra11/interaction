import type { ComponentType } from "react";
import { Blueprint } from "./Blueprint";
import { FirstCamera } from "./FirstCamera";
import { Floor } from "./Floor";
import { NightShoot } from "./NightShoot";
import { RedRoad } from "./RedRoad";
import { Sketch } from "./Sketch";

/** The 3D scene of each stop, in order. In a scene, +x is the way the bus goes and +z faces the visitor. */
const Empty = () => null;
export const SCENES: ComponentType[] = [Floor, Sketch, RedRoad, FirstCamera, NightShoot, Blueprint, Empty, Empty, Empty, Empty, Empty];
