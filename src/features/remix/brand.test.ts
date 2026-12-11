import { test } from "node:test";
import assert from "node:assert/strict";
import { nameParts, pieces } from "./brand.ts";

const loud = (text: string) => pieces(text).filter((p) => p.loud).map((p) => p.text).join("");

test("the b, the W and the r of every baWra stand out, and nothing else does", () => {
  assert.equal(loud("baWra"), "bWr");
  assert.equal(loud("I'm baWra11. Ask baWra."), "bWrbWr");
  assert.equal(loud("bawra11@gmail.com and a brown bear"), "");
});

test("the number right behind it is marked too: in handwriting, 11 looks like ll", () => {
  const numbers = (text: string) => pieces(text).filter((p) => p.number).map((p) => p.text);
  assert.deepEqual(numbers("I'm baWra11. I have 2 cats."), ["11"]);
  assert.deepEqual(numbers("baWra 11"), []);
});

test("not a letter goes missing", () => {
  for (const text of ["", "baWra", "I'm baWra11.", "nothing here"]) assert.equal(pieces(text).map((p) => p.text).join(""), text);
});

test("the number at the end of a name gets its own plate", () => {
  assert.deepEqual(nameParts("baWra11"), ["baWra", "11"]);
  assert.deepEqual(nameParts("Mira"), ["Mira", ""]);
  assert.deepEqual(nameParts("4 Two 2"), ["4 Two ", "2"]);
});
