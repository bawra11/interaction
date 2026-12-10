import { test } from "node:test";
import assert from "node:assert/strict";
import { contrast } from "../../lib/colour.ts";
import { fromPhoto, readable } from "./colours.ts";

/** A photo made of these colours, in equal parts. */
const photo = (...colours: [number, number, number][]) => new Uint8ClampedArray(colours.flatMap((c) => Array(50).fill([...c, 255]).flat()));
const PHOTOS = {
  black: photo([0, 0, 0]), white: photo([255, 255, 255]), grey: photo([119, 119, 119]), empty: new Uint8ClampedArray(),
  yellow: photo([255, 235, 0]), red: photo([255, 0, 0]), blue: photo([0, 0, 255]), green: photo([0, 255, 0]), cyan: photo([0, 255, 255]), pink: photo([255, 120, 180]), mud: photo([120, 100, 80]), mixed: photo([255, 0, 0], [0, 80, 255], [250, 250, 250], [20, 20, 20]),
};

test("text can be read on every colour the photo gives", () => {
  for (const [name, pixels] of Object.entries(PHOTOS)) {
    const c = fromPhoto(pixels);
    for (const pair of [["pop", "onPop"], ["dark", "onDark"], ["light", "onLight"], ["dark", "glow"], ["light", "deep"]] as const)
      assert.ok(contrast(c[pair[0]], c[pair[1]]) >= 4.5, `${name}: ${pair} is ${contrast(c[pair[0]], c[pair[1]]).toFixed(2)}`);
  }
});

test("the poster takes its colour from the photo", () => {
  const { pop } = fromPhoto(PHOTOS.blue);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(pop.slice(i, i + 2), 16));
  assert.ok(b > r && b > g, pop);
});

test("a photo with no colour in it gets one anyway", () => {
  for (const p of [PHOTOS.black, PHOTOS.white, PHOTOS.grey, PHOTOS.empty]) assert.match(fromPhoto(p).pop, /^#[0-9a-f]{6}$/);
});

test("readable keeps the wanted colour when it can, and fixes it when it can't", () => {
  assert.equal(readable("#000000", "#ffd23f"), "#ffd23f");
  for (const back of ["#ffffff", "#000000", "#777777", "#ffff00"]) assert.ok(contrast(back, readable(back, back)) >= 4.5);
});
