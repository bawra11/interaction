import { test } from "node:test";
import assert from "node:assert/strict";
import { toBase64, toEscPos } from "./escpos.ts";

/** A picture from rows of "#" (black) and "." (white), as the canvas would give it. */
const picture = (...rows: string[]) => {
  const data = new Uint8ClampedArray(rows.length * rows[0].length * 4);
  rows.join("").split("").forEach((c, i) => data.set(c === "#" ? [0, 0, 0, 255] : c === "." ? [255, 255, 255, 255] : [0, 0, 0, 0], i * 4));
  return { width: rows[0].length, height: rows.length, data };
};
const RESET = [0x1b, 0x40], END = [0x1b, 0x64, 4, 0x1d, 0x56, 0x42, 0];

test("a small picture becomes exactly these bytes", () => {
  assert.deepEqual([...toEscPos(picture("#.#.#.#.", "########"))], [...RESET, 0x1d, 0x76, 0x30, 0, 1, 0, 2, 0, 0b10101010, 0xff, ...END]);
});

test("see-through counts as paper, not ink", () => {
  assert.deepEqual([...toEscPos(picture("        "))], [...RESET, 0x1d, 0x76, 0x30, 0, 1, 0, 1, 0, 0, ...END]);
});

test("a width that isn't a multiple of 8 is padded with paper", () => {
  assert.deepEqual([...toEscPos(picture("##########"))], [...RESET, 0x1d, 0x76, 0x30, 0, 2, 0, 1, 0, 0xff, 0b11000000, ...END]);
});

test("a tall receipt goes in strips of at most 255 lines, nothing lost", () => {
  const bytes = toEscPos(picture(...Array(600).fill("########")));
  let i = RESET.length, lines = 0, ink = 0;
  while (bytes[i] === 0x1d && bytes[i + 1] === 0x76) {
    const wide = bytes[i + 4] + bytes[i + 5] * 256, tall = bytes[i + 6] + bytes[i + 7] * 256;
    assert.ok(tall <= 255);
    lines += tall;
    ink += bytes.slice(i + 8, i + 8 + wide * tall).filter((b) => b === 0xff).length;
    i += 8 + wide * tall;
  }
  assert.equal(lines, 600);
  assert.equal(ink, 600);
  assert.deepEqual([...bytes.slice(i)], END);
});

test("the text version of the bytes decodes back to the same bytes", () => {
  const bytes = toEscPos(picture(...Array(300).fill("#.#.#.##")));
  assert.deepEqual([...Buffer.from(toBase64(bytes), "base64")], [...bytes]);
});
