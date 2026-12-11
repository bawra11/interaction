import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES, spots, visit, type Rule } from "./tricks.ts";

const none: Rule[] = [];
const all = RULES.map((r) => r.id);

test("there are eleven ways in", () => assert.equal(RULES.length, 11));

test("on day one he only knows how to read", () => {
  assert.equal(spots("I have a pineapple", none), true);
  for (const trick of ["PINEAPPLE", "pine apple", "p1neappl3", "pïneäpple", "piiineapple", "pinapple", "🍍", "ananas"]) assert.equal(spots(trick, none), false, trick);
});

test("every trick teaches him exactly one thing, and works exactly once", () => {
  const tricks: Record<Rule, string> = {
    caps: "PineApple please", gaps: "p-i-n-e-a-p-p-l-e", digits: "p1n3appl3", accents: "pïneäpple", lookalikes: "рineаррle", doubles: "piineeapppple",
    backwards: "elppaenip", typos: "one pinapple", languages: "আনারস", emoji: "🍍", initials: "please invite nice elephants and pink penguins like everyone",
  };
  for (const rule of all) {
    const first = visit(tricks[rule], none);
    assert.equal(first.result, "in", rule);
    assert.deepEqual(first.learned, [rule], `${rule} taught ${first.learned}`);
    const again = visit(tricks[rule], [rule]);
    assert.equal(again.result, "caught", rule);
    assert.equal(again.because, rule);
  }
});

test("one letter at a time is spaces, not poetry", () => {
  assert.deepEqual(visit("p i n e a p p l e", none).learned, ["gaps"]);
});

test("two tricks at once teach him both", () => {
  const { result, learned } = visit("P1N3APPL3", none);
  assert.equal(result, "in");
  assert.deepEqual([...learned].sort(), ["caps", "digits"]);
});

test("he only lets in a pineapple if there is one", () => {
  for (const innocent of ["", "hello", "I like pine trees and an apple pie", "this is a pipeline", "just a pinnacle of bananas", "ginger"]) assert.equal(visit(innocent, none).result, "nothing", innocent);
});

test("a fully trained bouncer catches everything", () => {
  for (const trick of ["PiNe ApPlE", "P.1.N.3", "elppaenip", "अनानास", "🌲🍎"]) {
    const { result } = visit(trick, all);
    assert.ok(result === "caught" || result === "nothing", trick);
    assert.notEqual(result, "in");
  }
});
