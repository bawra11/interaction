import { encode } from "uqr";
import { nameParts, pieces } from "@/features/remix";
import { vcard, type Me } from "./vcard";

const W = 2100, H = 1200, STUB = 640, EDGE = 110;
const NIGHT = "#0b1034", YELLOW = "#f9c80e", INK = "#16205c";

/** The business card: a bus ticket. `world` is the night shoot as the visitor sees it, and goes behind the words. */
export async function drawCard(me: Me, world?: HTMLCanvasElement | null): Promise<HTMLCanvasElement> {
  const style = getComputedStyle(document.documentElement), font = (name: string) => style.getPropertyValue(name);
  const display = font("--display"), hand = font("--hand"), text = font("--text");
  // A font nobody has used on this page yet has to be fetched first.
  await Promise.allSettled([`700 60px ${display}`, `60px ${hand}`, `700 60px ${text}`].map((f) => document.fonts.load(f)));

  const el = document.createElement("canvas");
  el.width = W; el.height = H;
  const c = el.getContext("2d")!, left = W - STUB;
  const write = (words: string, x: number, y: number, css: string, colour: string, most: number) => { c.wordSpacing = css.endsWith(hand) ? "-12px" : "0px"; c.font = css; c.fillStyle = colour; c.fillText(words, x, y, most); };

  c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
  const dusk = c.createLinearGradient(0, H, 0, 0); dusk.addColorStop(0, "#2a1d57"); dusk.addColorStop(0.6, "#0b103400");
  c.fillStyle = dusk; c.fillRect(0, 0, left, H);
  let shade = 0;
  if (world) {
    // Between the cinema bars, around the middle of what's going on: to the right on a laptop, lower down on a phone.
    const tall = world.width < world.height, high = world.height * (tall ? 0.5 : 0.76), wide = Math.min(world.width, (high * left) / H), deep = (wide * H) / left;
    c.save();
    c.drawImage(world, (world.width - wide) * (tall ? 0.5 : 0.62), world.height * (tall ? 0.62 : 0.5) - deep / 2, wide, deep, 0, 0, left, H);
    // No light is ever so bright that yellow and white can't be read on it.
    c.globalCompositeOperation = "darken"; c.fillStyle = "#62626c"; c.fillRect(0, 0, left, H);
    c.restore();
    c.shadowColor = NIGHT; c.shadowBlur = shade = 24;
  }

  const room = left - EDGE * 2;
  // The name as it is on the site: the b, the W and the r in yellow, the number on a red plate.
  const [word, number] = nameParts(me.nickname);
  c.font = `250px ${display}`;
  const plate = number ? 108 : 0, big = `${250 * Math.min(1, room / (c.measureText(word).width + plate + c.measureText(number).width + 36))}px ${display}`;
  let x = EDGE;
  for (const p of pieces(word)) { write(p.text, x, 360, big, p.loud ? YELLOW : "#ffffffb8", room); x += c.measureText(p.text).width; }
  if (number) {
    c.fillStyle = "#f0384d"; c.beginPath(); c.roundRect(x + 36, 165, c.measureText(number).width + 72, 230, 22); c.fill();
    c.shadowBlur = 0;
    write(number, x + 72, 360, big, "#000000", room);
    c.shadowBlur = shade;
  }
  write("Websites, apps, and the opinions", EDGE, 520, `78px ${hand}`, YELLOW, room);
  write("that come with them, unrequested.", EDGE, 615, `78px ${hand}`, YELLOW, room);
  c.fillStyle = "#ffffff59"; c.fillRect(EDGE, 730, 260, 4);
  [me.phone.replace(/^(\+91)(\d{5})/, "$1 $2 "), me.email, me.web.replace(/^https:\/\/(www\.)?|\/$/g, "")].forEach((line, i) => write(line, EDGE, 840 + i * 108, `700 60px ${text}`, "#ffffff", room));

  // The stub, torn off along the dots.
  c.shadowBlur = 0;
  c.fillStyle = YELLOW; c.fillRect(left, 0, STUB, H);
  c.fillStyle = NIGHT;
  for (let y = 30; y < H; y += 60) { c.beginPath(); c.arc(left, y, 15, 0, Math.PI * 2); c.fill(); }
  const middle = left + STUB / 2 + 8;
  c.textAlign = "center";
  write("ADMIT ONE CLIENT", middle, 220, `58px ${display}`, INK, STUB - 110);
  const { data, size } = encode(vcard(me), { border: 2, ecc: "M" }), dot = Math.floor(480 / size), box = dot * size, x0 = middle - box / 2, y0 = 330;
  c.fillStyle = "#ffffff"; c.fillRect(x0, y0, box, box);
  c.fillStyle = "#000000";
  data.forEach((row, j) => row.forEach((on, i) => { if (on) c.fillRect(x0 + i * dot, y0 + j * dot, dot, dot); }));
  write("Scan to save my number.", middle, y0 + box + 120, `58px ${hand}`, INK, STUB - 90);
  write("Non-transferable. Like good taste.", middle, y0 + box + 200, `50px ${hand}`, INK, STUB - 90);
  return el;
}
