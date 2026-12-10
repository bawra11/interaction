import { test } from "node:test";
import assert from "node:assert/strict";
import { fit, wrap } from "./wrap.ts";

const mono = (s: string) => [...new Intl.Segmenter().segment(s)].length;
test("long text wraps and no letter is lost", () => {
  assert.deepEqual(wrap("one two three", 7, mono), ["one two", "three"]);
  assert.deepEqual(wrap("a\nb", 7, mono), ["a", "b"]);
  assert.deepEqual(wrap("", 7, mono), [""]);
  const title = "x".repeat(300), lines = wrap(title, 24, mono);
  assert.ok(lines.every((l) => mono(l) <= 24));
  assert.equal(lines.join(""), title);
});

test("a Bengali word is never broken inside a letter", () => {
  const word = "ক্ষুধার্ত".repeat(6), letters = new Set([...new Intl.Segmenter().segment(word)].map((s) => s.segment));
  const lines = wrap(word, 5, mono);
  assert.ok(lines.length > 1);
  assert.equal(lines.join(""), word);
  for (const l of lines) for (const s of new Intl.Segmenter().segment(l)) assert.ok(letters.has(s.segment));
});

test("a long title shrinks until it fits, and keeps every letter", () => {
  const measure = (s: string, size: number) => mono(s) * size * 0.6;
  const short = fit("Ria", 900, 2, 160, 30, measure);
  assert.equal(short.size, 160);
  const long = fit("Subrahmanyan Venkataramanujam Chattopadhyay the Third", 900, 2, 160, 30, measure);
  assert.ok(long.size < 160 && long.size >= 30);
  assert.ok(long.lines.length <= 2);
  assert.ok(long.lines.every((l) => measure(l, long.size) <= 900));
  assert.equal(long.lines.join(" "), "Subrahmanyan Venkataramanujam Chattopadhyay the Third");
});

test("a title that can't fit at any size is still shown whole", () => {
  const t = "x".repeat(400), r = fit(t, 300, 2, 100, 30, (s, size) => mono(s) * size * 0.6);
  assert.equal(r.size, 30);
  assert.equal(r.lines.join(""), t);
});

test("a title doesn't break a word just to stay big", () => {
  assert.deepEqual(fit("Chattopadhyay", 300, 3, 100, 10, (s, size) => mono(s) * size * 0.6).lines, ["Chattopadhyay"]);
});
