import type { Drawing } from "@/features/remix";

export const W = 1260, H = 840;
export type Pt = [number, number];
type Art = { lines: () => Pt[][]; colours: (c: CanvasRenderingContext2D) => void };

/** The picture every Indian child draws: two hills, a sun, a hut, a river, palms, and birds shaped like the letter m. */
function villageLines(): Pt[][] {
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

function villageColours(c: CanvasRenderingContext2D) {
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

/** A shape, and the colour it gets once there is paint. */
type Shape = [Pt[], string?];
const oval = (x: number, y: number, rx: number, ry = rx, from = 0, to = Math.PI * 2): Pt[] => Array.from({ length: 41 }, (_, i) => { const a = from + ((to - from) * i) / 40; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const poly = (...p: number[]): Pt[] => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2], p[i * 2 + 1]]);
const shut = (p: Pt[]): Pt[] => [...p, p[0]];
/** A drawing made of shapes, over two flat colours that meet at `horizon`. */
const art = (top: string, bottom: string, horizon: number, shapes: Shape[]): Art => ({
  lines: () => shapes.map(([p]) => p),
  colours(c) {
    c.fillStyle = top; c.fillRect(0, 0, W, H);
    c.fillStyle = bottom; c.fillRect(0, horizon, W, H);
    for (const [p, colour] of shapes) if (colour) { c.fillStyle = colour; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); }
  },
});

const tower = (x: number): Shape[] => [
  [shut(poly(x - 24, 130, x + 24, 130, x + 46, 660, x - 46, 660)), "#c8552b"],
  ...[1, 2, 3, 4, 5].flatMap((k): Shape[] => [[poly(x, 150 + k * 22, x - k * 66, 500)], [poly(x, 150 + k * 22, x + k * 66, 500)]]),
];
const wave = (x: number, y: number): Shape => [[...oval(x, y, 26, 12, Math.PI, 0), ...oval(x + 52, y, 26, 12, Math.PI, 0)]];
const bridge = art("#8fd3f5", "#3a9fd8", 560, [
  [poly(0, 560, 1260, 560)], [oval(1090, 150, 74), "#ffcf2e"],
  [shut(poly(0, 560, 150, 420, 330, 500, 480, 560)), "#7cc043"], [shut(poly(760, 560, 960, 440, 1120, 480, 1260, 400, 1260, 560)), "#5da433"],
  ...tower(390), ...tower(870),
  [shut(poly(0, 500, 1260, 500, 1260, 540, 0, 540)), "#8a8f9c"],
  [shut(poly(560, 420, 700, 420, 720, 450, 720, 500, 560, 500)), "#d7263d"], [shut(poly(580, 436, 690, 436, 690, 464, 580, 464)), "#bfe3ff"], [oval(596, 500, 18), "#3a3a46"], [oval(684, 500, 18), "#3a3a46"],
  [shut(poly(520, 700, 780, 700, 730, 770, 570, 770)), "#8a3b1c"], [shut(poly(640, 690, 640, 570, 740, 690)), "#f9c80e"], [poly(640, 700, 640, 560)],
  wave(130, 660), wave(240, 760), wave(960, 700), wave(1080, 790), wave(900, 800), wave(60, 800),
]);

const cat = art("#8f7fe0", "#f2c88b", 660, [
  [poly(0, 660, 1260, 660)], [shut(poly(820, 90, 1140, 90, 1140, 400, 820, 400)), "#27346f"], [oval(1030, 200, 62), "#ffe9a8"], [poly(980, 90, 980, 400)], [poly(820, 245, 1140, 245)],
  [[...oval(820, 690, 190, 90, 0.4, -1.2), ...oval(880, 560, 60, 70, 1.6, -1.8)]],
  [oval(590, 560, 210, 220), "#ff9a3d"], [oval(590, 610, 110, 150), "#ffe3c2"],
  [shut(poly(440, 220, 430, 60, 560, 150)), "#ff9a3d"], [shut(poly(740, 220, 750, 60, 620, 150)), "#ff9a3d"], [oval(590, 270, 180, 155), "#ff9a3d"],
  [oval(520, 255, 38, 46), "#fff8e0"], [oval(660, 255, 38, 46), "#fff8e0"], [oval(526, 262, 15, 32), "#3a3a46"], [oval(654, 262, 15, 32), "#3a3a46"],
  [shut(poly(570, 318, 610, 318, 590, 342)), "#e86a78"], [[...oval(565, 346, 25, 20, 0, Math.PI).reverse(), ...oval(615, 346, 25, 20, Math.PI, 0)]],
  ...[-1, 1].flatMap((s): Shape[] => [[poly(590 + s * 90, 320, 590 + s * 250, 290)], [poly(590 + s * 90, 336, 590 + s * 255, 340)], [poly(590 + s * 90, 352, 590 + s * 245, 390)]]),
  [oval(500, 770, 70, 34), "#ff9a3d"], [oval(680, 770, 70, 34), "#ff9a3d"], [poly(440, 480, 500, 500)], [poly(740, 480, 680, 500)], [poly(425, 540, 490, 550)], [poly(755, 540, 690, 550)],
  [shut(poly(130, 700, 330, 700, 300, 790, 160, 790)), "#d7263d"], [oval(230, 696, 92, 30), "#fff8e0"],
]);

const star = (x: number, y: number, r: number): Shape => [shut(Array.from({ length: 10 }, (_, i): Pt => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, far = i % 2 ? r * 0.45 : r; return [x + far * Math.cos(a), y + far * Math.sin(a)]; })), "#ffd92e"];
const rocket = art("#6f7de0", "#6f7de0", 840, [
  [oval(630, 1150, 900, 420, Math.PI * 1.2, Math.PI * 1.8), "#d9d4c5"], [oval(330, 800, 60, 22), "#b8b2a0"], [oval(920, 790, 80, 26), "#b8b2a0"],
  [oval(200, 200, 96), "#ff8f5a"], [oval(200, 200, 160, 36), "#ffd9a0"], [oval(1060, 230, 70), "#4fc29a"], [oval(1040, 210, 16), "#3aa07e"], [oval(1085, 250, 12), "#3aa07e"],
  [shut(poly(560, 590, 590, 740, 630, 650, 670, 740, 700, 590)), "#ff7a1a"], [shut(poly(600, 590, 630, 680, 660, 590)), "#ffd92e"],
  [shut(poly(530, 420, 420, 600, 540, 570)), "#d7263d"], [shut(poly(730, 420, 840, 600, 720, 570)), "#d7263d"],
  [shut([...oval(630, 340, 110, 270, Math.PI, Math.PI * 2), ...poly(730, 500, 690, 600, 570, 600, 530, 500)]), "#f4f5f7"], [shut([...oval(630, 340, 110, 270, Math.PI * 1.22, Math.PI * 1.78)]), "#d7263d"],
  [oval(630, 330, 54), "#8fd3f5"], [oval(630, 330, 38)], [poly(560, 500, 700, 500)], [shut(poly(612, 500, 648, 500, 648, 640, 612, 640)), "#d7263d"],
  star(420, 130, 40), star(860, 110, 30), star(330, 420, 26), star(930, 420, 36), star(110, 470, 30), star(1160, 520, 26), star(820, 260, 18), star(450, 290, 18),
]);

const weed = (x: number, h: number): Shape => [poly(x, 780, x - 24, 780 - h * 0.25, x + 18, 780 - h * 0.5, x - 18, 780 - h * 0.75, x + 8, 780 - h, x + 26, 780 - h * 0.7, x + 52, 780 - h * 0.45, x + 22, 780 - h * 0.2, x + 34, 780), "#2a9d5c"];
const little = (x: number, y: number, colour: string): Shape[] => [[oval(x, y, 54, 30), colour], [shut(poly(x + 48, y, x + 92, y - 30, x + 92, y + 30)), colour], [oval(x - 28, y - 6, 6), "#3a3a46"]];
const fish = art("#6fd3dc", "#f2d29b", 760, [
  [poly(0, 760, 300, 770, 600, 755, 900, 772, 1260, 758)], weed(120, 420), weed(220, 280), weed(1120, 380), weed(1030, 240),
  [shut(poly(820, 400, 1040, 250, 1010, 400, 1040, 560)), "#ff5a4d"], [shut(poly(480, 260, 600, 120, 740, 270)), "#ff5a4d"], [shut(poly(560, 540, 640, 640, 720, 530)), "#ff5a4d"],
  [oval(570, 400, 300, 165), "#ff8f2e"], [oval(570, 400, 300, 165, 1.9, 4.38), "#ffd23f"],
  [poly(472, 246, 452, 330, 456, 470, 476, 552)], [oval(382, 360, 44), "#ffffff"], [oval(374, 364, 18), "#3a3a46"], [oval(330, 450, 70, 40, 0.2, 1.4)],
  ...[0, 1, 2, 3].flatMap((i) => [0, 1, 2].map((k): Shape => [oval(540 + i * 78, 330 + k * 70 + (i % 2) * 20, 36, 34, -1.2, 1.2)])),
  ...little(230, 180, "#8a3fd1"), ...little(1010, 660, "#2f7de1"),
  [oval(250, 330, 22)], [oval(220, 260, 14)], [oval(262, 90, 18)], [oval(470, 700, 46, 22), "#e86a78"], [oval(880, 120, 16)], [oval(920, 70, 24)],
]);

export const ARTS: Record<Drawing, Art> = { village: { lines: villageLines, colours: villageColours }, bridge, cat, rocket, fish };
