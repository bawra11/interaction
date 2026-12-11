import { test } from "node:test";
import assert from "node:assert/strict";
import type { Hero } from "../../remix/tokens.ts";
import { dress, NOW } from "./wardrobe.ts";

const stops = Array.from({ length: NOW }, (_, i) => i + 1);
const as = (gender: Hero["gender"], stop: number) => dress(stop, gender);
const at = (stop: number) => as("he", stop);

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

test("everybody gets eleven looks of their own, growing up at the same speed", () => {
  for (const gender of ["she", "they"] as const) {
    assert.ok(new Set(stops.map((n) => JSON.stringify({ ...as(gender, n), age: 0 }))).size >= 9, "the same look again and again");
    for (const n of stops) {
      const look = as(gender, n), his = at(n);
      assert.deepEqual([look.age, look.head, look.size], [his.age, his.head, his.size]);
      assert.deepEqual([look.face, look.stubble], ["none", 0]);
      assert.notDeepEqual(look, his);
    }
  }
  for (const n of stops) assert.notDeepEqual(as("she", n), as("they", n));
});

test("the same story for everybody: cut short at 4, wild at 5 and 6, tired at 7, dressed up at 8, on holiday at 11", () => {
  for (const gender of ["she", "they"] as const) {
    const look = (n: number) => as(gender, n);
    assert.equal(look(1).hair === "fountain" || look(1).hair === "baby", true);
    assert.equal(look(4).hair, gender === "she" ? "boycut" : "shaved"); assert.ok(look(4).eyes && look(4).ears);
    assert.deepEqual([look(5).hair, look(6).hair], ["afro", "afro"]);
    assert.ok(look(7).tired);
    assert.equal(look(8).wears, "formal");
    assert.equal(look(9).hair, gender === "she" ? "long" : "bun");
    assert.equal(look(11).wears, "holiday");
    assert.deepEqual({ ...look(11), wears: 0, age: 0 }, { ...look(10), wears: 0, age: 0 });
  }
});

test("she always has hair, and never a beard, at any age", () => {
  for (const n of stops) {
    const { hair, face, stubble, scalp } = as("she", n);
    assert.ok(hair !== "baby" && hair !== "shaved", `stop ${n}: ${hair}`);
    assert.deepEqual([face, stubble, scalp], ["none", 0, 0]);
  }
  assert.equal(as("she", 4).hair, "boycut");
});
