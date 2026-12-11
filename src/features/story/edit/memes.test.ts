import { test } from "node:test";
import assert from "node:assert/strict";
import { MEMES } from "./memes.ts";

test("fifty memes, all different", () => {
  assert.equal(Object.keys(MEMES).length, 50);
  for (const part of [0, 1]) assert.equal(new Set(Object.values(MEMES).map((m) => m[part])).size, 50);
});
