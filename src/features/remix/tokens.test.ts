import { test } from "node:test";
import assert from "node:assert/strict";
import { CAMERAS, clean, DEFAULTS, DRAWINGS, GENDERS, isChanged, LANGUAGES, PAINTS, RIDE_NAMES, seat, settle, type RideName } from "./tokens.ts";
import { aim, LEVEL, tidy } from "./view.ts";
import { History } from "./history.ts";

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

test("there is plenty to choose from", () => {
  assert.equal(Object.keys(RIDE_NAMES).length, 20);
  assert.deepEqual(Object.keys(PAINTS).sort(), Object.keys(RIDE_NAMES).sort());
  assert.equal(Object.keys(DRAWINGS).length, 5);
  assert.equal(Object.keys(CAMERAS).length, 5);
  assert.ok(Object.keys(LANGUAGES).length >= 12);
});

test("four different rides wait on the turntable, whatever was saved", () => {
  assert.deepEqual(DEFAULTS.table, ["roadster", "tourer", "boxy", "bus"]);
  assert.deepEqual(clean({ table: ["auto", "truck", "taxi", "bus"] }).table, ["auto", "truck", "taxi", "bus"]);
  for (const bad of [["auto"], ["auto", "auto", "taxi", "bus"], ["auto", "truck", "taxi", "spaceship"], "auto"]) assert.deepEqual(clean({ table: bad }).table, DEFAULTS.table);
});

test("picking a ride for a place on the turntable keeps all four different", () => {
  const four: RideName[] = ["roadster", "tourer", "boxy", "bus"];
  assert.deepEqual(seat(four, 1, "auto"), ["roadster", "auto", "boxy", "bus"]);
  assert.deepEqual(seat(four, 1, "bus"), ["roadster", "bus", "boxy", "tourer"]);
  assert.deepEqual(seat(four, 1, "tourer"), four);
});

test("letters, the drawing, posters, the camera and paints survive, and nonsense doesn't", () => {
  const mine = clean({ letters: ["ta", "klingon", "en"], drawing: "cat", posters: ["mic", "", 4, "skull"], camera: { model: "instant", colour: "#aa0000" }, paints: { auto: "#00ff00", spaceship: "#00ff00", bus: "red" } });
  assert.deepEqual(mine.letters, ["ta", DEFAULTS.letters[1], "en"]);
  assert.equal(mine.drawing, "cat");
  assert.deepEqual(mine.posters, ["mic", "", "", "skull"]);
  assert.deepEqual(mine.camera, { model: "instant", colour: "#aa0000" });
  assert.deepEqual(mine.paints, { auto: "#00ff00" });
  assert.equal(clean({ drawing: "mona" }).drawing, DEFAULTS.drawing);
});

test("what didn't change stays the very same thing, so nothing is redrawn for it", () => {
  const a = clean({ words: { x: "1" }, hero: { glasses: true } }), b = settle(a, clean({ words: { x: "2" }, hero: { glasses: true } }));
  assert.equal(b.hero, a.hero);
  assert.equal(b.table, a.table);
  assert.equal(b.words.x, "2");
});

test("the view turns, tilts and zooms as far as the scenery goes and no further", () => {
  assert.deepEqual(tidy({ turn: 99, tilt: -99, zoom: 99 }), { turn: 1.2, tilt: -0.26, zoom: 2 });
  assert.deepEqual(tidy("sideways"), LEVEL);
  const dragged = aim(LEVEL, { right: 100, down: 50 });
  assert.ok(dragged.turn > 0 && dragged.tilt > 0 && dragged.zoom === 1);
  assert.equal(aim(LEVEL, { zoom: 1.5 }).zoom, 1.5);
  assert.deepEqual(clean({ views: { 4: { turn: 0.5, tilt: 0, zoom: 1 }, 7: { turn: 1, tilt: 0, zoom: 1 } } }).views, { 4: { turn: 0.5, tilt: 0, zoom: 1 } });
});

test("undo and redo", () => {
  const h = new History<number>();
  assert.equal(h.undo(1), undefined);
  h.did(1, 0); h.did(2, 1000);
  assert.equal(h.undo(3), 2); assert.equal(h.undo(2), 1); assert.equal(h.undo(1), undefined);
  assert.equal(h.redo(1), 2); assert.equal(h.redo(2), 3); assert.equal(h.redo(3), undefined);
});

test("a burst of typing is one thing to undo, and something new forgets the redo", () => {
  const h = new History<number>();
  h.did(1, 0); h.did(2, 200); h.did(3, 400); h.did(4, 2000);
  assert.equal(h.undo(5), 4); assert.equal(h.undo(4), 1);
  h.did(1, 9000);
  assert.equal(h.redo(1), undefined);
});
