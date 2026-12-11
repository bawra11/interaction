import * as THREE from "three";
import { canvasTexture } from "../materials";

/** Block print: fans of white and blue leaves between spines of the cloth's own colour. */
export function kurta(cloth: string) {
  const t = canvasTexture(256, 256, (c) => {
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
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
}
