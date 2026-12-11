import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS } from "../../remix/tokens.ts";
import { dress, NOW } from "./wardrobe.ts";

const hero = DEFAULTS.hero, at = (stop: number) => dress(stop, hero);

test("who baWra is at every stop", () => {
  assert.deepEqual([at(1).face, at(1).head, at(1).hair], ["none", "round", "baby"]);
  assert.ok(at(1).size < 1);
  assert.deepEqual([at(2).wears, at(2).head], ["vest", "round"]);
  assert.deepEqual([at(4).hair, at(4).face], ["shaved", "imperial"]);
  assert.ok(at(4).stubble > 0.4);
  assert.deepEqual([at(5).hair, at(5).face, at(6).hair], ["afro", "vandyke", "afro"]);
  assert.ok(at(7).stubble > 0.4);
  assert.equal(at(8).wears, "formal");
  assert.deepEqual([at(10).hair, at(10).face, at(10).wears], ["straight", "heavy", "kurta"]);
  assert.ok(at(10).stubble > 0 && at(10).stubble < at(7).stubble);
  assert.deepEqual([at(11).hair, at(11).face, at(11).stubble, at(11).wears], [at(10).hair, at(10).face, at(10).stubble, "holiday"]);
  assert.equal(NOW, 11);
});

test("what the visitor picks beats what baWra was wearing", () => {
  for (let stop = 1; stop <= 11; stop++) {
    const look = dress(stop, { ...hero, hair: "long", beard: false });
    assert.deepEqual([look.hair, look.face, look.stubble], ["long", "none", 0]);
  }
});
