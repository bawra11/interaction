"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { live } from "./live";
import { NUMBER_KEYS } from "./looks";

const SHADER_KEYS = NUMBER_KEYS.filter((k) => !["ruled", "grid", "shadow", "sun", "sky", "fov", "dist", "lift"].includes(k));

const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor, tDepth;
uniform vec2 uRes;
uniform float uTime, uNear, uFar;
uniform vec3 uPaper, uInk, uKeep;
uniform float ${SHADER_KEYS.map((k) => "u_" + k).join(", ")};

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p)*.53 + noise(p*2.03+7.1)*.29 + noise(p*4.1+3.7)*.18; }
float dist(vec2 uv){ float z = texture2D(tDepth, uv).r*2.-1.; return 2.*uNear*uFar / (uFar+uNear - z*(uFar-uNear)); }
vec3 scene(vec2 uv){ return textureLod(tColor, uv, 0.).rgb; }
/** A smaller, softer copy of the picture: each step up halves it. */
vec3 soft(vec2 uv, float step){ return textureLod(tColor, uv, step).rgb; }
float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }

float outline(vec2 uv, float px){
  vec2 x = vec2(px/uRes.x, 0.), y = vec2(0., px/uRes.y);
  float c = dist(uv), n = 1./c;
  // One over the distance: on anything flat, such as the floor, that has no bend at all.
  float bend = (abs(1./dist(uv-x)+1./dist(uv+x)-2.*n) + abs(1./dist(uv-y)+1./dist(uv+y)-2.*n))*c*c;
  float shape = smoothstep(.10, .34, bend) * (1.-smoothstep(45., 65., c));
  vec3 gx = scene(uv+x)-scene(uv-x), gy = scene(uv+y)-scene(uv-y);
  return max(shape, smoothstep(.16, .42, length(gx)+length(gy))*.75);
}

vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }

void main(){
  float drift = uTime*.45;
  vec2 px = vUv*uRes;
  vec2 shake = vec2(noise(px/34.+vec2(drift, -drift*.6)), noise(px/34.+vec2(40.-drift*.7, drift))) - .5;
  vec2 uv = vUv + shake*u_wobble*2./uRes;

  vec3 col;
  float soften = u_blur * (u_focus > .5 ? smoothstep(1.2, 9., abs(dist(uv) - u_focus)) : 1.);
  if (soften > .4) {
    vec3 sum = vec3(0.); float n = 0.;
    for (int i=0;i<22;i++){ float a = float(i)*2.39996, r = sqrt(float(i)/22.); sum += soft(uv + vec2(cos(a),sin(a))*r*soften/uRes, 1.5); n += 1.; }
    col = sum/n;
  } else col = scene(uv);

  if (u_glow > .01) {
    vec3 g = vec3(0.); float near = log2(max(uRes.y/60., 1.));
    for (int i=0;i<12;i++){ float a = float(i)*2.39996, r = sqrt(float(i)+.5)*7.*uRes.y/900.; g += max(soft(uv + vec2(cos(a),sin(a))*r/uRes, near) - .3, 0.); }
    col += g/12.*u_glow*1.5;
  }

  float l = luma(col);
  float red = smoothstep(.06,.22, col.r - max(col.g, col.b));
  vec3 hue = col - l, mine = uKeep - luma(uKeep);
  if (length(mine) > .02) red = max(red, smoothstep(.93,.98, dot(normalize(hue + 1e-5), normalize(mine))) * smoothstep(.015,.06, length(hue)));
  red = max(red, smoothstep(1.1, 1.6, max(col.r, max(col.g, col.b)))); // and what is painted with light
  col = mix(vec3(l), col, mix(u_sat, 1., red*u_keepRed));
  if (u_print > .01) { vec3 g = pow(max(col,0.), vec3(.4545)); g = floor(g*u_poster+.5)/u_poster; col = mix(col, pow(g, vec3(2.2)), u_print); }
  col = mix(col, film(col*.82), u_tone);

  float tooth = fbm(px/2.3);
  if (u_wash > .01) {
    float pool = fbm(px/150. + 3.);
    vec3 wet = mix(col, uPaper, (pool-.35)*.75) * mix(1., .9 + .2*tooth, .8);
    col = mix(col, wet, u_wash);
  }
  if (u_fill < .99) {
    vec2 c = (vUv-vec2(.6,.5))*vec2(uRes.x/uRes.y,1.);
    float front = u_fill*1.75 - length(c)*.75 - fbm(px/120.)*.55;
    float m = smoothstep(0., .2, front);
    vec3 rim = col*mix(1., .72, min(1., distance(col, uPaper)*4.)); // the wet edge of the paint shows on things, not on bare paper
    col = mix(uPaper, mix(rim, col, smoothstep(.12,.34,front)), m);
  }
  if (u_streak > .01) {
    vec2 q = mat2(.79,-.61,.61,.79)*px + shake*3.;
    float stroke = fbm(vec2(q.x/120., q.y/3.4));
    float cover = smoothstep(.3,.56, stroke*.62 + tooth*.42 + (1.-l)*.16);
    col = mix(col, mix(uPaper, col, cover), u_streak*.85);
  }
  if (u_edge > .01) {
    float e = outline(uv, 1.15*uRes.y/900. + .35);
    e *= mix(1., smoothstep(.22,.5,tooth), u_streak*.8);
    col = mix(col, mix(uPaper, uInk, 1.), e*u_edge*(1.-u_blue));
    if (u_blue > .01) {
      vec3 bp = mix(uPaper, vec3(1.), clamp(l-luma(uPaper), 0., 1.)*.22);
      // Anything this bright is printed as it is, with no outlines: 3 is the paper, 6 is white.
      bp = mix(mix(bp, vec3(1.), e*.92), mix(uPaper, vec3(1.), clamp((l-3.)/3., 0., 1.)), smoothstep(2.4, 2.8, l));
      col = mix(col, bp, u_blue);
    }
  }
  vec2 v = vUv-.5;
  col *= 1. - u_vig*smoothstep(.18,.95, dot(v,v)*2.1);
  col += (hash(px + fract(uTime)*61.) - .5) * u_grain * (.12 + .3*l);
  col = mix(col, vec3(1.), u_flash);
  float bar = u_bars*.105;
  if (vUv.y < bar || vUv.y > 1.-bar) col = vec3(0.);

  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/** Draws the 3D scene to a picture, then redraws that picture in the current stop's art style. */
export function LookPass() {
  const { gl, scene, camera, size, viewport } = useThree();

  const pass = useMemo(() => {
    // Every frame needs its smaller copies, even where nothing glows: without them the card shows black.
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    target.depthTexture = new THREE.DepthTexture(1, 1);
    const uniforms: Record<string, THREE.IUniform> = {
      tColor: { value: target.texture }, tDepth: { value: target.depthTexture },
      uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uNear: { value: 1 }, uFar: { value: 100 },
      uPaper: { value: live.paper }, uKeep: { value: live.keep }, uInk: { value: live.ink },
    };
    for (const k of SHADER_KEYS) uniforms["u_" + k] = { value: 0 };
    const material = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const screen = new THREE.Scene().add(quad);
    return { target, uniforms, material, screen, eye: new THREE.Camera() };
  }, []);

  useEffect(() => {
    const w = Math.round(size.width * viewport.dpr), h = Math.round(size.height * viewport.dpr);
    pass.target.setSize(w, h);
    pass.uniforms.uRes.value.set(w, h);
  }, [pass, size, viewport.dpr]);

  useEffect(() => () => { pass.target.dispose(); pass.material.dispose(); }, [pass]);

  useFrame(({ clock }) => {
    const u = pass.uniforms, cam = camera as THREE.PerspectiveCamera;
    u.uTime.value = clock.elapsedTime;
    u.uNear.value = cam.near;
    u.uFar.value = cam.far;
    for (const k of SHADER_KEYS) u["u_" + k].value = live.look[k];
    gl.setRenderTarget(pass.target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(pass.screen, pass.eye);
    live.snap?.(gl.domElement);
    live.snap = null;
  }, 1);

  return null;
}
