import { test } from "node:test";
import assert from "node:assert/strict";
import { judge, money, priceOf, total } from "./receipt.ts";

test("prices are read the way people write them", () => {
  for (const [text, n] of [["250", 250], ["₹1,200", 1200], ["Rs. 99/-", 99], ["1,20,000", 120000], ["12.50", 12.5], ["-50", -50], ["free", null], ["", null], ["priceless", null]] as const) assert.equal(priceOf(text), n, text);
});

test("the total adds what is a number and skips what isn't", () => {
  assert.equal(total([{ name: "a", price: "100" }, { name: "b", price: "free" }, { name: "c", price: "₹1,000.50" }, { name: "d", price: "-0.50" }]), 1100);
  assert.equal(total([]), 0);
  assert.equal(total([{ name: "a", price: "0.1" }, { name: "b", price: "0.2" }]), 0.3);
});

test("money is shown the Indian way", () => {
  assert.equal(money(120000), "₹1,20,000");
  assert.equal(money(12.5), "₹12.50");
  assert.equal(money(-50), "-₹50");
});

test("every total gets judged", () => {
  for (const n of [-5, 0, 50, 500, 5000, 50000, 5e9]) assert.ok(judge(n).length > 5);
});
