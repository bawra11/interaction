import * as THREE from "three";

import type { Drawing } from "@/features/remix";
import { ARTS, H, W, type Pt } from "./drawings";

export { H, W };
const SPLASHES = ["#e5383b", "#f9c80e", "#2a9d5c", "#2f7de1", "#8a3fd1", "#ff7a1a"];

/** One of the drawings, finished, as something an <img> can show. */
export function picture(name: Drawing) {
  const el = document.createElement("canvas"), c = el.getContext("2d")!;
  el.width = W / 4; el.height = H / 4;
  c.scale(0.25, 0.25);
  ARTS[name].colours(c);
  c.strokeStyle = "#3a3a46"; c.lineWidth = 6; c.lineCap = c.lineJoin = "round";
  for (const line of ARTS[name].lines()) { c.beginPath(); line.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); }
  return el.toDataURL();
}

export function makePainting(name: Drawing) {
  const layer = () => { const el = document.createElement("canvas"); el.width = W; el.height = H; return { el, c: el.getContext("2d")! }; };
  const out = layer(), colour = layer(), dabs = layer();
  ARTS[name].colours(colour.c);

  const lines = ARTS[name].lines();
  const lengths = lines.map((l) => l.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0));
  const total = lengths.reduce((a, b) => a + b, 0);
  const blobs = Array.from({ length: 16 }, (_, i) => ({ x: ((i * 397) % W), y: ((i * 263 + 140) % H), delay: (i % 8) / 12 }));

  const texture = new THREE.CanvasTexture(out.el);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  let last = "";
  let dirty = true;

  return {
    texture,
    dab(x: number, y: number, size: number, hue: string) {
      const g = dabs.c.createRadialGradient(x, y, size * 0.1, x, y, size);
      g.addColorStop(0, hue + "cc"); g.addColorStop(0.75, hue + "b0"); g.addColorStop(0.92, hue + "e0"); g.addColorStop(1, hue + "00");
      dabs.c.fillStyle = g;
      dabs.c.beginPath();
      for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = size * (0.86 + 0.09 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 5 + y)); dabs.c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
      dabs.c.fill();
      dirty = true;
    },
    /** Takes every splash off again. */
    wipe() {
      dabs.c.clearRect(0, 0, W, H);
      dirty = true;
    },
    /** pencil, splash and wash all run 0 to 1: draw it, throw paint at it, and the colours flood out from where the paint landed. */
    show(pencil: number, splash: number, wash: number) {
      const key = pencil.toFixed(3) + splash.toFixed(3) + wash.toFixed(3);
      if (key === last && !dirty) return;
      last = key; dirty = false;
      const { c } = out;
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#fffdf6";
      c.fillRect(0, 0, W, H);
      if (splash > 0 && wash < 1) blobs.forEach((b, i) => {
        const r = Math.min(1, Math.max(0, splash * 2.2 - b.delay * 1.6)) * (70 + (i % 4) * 26);
        if (!r) return;
        c.fillStyle = SPLASHES[i % SPLASHES.length];
        c.beginPath();
        for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2, far = r * (0.8 + 0.14 * Math.sin(a * 5 + i) + 0.1 * Math.sin(a * 9 + i * 2)); c.lineTo(b.x + far * Math.cos(a), b.y + far * Math.sin(a)); }
        c.fill();
        for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, far = r * (1.15 + (k % 3) * 0.16); c.beginPath(); c.arc(b.x + far * Math.cos(a), b.y + far * Math.sin(a), r * (0.05 + (k % 2) * 0.05), 0, 7); c.fill(); }
      });
      if (wash > 0) {
        c.save();
        c.beginPath();
        for (const b of blobs) { const r = Math.max(0, wash * 1.7 - b.delay) * 420; c.moveTo(b.x + r, b.y); c.arc(b.x, b.y, r, 0, 7); }
        c.clip();
        c.drawImage(colour.el, 0, 0);
        c.restore();
      }
      c.drawImage(dabs.el, 0, 0);
      c.strokeStyle = "#3a3a46";
      c.lineWidth = 5;
      c.lineCap = c.lineJoin = "round";
      let left = pencil * total;
      lines.forEach((line, i) => {
        if (left <= 0) return;
        c.beginPath();
        c.moveTo(...line[0]);
        let room = left;
        for (let j = 1; j < line.length && room > 0; j++) {
          const [ax, ay] = line[j - 1], [bx, by] = line[j], d = Math.hypot(bx - ax, by - ay), k = Math.min(1, room / d);
          c.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k);
          room -= d;
        }
        c.stroke();
        left -= lengths[i];
      });
      texture.needsUpdate = true;
    },
  };
}
