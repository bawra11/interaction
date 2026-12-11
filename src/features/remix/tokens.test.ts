import { test } from "node:test";
import assert from "node:assert/strict";
import { clean, DEFAULTS, GENDERS, isChanged } from "./tokens.ts";

test("nothing saved gives the site as baWra made it", () => {
  assert.deepEqual(clean(undefined), DEFAULTS);
  assert.deepEqual(clean(null), DEFAULTS);
});

test("broken saved data gives the site as baWra made it", () => {
  for (const junk of ["hello", 7, [], { words: 3, hero: "x", colours: [] }]) assert.deepEqual(clean(junk), DEFAULTS);
});

test("good changes survive", () => {
  const mine = clean({ words: { "story.0.line": "আমি ভাঙিনি" }, inks: { "story.0.line": "#00ff88" }, colours: { red: "#123456" }, scenes: { 3: "#ffffff" }, name: "Mira", ride: "boxy", hero: { gender: "she", glasses: true }, bus: { number: "47" } });
  assert.equal(mine.words["story.0.line"], "আমি ভাঙিনি");
  assert.equal(mine.inks["story.0.line"], "#00ff88");
  assert.equal(mine.colours.red, "#123456");
  assert.equal(mine.scenes[3], "#ffffff");
  assert.equal(mine.name, "Mira");
  assert.equal(mine.hero.gender, "she");
  assert.equal(mine.ride, "boxy");
  assert.equal(mine.hero.glasses, true);
  assert.equal(mine.hero.shirt, DEFAULTS.hero.shirt);
  assert.equal(mine.bus.number, "47");
});

test("one bad value loses only that value", () => {
  const mine = clean({ inks: { a: "red;background:url(x)", b: "#abcdef" }, colours: { red: "url(evil)", ink: "#000000", madeUp: "#000000" }, ride: "spaceship", hero: { gender: "dragon", skin: "#111111" }, words: { a: "x".repeat(301), b: "fine" }, name: 9 });
  assert.deepEqual(mine.inks, { b: "#abcdef" });
  assert.deepEqual(mine.colours, { ink: "#000000" });
  assert.equal(mine.hero.gender, DEFAULTS.hero.gender);
  assert.equal(mine.hero.skin, "#111111");
  assert.equal(mine.ride, DEFAULTS.ride);
  assert.deepEqual(mine.words, { b: "fine" });
  assert.equal(mine.name, DEFAULTS.name);
});

test("an empty text is allowed, an empty name is not", () => {
  const mine = clean({ words: { a: "" }, name: "   " });
  assert.equal(mine.words.a, "");
  assert.equal(mine.name, DEFAULTS.name);
});

test("the hero can be he, she or they", () => {
  assert.deepEqual(GENDERS, ["he", "she", "they"]);
});

test("it knows when a visitor has changed something, and when it's all back", () => {
  assert.equal(isChanged(DEFAULTS), false);
  assert.equal(isChanged(clean(undefined)), false);
  assert.equal(isChanged(clean({ words: { a: "mine" } })), true);
  assert.equal(isChanged(clean({ hero: { glasses: true } })), true);
  assert.equal(isChanged(clean({ bus: { number: "47" } })), true);
  assert.equal(isChanged(clean({ words: {}, inks: {}, name: DEFAULTS.name })), false);
});

test("the bus runs on route 11", () => assert.equal(DEFAULTS.bus.number, "11"));
