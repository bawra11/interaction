import { fit, wrap } from "@/lib/wrap";
import type { Inks } from "./colours";
import { credits, film, type Genre } from "./films";

export const W = 1080, H = 1620;
export type View = { x: number; y: number; zoom: number };
export type Fonts = { display: string; text: string };
type Ctx = CanvasRenderingContext2D;

/** How far the photo spills past its frame, which is how far it can be dragged. */
export const spill = (photo: HTMLCanvasElement, w: number, h: number, zoom: number) => {
  const k = Math.max(w / photo.width, h / photo.height) * zoom;
  return { w: photo.width * k - w, h: photo.height * k - h };
};

function place(ctx: Ctx, photo: HTMLCanvasElement, x: number, y: number, w: number, h: number, v: View) {
  const s = spill(photo, w, h, v.zoom);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(photo, x - s.w * v.x, y - s.h * v.y, w + s.w, h + s.h);
  ctx.restore();
}

/** Turns part of the poster into two inks: one for shadows, one for light. */
function twoInks(ctx: Ctx, x: number, y: number, w: number, h: number, shadow: string, light: string) {
  for (const [mode, colour] of [["saturation", "#808080"], ["multiply", light], ["lighten", shadow]] as const) {
    ctx.globalCompositeOperation = mode;
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalCompositeOperation = "source-over";
}

const measurer = (ctx: Ctx, font: (px: number) => string) => (s: string, px: number) => { ctx.font = font(px); return ctx.measureText(s).width; };

/** Writes lines and returns where the next thing can start. */
function write(ctx: Ctx, lines: string[], font: string, px: number, x: number, y: number, colour: string, align: CanvasTextAlign = "center", tall = 1.05) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  for (const l of lines) { ctx.fillText(l, x, y + px * 0.86); y += px * tall; }
  return y;
}

export function drawPoster(ctx: Ctx, o: { photo: HTMLCanvasElement; view: View; name: string; genre: Genre; take: number; inks: Inks; fonts: Fonts }) {
  const { photo, view, inks: c } = o;
  const f = film(o.genre, o.take, o.name);
  const big = (px: number) => `400 ${px}px ${o.fonts.display}`, bold = (px: number) => `700 ${px}px ${o.fonts.text}`, plain = (px: number) => `500 ${px}px ${o.fonts.text}`;
  /** Two big lines if they fit, three smaller ones if that ends up bigger. */
  const title = (font: (px: number) => string, width: number, max: number) => {
    const two = fit(f.title, width, 2, max, 34, measurer(ctx, font)), three = fit(f.title, width, 3, max * 0.62, 34, measurer(ctx, font));
    return three.size > two.size ? three : two;
  };
  const para = (text: string, font: string, width: number) => { ctx.font = font; return wrap(text, width, (s) => ctx.measureText(s).width); };
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, W, H);

  if (o.genre === "action") {
    place(ctx, photo, 0, 0, W, 1060, view);
    twoInks(ctx, 0, 0, W, 1060, c.dark, c.light);
    const slab = (y: number, colour: string) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(0, y + 70); ctx.lineTo(W, y - 70); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); };
    slab(948, c.dark);
    slab(980, c.pop);
    const t = title(big, 960, 170);
    ctx.save();
    ctx.translate(W / 2, 980);
    ctx.rotate(-Math.atan2(140, W));
    const y = write(ctx, t.lines, big(t.size), t.size, 0, 62 + Math.max(0, 300 - t.lines.length * t.size) * 0.4, c.onPop);
    write(ctx, para(f.tag, bold(44), 900), bold(44), 44, 0, y + 22, c.onPop);
    ctx.restore();
    const lines = para(credits(o.name), bold(25), 920);
    write(ctx, lines, bold(25), 25, W / 2, H - 44 - lines.length * 32, c.onPop, "center", 1.28);
    ctx.font = bold(36);
    const wide = ctx.measureText(f.quote).width + 60;
    ctx.fillStyle = c.pop;
    ctx.fillRect(0, 70, wide, 76);
    write(ctx, [f.quote], bold(36), 36, 30, 89, c.onPop, "left");
  }

  if (o.genre === "art") {
    ctx.fillStyle = c.light;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c.pop;
    ctx.beginPath();
    ctx.arc(330, 840, 230, 0, Math.PI * 2);
    ctx.fill();
    place(ctx, photo, 420, 560, 570, 720, view);
    const t = title(plain, 900, 118);
    write(ctx, t.lines, plain(t.size), t.size, 90, 120, c.deep, "left", 1.08);
    let y = write(ctx, para(f.tag, bold(40), 900), bold(40), 40, 90, 1320, c.onLight, "left", 1.2);
    y = write(ctx, [f.quote], plain(30), 30, 90, y + 14, c.onLight, "left", 1.4);
    const lines = para(credits(o.name), plain(24), 900);
    write(ctx, lines, plain(24), 24, 90, H - 50 - lines.length * 32, c.onLight, "left", 1.32);
  }

  if (o.genre === "horror") {
    ctx.fillStyle = c.dark;
    ctx.fillRect(0, 0, W, H);
    place(ctx, photo, 0, 0, W, 1240, view);
    twoInks(ctx, 0, 0, W, 1240, c.dark, c.glow);
    // A bad signal: some strips of the picture slip sideways.
    for (const [y, h, dx] of [[230, 34, 46], [300, 12, -80], [560, 60, -38], [655, 16, 90], [850, 26, 60]]) ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
    const fade = ctx.createLinearGradient(0, 560, 0, 1180);
    fade.addColorStop(0, `${c.dark}00`);
    fade.addColorStop(1, c.dark);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 560, W, 690);
    ctx.fillStyle = "#0000002e";
    for (let y = 0; y < 1240; y += 8) ctx.fillRect(0, y, W, 3);
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.roundRect(70, 80, 190, 92, 46);
    ctx.fill();
    ctx.fillStyle = c.glow;
    for (const x of [120, 165, 210]) { ctx.beginPath(); ctx.arc(x, 126, 13, 0, Math.PI * 2); ctx.fill(); }
    const t = title(big, 960, 150);
    const top = 1340 - t.lines.length * t.size * 1.05;
    const y = write(ctx, t.lines, big(t.size), t.size, W / 2, Math.min(top, 1120), c.glow);
    write(ctx, para(`${f.tag} ${f.quote}.`, bold(38), 900), bold(38), 38, W / 2, y + 26, c.onDark, "center", 1.2);
    const lines = para(credits(o.name), bold(24), 880);
    write(ctx, lines, bold(24), 24, W / 2, H - 48 - lines.length * 31, c.onDark, "center", 1.28);
  }
}

/** Somebody famous, until a photo turns up. */
export function standIn(): HTMLCanvasElement {
  const k = document.createElement("canvas");
  k.width = 900;
  k.height = 1100;
  const c = k.getContext("2d")!;
  const sky = c.createLinearGradient(0, 0, 0, 1100);
  sky.addColorStop(0, "#1b2f8f");
  sky.addColorStop(0.55, "#f0563f");
  sky.addColorStop(1, "#ffc23d");
  c.fillStyle = sky;
  c.fillRect(0, 0, 900, 1100);
  const oval = (x: number, y: number, rx: number, ry: number, colour: string) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  oval(450, 560, 330, 330, "#ffe08a");
  oval(450, 1110, 370, 330, "#15182e");
  c.fillStyle = "#9c5f39";
  c.fillRect(385, 680, 130, 160);
  oval(450, 500, 190, 235, "#b9774a");
  for (const [x, y, r] of [[300, 360, 95], [385, 290, 105], [500, 285, 110], [600, 355, 95], [640, 440, 60], [262, 440, 60]]) oval(x, y, r, r, "#1a1416");
  c.fillStyle = "#0b0b12";
  for (const x of [300, 470]) { c.beginPath(); c.roundRect(x, 455, 135, 88, 26); c.fill(); }
  c.fillRect(425, 472, 60, 16);
  c.fillStyle = "#ffffff66";
  for (const x of [322, 492]) { c.beginPath(); c.moveTo(x, 470); c.lineTo(x + 44, 470); c.lineTo(x + 12, 528); c.lineTo(x - 8, 528); c.fill(); }
  c.strokeStyle = "#5c2d16";
  c.lineWidth = 12;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(395, 635);
  c.quadraticCurveTo(460, 655, 515, 622);
  c.stroke();
  return k;
}
