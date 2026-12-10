import type { ComponentType } from "react";
import { Blueprint } from "./Blueprint";
import { FirstCamera } from "./FirstCamera";
import { Floor } from "./Floor";
import { Garage } from "./Garage";
import { LoadingBar } from "./LoadingBar";
import { NightShoot } from "./NightShoot";
import { RedRoad } from "./RedRoad";
import { Robots } from "./Robots";
import { SideHustle } from "./SideHustle";
import { Sketch } from "./Sketch";
import { Windmills } from "./Windmills";

/** The 3D scene of each stop, in order. In a scene, +x is the way the bus goes and +z faces the visitor. */
export const SCENES: ComponentType[] = [Floor, Sketch, RedRoad, FirstCamera, NightShoot, Blueprint, SideHustle, Windmills, LoadingBar, Robots, Garage];
