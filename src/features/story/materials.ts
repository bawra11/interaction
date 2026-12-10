import * as THREE from "three";

const cache = new Map<string, THREE.MeshStandardMaterial>();

/** One shared material per colour. */
export function paint(colour: string, roughness = 0.6): THREE.MeshStandardMaterial {
  const key = colour + roughness;
  let m = cache.get(key);
  if (!m) cache.set(key, (m = new THREE.MeshStandardMaterial({ color: colour, roughness })));
  return m;
}

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const pageFont = () => getComputedStyle(document.body).fontFamily;
export const displayFont = () => getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "Arial Black";

export function boardTexture(text: string, back: string, front: string, w = 256, h = 72) {
  return canvasTexture(w, h, (c) => {
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    c.fillStyle = front;
    c.font = `${h * 0.78}px ${displayFont()}`;
    c.font = `${h * 0.78 * Math.min(1, (w * 0.86) / c.measureText(text).width)}px ${displayFont()}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, w / 2, h * 0.54);
  });
}
