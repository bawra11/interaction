import { test } from "node:test";
import assert from "node:assert/strict";
import { SHOP, work, type Shop } from "./cost.ts";

const shop = (change: Partial<Shop> = {}): Shop => ({ ...SHOP, ...change });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test("every rupee on the plate is accounted for", () => {
  for (const s of [shop(), shop({ price: 90 }), shop({ meat: "mutton", app: 100, crisis: "onion" })]) {
    const { slices, keep } = work(s);
    near(slices.reduce((sum, x) => sum + x.cost, 0) + keep, s.price);
    assert.ok(slices.every((x) => x.cost > 0));
  }
});

test("the break-even point is exactly where the shop stops losing money", () => {
  for (const s of [shop(), shop({ price: 160 }), shop({ app: 80, price: 380 })]) {
    const { breakEven } = work(s);
    assert.ok(breakEven! > 0);
    assert.ok(work({ ...s, plates: breakEven! }).month >= 0);
    assert.ok(work({ ...s, plates: breakEven! - 1 }).month < 0);
  }
});

test("some prices never break even, however much you sell", () => {
  assert.equal(work(shop({ meat: "mutton", price: 80 })).breakEven, null);
});

test("mutton costs more than chicken, chicken more than egg, and the potato isn't free", () => {
  const keep = (c: Partial<Shop>) => work(shop(c)).keep;
  assert.ok(keep({ meat: "egg" }) > keep({ meat: "chicken" }) && keep({ meat: "chicken" }) > keep({ meat: "mutton" }));
  assert.ok(keep({ potato: false }) > keep({ potato: true }));
  assert.equal(work(shop({ potato: false })).slices.some((x) => x.id === "potato"), false);
});

test("an onion crisis hurts, and so does the delivery app", () => {
  assert.ok(work(shop({ crisis: "onion" })).keep < work(shop()).keep);
  assert.ok(work(shop({ app: 100 })).month < work(shop({ app: 0 })).month);
  assert.equal(work(shop({ app: 0 })).slices.some((x) => x.id === "app"), false);
});
