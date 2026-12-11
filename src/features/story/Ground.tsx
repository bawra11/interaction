"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "./live";
import { legAt, STAGE } from "./route";

const vert = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const frag = /* glsl */ `
varying vec3 vW; uniform vec3 uPaper, uInk; uniform float uRuled, uGrid, uGone, uDash; uniform vec4 uStreet;
float ruler(float v, float gap, float w){ float d = abs(fract(v/gap-.5)-.5)*gap; float a = fwidth(v); return 1.-smoothstep(w, w+a*1.2, d); }
void main(){
  vec3 c = uPaper;
  vec2 p = vW.xz + uStreet.zw*uGone, from = vW.xz - uStreet.xy; // the ground goes by, too
  c = mix(c, vec3(.60,.77,.94), ruler(p.y+.6, 1.5, .016)*uRuled*.55*(1.-smoothstep(30.,60.,distance(vW,cameraPosition))));
  float fine = max(ruler(p.x,1.,.008), ruler(p.y,1.,.008)), bold = max(ruler(p.x,5.,.02), ruler(p.y,5.,.02));
  c = mix(c, vec3(1.), max(fine*.05, bold*.1)*uGrid*(1.-smoothstep(28.,55.,distance(vW,cameraPosition))));
  // The extra road has a line down the middle, from where the scene ends.
  float on = dot(from, uStreet.zw) + uGone, off = abs(dot(from, vec2(uStreet.w, -uStreet.z))), a = fwidth(off);
  float dash = smoothstep(0., .15, sin(on*2.0944))*(1.-smoothstep(.09, .09+a*1.2, off))*smoothstep(8., 13., on);
  c = mix(c, uInk, dash*uDash*(1.-smoothstep(30.,60.,distance(vW,cameraPosition))));
  gl_FragColor = vec4(c, 1.);
}`;

/** An endless sheet of paper that follows the bus, plus the shadows that fall on it. */
export function Ground() {
  const group = useRef<THREE.Group>(null!);
  const shadow = useMemo(() => new THREE.ShadowMaterial({ opacity: 0.3, color: "#0b1030" }), []);
  const sheet = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uPaper: { value: live.paper }, uRuled: { value: 1 }, uGrid: { value: 0 }, uInk: { value: live.ink }, uGone: { value: 0 }, uDash: { value: 0 }, uStreet: { value: new THREE.Vector4() } } }), []);

  useFrame(() => {
    group.current.position.set(live.pose.x, 0, live.pose.z);
    sheet.uniforms.uRuled.value = live.look.ruled;
    sheet.uniforms.uGrid.value = live.look.grid;
    const { x, z, heading } = legAt(live.pose.stop), c = Math.cos(heading), s = -Math.sin(heading), t = live.stretch;
    sheet.uniforms.uStreet.value.set(x + c * STAGE, z + s * STAGE, c, s);
    sheet.uniforms.uGone.value = live.gone;
    sheet.uniforms.uDash.value = 0.6 * Math.min(1, t / 0.08, (1 - t) / 0.15);
    shadow.opacity = live.look.shadow;
  });

  return (
    <group ref={group} rotation-x={-Math.PI / 2}>
      <mesh material={sheet} position-z={-0.02}><planeGeometry args={[600, 600]} /></mesh>
      <mesh material={shadow} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
    </group>
  );
}
