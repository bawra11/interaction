import { test } from "node:test";
import assert from "node:assert/strict";
import { DIALECTS, LANGUAGES, roast, ROASTS } from "./roasts.ts";

test("six dialects, three languages, and every pair has something to say", () => {
  assert.equal(DIALECTS.length, 6);
  assert.equal(LANGUAGES.length, 3);
  for (const l of LANGUAGES) for (const d of DIALECTS) {
    assert.ok(ROASTS[l.id][d.id].length >= 3, `${l.id} ${d.id}`);
    assert.ok(roast("a plain idea", d.id, l.id, null).length > 5);
  }
});

test("never the same roast twice in a row", () => {
  for (const l of LANGUAGES) for (const d of DIALECTS) for (const idea of ["", "a shop", "an AI app like Uber on the blockchain"]) {
    let last: string | null = null;
    for (let i = 0; i < 60; i++) { const now = roast(idea, d.id, l.id, last); assert.notEqual(now, last); last = now; }
  }
});

test("every roast comes up sooner or later", () => {
  const seen = new Set<string>();
  let last: string | null = null;
  for (let i = 0; i < 400; i++) { last = roast("a shop", "git", "english", last); seen.add(last); }
  assert.deepEqual([...seen].sort(), [...ROASTS.english.git].sort());
});

test("an idea everyone has had gets its own answer first", () => {
  assert.match(roast("An AI chatbot for lawyers", "git", "english", null), /chatbot/i);
  assert.match(roast("Uber for dogs", "css", "english", null), /fill in the blanks/i);
});

test("no idea is also an answer", () => assert.match(roast("   ", "http", "english", null), /nothing/i));

test("no line is repeated, and none has a long dash", () => {
  const all = Object.values(ROASTS).flatMap((l) => Object.values(l).flat());
  assert.equal(new Set(all).size, all.length);
  for (const line of all) assert.doesNotMatch(line, /[–—]/);
});

test("a brand new idea never gets the line that was just used", () => {
  for (let i = 0; i < 60; i++) assert.notEqual(roast("a shop", "git", "hindi", ROASTS.hindi.git[0], true), ROASTS.hindi.git[0]);
  const heard = roast("An AI thing", "git", "english", null);
  assert.equal(roast("Another AI thing", "git", "english", "something else", true), heard);
  assert.notEqual(roast("Another AI thing", "git", "english", heard, true), heard);
});
