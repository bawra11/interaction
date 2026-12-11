import * as THREE from "three";

export const W = 1260, H = 840;
type Pt = [number, number];
const SPLASHES = ["#e5383b", "#f9c80e", "#2a9d5c", "#2f7de1", "#8a3fd1", "#ff7a1a"];

/** Pencil lines, in drawing order: two hills, a sun, a hut, a river, palms, and birds shaped like the letter m. */
function pencilLines(): Pt[][] {
  const arc = (x: number, y: number, r: number, a: number, b: number, n = 28): Pt[] =>
    Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
  const palm = (x: number, y: number, h: number): Pt[][] => [
    [[x, y], [x + 8, y - h * 0.5], [x + 26, y - h]], [[x + 18, y], [x + 24, y - h * 0.5], [x + 38, y - h]],
    ...[-2.7, -2.1, -1.2, -0.4, 0.2].map((a) => arc(x + 32 + 45 * Math.cos(a), y - h + 45 * Math.sin(a) + 24, 52, Math.PI + a * 0.5, Math.PI * 1.75 + a * 0.5, 10)),
  ];
  const bird = (x: number, y: number): Pt[] => [...arc(x - 14, y, 14, Math.PI, 0, 8).map(([a, b]) => [a, b - 2] as Pt), ...arc(x + 14, y, 14, Math.PI, 0, 8)];
  return [
    [[40, 430], [300, 150], [470, 360], [690, 120], [980, 430]],
    [[0, 432], [1260, 428]],
    arc(490, 300, 78, Math.PI * 1.12, Math.PI * 1.88),
    ...Array.from({ length: 7 }, (_, i): Pt[] => { const a = Math.PI * (1.16 + i * 0.115); return [[490 + 96 * Math.cos(a), 300 + 96 * Math.sin(a)], [490 + 150 * Math.cos(a), 300 + 150 * Math.sin(a)]]; }),
    [[840, 520], [840, 660], [1060, 660], [1060, 520]], [[815, 525], [950, 420], [1085, 525], [815, 525]], [[920, 660], [920, 580], [975, 580], [975, 660]], [[1000, 560], [1040, 560], [1040, 600], [1000, 600], [1000, 560]],
    [[470, 432], [420, 520], [520, 620], [360, 840]], [[560, 432], [530, 520], [680, 620], [640, 840]],
    ...palm(150, 660, 250), ...palm(1140, 640, 220),
    bird(760, 120), bird(840, 160), bird(170, 110), bird(1010, 100),
    [[470, 720], [500, 700], [560, 700], [590, 720], [470, 720]], [[530, 700], [530, 650], [565, 690]],
  ];
}

function paintColours(c: CanvasRenderingContext2D) {
  const fill = (colour: string, pts: Pt[]) => { c.fillStyle = colour; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const sky = c.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, "#58b4f0"); sky.addColorStop(0.65, "#ffd27a"); sky.addColorStop(1, "#ff8f5a");
  c.fillStyle = sky; c.fillRect(0, 0, W, 432);
  c.fillStyle = "#ffcf2e"; c.beginPath(); c.arc(490, 300, 82, 0, 7); c.fill();
  fill("#7d6bd0", [[30, 440], [300, 140], [470, 360], [590, 440]]);
  fill("#5a8fd6", [[380, 440], [690, 112], [1000, 440]]);
  c.fillStyle = "#7cc043"; c.fillRect(0, 430, W, H);
  fill("#5da433", [[0, 560], [420, 540], [520, 640], [340, 840], [0, 840]]);
  fill("#c75b34", [[860, 840], [930, 662], [990, 662], [1110, 840]]);
  fill("#3aa6e0", [[470, 432], [420, 520], [520, 620], [350, 840], [650, 840], [690, 620], [535, 520], [565, 432]]);
  fill("#f2c88b", [[840, 520], [840, 660], [1060, 660], [1060, 520]]);
  fill("#d7402f", [[812, 528], [950, 416], [1090, 528]]);
  fill("#6b3a1e", [[920, 660], [920, 580], [975, 580], [975, 660]]);
  fill("#8a5a2b", [[150, 660], [158, 535], [176, 410], [188, 410], [174, 535], [170, 660]]);
  fill("#8a5a2b", [[1140, 640], [1148, 530], [1166, 420], [1178, 420], [1164, 530], [1160, 640]]);
  c.fillStyle = "#2f8f3e";
  for (const [x, y] of [[182, 410], [1172, 420]]) for (let a = 0; a < 6; a++) { c.save(); c.translate(x, y); c.rotate(Math.PI + a * 0.62); c.beginPath(); c.ellipse(62, 10, 66, 15, 0.25, 0, 7); c.fill(); c.restore(); }
  fill("#8a3b1c", [[466, 722], [500, 700], [560, 700], [594, 722], [560, 738], [500, 738]]);
}

export function makePainting() {
  const layer = () => { const el = document.createElement("canvas"); el.width = W; el.height = H; return { el, c: el.getContext("2d")! }; };
  const out = layer(), colour = layer(), dabs = layer();
  paintColours(colour.c);

  const lines = pencilLines();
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
