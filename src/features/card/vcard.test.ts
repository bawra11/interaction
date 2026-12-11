import { test } from "node:test";
import assert from "node:assert/strict";
import { vcard } from "./vcard.ts";

const card = vcard({ first: "Abhijit", last: "Ghosh", nickname: "baWra11", phone: "+911234567890", email: "a@b.c", web: "https://x.y/" });

test("a phone can read the card: the right first and last line, one fact on each, ends the way the standard wants", () => {
  const lines = card.split("\r\n");
  assert.equal(lines[0], "BEGIN:VCARD");
  assert.equal(lines[1], "VERSION:3.0");
  assert.equal(lines.at(-1), "END:VCARD");
  for (const want of ["N:Ghosh;Abhijit;;;", "FN:Abhijit Ghosh", "NICKNAME:baWra11", "TEL;TYPE=CELL:+911234567890", "EMAIL:a@b.c", "URL:https://x.y/"]) assert.ok(lines.includes(want), want);
});

test("commas, semicolons and new lines in a name can't break the card", () => {
  assert.ok(vcard({ first: "a,b;c\nd", last: "x", nickname: "n", phone: "1", email: "e", web: "w" }).includes(["FN:a\\,b\\", "c\\nd x\r\n"].join(";")));
});
