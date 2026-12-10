import { encode } from "uqr";
import { wrap } from "@/lib/wrap";
import { judge, money, priceOf, total, type Receipt } from "./receipt";

export const PAD = { width: 384, height: 180 };

export function pen(ctx: CanvasRenderingContext2D, strokes: number[][], x: number, y: number, k: number) {
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 5 * k;
  ctx.lineCap = ctx.lineJoin = "round";
  for (const s of strokes) {
    ctx.beginPath();
    for (let i = 0; i < s.length; i += 2) ctx.lineTo(x + s[i] * k, y + s[i + 1] * k);
    if (s.length === 2) ctx.lineTo(x + s[0] * k + 0.1, y + s[1] * k);
    ctx.stroke();
  }
}

/** Draws the receipt, black on white, exactly as many dots wide as the printer's paper. */
export function drawReceipt(r: Receipt, canvas: HTMLCanvasElement, fonts: { display: string; text: string }, when = new Date()) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const W = r.paper, k = W / 384, t = k * r.size, left = 14 * k, room = W - left * 2;
  const big = (px: number) => `400 ${Math.round(px * t)}px ${fonts.display}`;
  const bold = (px: number) => `700 ${Math.round(px * t)}px ${fonts.text}`;

  // Measure everything first, then set the height, then draw.
  const jobs: (() => void)[] = [];
  let y = 18 * k;
  const line = (font: string, px: number, text: string, align: CanvasTextAlign = "center") => {
    const at = y + px * t;
    jobs.push(() => { ctx.font = font; ctx.textAlign = align; ctx.fillText(text, align === "left" ? left : align === "right" ? W - left : W / 2, at); });
  };
  const centred = (font: string, px: number, text: string, tall = 1.25) => {
    if (!text.trim()) return;
    ctx.font = font;
    for (const l of wrap(text.trim(), room, (s) => ctx.measureText(s).width)) { line(font, px, l); y += px * t * tall; }
  };
  const gap = (n: number) => { y += n * k; };
  const rule = () => {
    gap(10);
    const at = y;
    jobs.push(() => { ctx.lineWidth = 3 * k; ctx.lineCap = "butt"; ctx.strokeStyle = "#000"; ctx.setLineDash([8 * k, 6 * k]); ctx.beginPath(); ctx.moveTo(left, at); ctx.lineTo(W - left, at); ctx.stroke(); ctx.setLineDash([]); });
    gap(10);
  };

  centred(big(36), 36, r.title, 1.15);
  gap(4);
  centred(bold(20), 20, r.tagline);
  const items = r.items.filter((i) => i.name.trim() || i.price.trim());
  if (r.show.items && items.length) {
    rule();
    for (const i of items) {
      const n = priceOf(i.price), price = n === null ? i.price.trim() : money(n);
      ctx.font = bold(22);
      const priceWide = Math.min(room * 0.55, ctx.measureText(price).width);
      const names = wrap(i.name.trim(), room - priceWide - 14 * k, (s) => ctx.measureText(s).width);
      const prices = wrap(price, priceWide + 1, (s) => ctx.measureText(s).width);
      for (let l = 0; l < Math.max(names.length, prices.length); l++) {
        if (names[l]) line(bold(22), 22, names[l], "left");
        if (prices[l]) line(bold(22), 22, prices[l], "right");
        y += 22 * t * 1.25;
      }
      gap(5);
    }
  }
  if (r.show.total) {
    rule();
    const sum = total(r.items);
    ctx.font = big(30);
    const fit = Math.min(1, (room - 14 * k) / (ctx.measureText("Total").width + ctx.measureText(money(sum)).width));
    line(big(30 * fit), 30, "Total", "left");
    line(big(30 * fit), 30, money(sum), "right");
    y += 30 * t * 1.35;
    centred(bold(21), 21, judge(sum));
  }
  if (r.show.drawing && r.drawing.length) {
    gap(8);
    const at = y;
    jobs.push(() => pen(ctx, r.drawing, 0, at, k));
    y += PAD.height * k;
  }
  if (r.show.qr && r.qr.trim()) {
    gap(14);
    const { data, size } = encode(r.qr.trim(), { border: 0, ecc: "M" });
    const dot = Math.max(2, Math.floor((170 * k) / size)), at = y, x0 = Math.round((W - dot * size) / 2);
    jobs.push(() => data.forEach((row, j) => row.forEach((on, i) => { if (on) ctx.fillRect(x0 + i * dot, Math.round(at) + j * dot, dot, dot); })));
    y += dot * size;
    gap(6);
  }
  rule();
  centred(bold(21), 21, r.footer);
  centred(bold(18), 18, when.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }));
  gap(22);

  canvas.width = W;
  canvas.height = Math.ceil(y);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, canvas.height);
  ctx.fillStyle = "#000";
  ctx.textBaseline = "alphabetic";
  for (const job of jobs) job();
}
