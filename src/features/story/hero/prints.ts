import * as THREE from "three";
import { canvasTexture, paint } from "../materials";

const tiled = (t: THREE.CanvasTexture, across: number, up = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(across, up); return t; };

/** Block print: fans of white and blue leaves between spines of the cloth's own colour. */
export function kurta(cloth: string) {
  return tiled(canvasTexture(256, 256, (c) => {
    c.fillStyle = cloth;
    c.fillRect(0, 0, 256, 256);
    for (let col = 0; col < 4; col++) for (const side of [1, -1]) for (let row = -2; row < 9; row++) {
      const x = col * 64 + 32, y = row * 32 + (side > 0 ? 0 : 12);
      c.fillStyle = (row + col + (side > 0 ? 0 : 1)) % 2 ? "#3f78e0" : "#f3eee0";
      c.beginPath();
      c.moveTo(x + side * 4, y + 30);
      c.quadraticCurveTo(x + side * 12, y + 8, x + side * 29, y - 2);
      c.lineTo(x + side * 29, y + 17);
      c.quadraticCurveTo(x + side * 14, y + 24, x + side * 4, y + 30);
      c.fill();
    }
  }), 3);
}

/** A T-shirt's worth of Himalaya, bought at the foot of it. */
function mountains() {
  return tiled(canvasTexture(512, 512, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#12355b"); sky.addColorStop(0.4, "#f2784b"); sky.addColorStop(0.68, "#ffd27a"); c.fillStyle = sky; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(256, 190, 62, 0, 7); c.fill();
    const peak = (x: number, y: number, half: number, rock: string, snow: string) => {
      c.fillStyle = rock; c.beginPath(); c.moveTo(x - half, 512); c.lineTo(x, y); c.lineTo(x + half, 512); c.fill();
      const at = (k: number, side: number): [number, number] => [x + side * half * k, y + (512 - y) * k];
      c.fillStyle = snow; c.beginPath(); c.moveTo(...at(0.3, -1)); c.lineTo(x, y); c.lineTo(...at(0.3, 1)); c.lineTo(x + half * 0.14, y + (512 - y) * 0.22); c.lineTo(x + half * 0.04, y + (512 - y) * 0.34); c.lineTo(x - half * 0.12, y + (512 - y) * 0.23); c.fill();
    };
    for (const dx of [-512, 0, 512]) { peak(90 + dx, 200, 250, "#5b6fa8", "#e8eefc"); peak(430 + dx, 170, 250, "#4d62a0", "#f4f7ff"); }
    for (const dx of [-512, 0, 512]) peak(262 + dx, 150, 230, "#2f4580", "#ffffff");
    for (const dx of [-512, 0, 512]) { peak(20 + dx, 340, 190, "#1f5c57", "#2c776e"); peak(330 + dx, 360, 210, "#184a4b", "#256a64"); }
    c.fillStyle = "#0f2f33";
    for (let i = 0; i < 17; i++) { const x = i * 31, y = 512 - ((i * 37) % 40); for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(x - 20 + k * 4, y - k * 22); c.lineTo(x, y - 46 - k * 20); c.lineTo(x + 20 - k * 4, y - k * 22); c.fill(); } }
  }), 2);
}

/** Shorts that have seen Goa, or at least an advertisement for it. */
function beach() {
  return tiled(canvasTexture(256, 256, (c) => {
    c.fillStyle = "#19b5c4"; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#8ff0ee"; c.lineWidth = 6; c.lineCap = "round";
    for (const [x, y] of [[20, 40], [150, 120], [40, 200], [190, 232]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 12, x + 24, y); c.quadraticCurveTo(x + 36, y - 12, x + 48, y); c.stroke(); }
    const palm = (x: number, y: number) => {
      c.strokeStyle = "#7a4a21"; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 30, x + 6, y - 60); c.stroke();
      c.fillStyle = "#0d6b3a"; for (const a of [-2.9, -2.2, -1.2, -0.5, 0.2]) { c.save(); c.translate(x + 6, y - 60); c.rotate(a); c.beginPath(); c.ellipse(22, 0, 24, 8, 0.2, 0, 7); c.fill(); c.restore(); }
    };
    palm(60, 130); palm(190, 90);
    const shade = (x: number, y: number) => { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#fff7e0" : "#ff5d5d"; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 30, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6); c.fill(); } c.strokeStyle = "#fff7e0"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 34); c.stroke(); };
    shade(130, 190); shade(226, 168);
    c.fillStyle = "#ffd23f"; for (const [x, y] of [[112, 50], [26, 240], [236, 30]]) { c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); }
  }), 2, 1);
}

let shared: { mountains: THREE.Material; beach: THREE.Material } | undefined;
/** Printed once, worn by everybody. */
export const holiday = () => (shared ??= { mountains: new THREE.MeshStandardMaterial({ map: mountains(), roughness: 0.8, side: THREE.DoubleSide }), beach: new THREE.MeshStandardMaterial({ map: beach(), roughness: 0.8, side: THREE.DoubleSide }) });
export const FORMAL = { shirt: () => paint("#f5f7fb", 0.75), trousers: () => paint("#262b3f", 0.8), shoe: () => paint("#15151a", 0.25), tie: () => paint("#b51f35", 0.5) };
