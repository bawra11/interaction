"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "./live";
import { legAt } from "./route";

const vert = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const frag = /* glsl */ `
varying vec3 vW; uniform vec3 uPaper; uniform float uRuled, uGrid; uniform vec2 uGone;
float ruler(float v, float gap, float w){ float d = abs(fract(v/gap-.5)-.5)*gap; float a = fwidth(v); return 1.-smoothstep(w, w+a*1.2, d); }
void main(){
  vec3 c = uPaper;
  vec2 p = vW.xz + uGone; // the ground goes by, too
  c = mix(c, vec3(.60,.77,.94), ruler(p.y+.6, 1.5, .016)*uRuled*.55*(1.-smoothstep(30.,60.,distance(vW,cameraPosition))));
  float fine = max(ruler(p.x,1.,.008), ruler(p.y,1.,.008)), bold = max(ruler(p.x,5.,.02), ruler(p.y,5.,.02));
  c = mix(c, vec3(1.), max(fine*.05, bold*.1)*uGrid*(1.-smoothstep(28.,55.,distance(vW,cameraPosition))));
  gl_FragColor = vec4(c, 1.);
}`;

/** An endless sheet of paper that follows the bus, plus the shadows that fall on it. */
export function Ground() {
  const group = useRef<THREE.Group>(null!);
  const shadow = useMemo(() => new THREE.ShadowMaterial({ opacity: 0.3, color: "#0b1030" }), []);
  const sheet = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uPaper: { value: live.paper }, uRuled: { value: 1 }, uGrid: { value: 0 }, uGone: { value: new THREE.Vector2() } } }), []);

  useFrame(() => {
    group.current.position.set(live.pose.x, 0, live.pose.z);
    sheet.uniforms.uRuled.value = live.look.ruled;
    sheet.uniforms.uGrid.value = live.look.grid;
    const { heading } = legAt(live.pose.stop);
    sheet.uniforms.uGone.value.set(Math.cos(heading) * live.gone, -Math.sin(heading) * live.gone);
    shadow.opacity = live.look.shadow;
  });

  return (
    <group ref={group} rotation-x={-Math.PI / 2}>
      <mesh material={sheet} position-z={-0.02}><planeGeometry args={[600, 600]} /></mesh>
      <mesh material={shadow} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
    </group>
  );
}
