import { test } from "node:test";
import assert from "node:assert/strict";
import { email, phone, mailto, tel, STALK } from "./copy.ts";

test("Email me and Call me open the mail app and the dialler with the real address and number", () => {
  assert.equal(mailto(), `mailto:${email()}`);
  assert.equal(tel(), `tel:+91${phone()}`);
  assert.match(email(), /^[^@\s]+@[^@\s]+\.[a-z]+$/);
  assert.match(phone(), /^\d{10}$/);
});

test("Stalk me offers Instagram, LinkedIn and Facebook, each on its own site", () => {
  assert.deepEqual(STALK.map((s) => s.name), ["Instagram", "LinkedIn", "Facebook"]);
  for (const s of STALK) {
    const host = new URL(s.url).hostname;
    assert.equal(new URL(s.url).protocol, "https:");
    assert.ok(host.endsWith(`${s.name.toLowerCase()}.com`), `${s.name} points at ${host}`);
  }
});
