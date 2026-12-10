import { test } from "node:test";
import assert from "node:assert/strict";
import { isShared, parseMenu, SAMPLE } from "./parse.ts";

const only = (text: string) => { const { sections } = parseMenu(text); assert.equal(sections.length, 1, text); assert.equal(sections[0].items.length, 1, text); return sections[0].items[0]; };

test("three ways of writing one dish give the same dish", () => {
  const same = { name: "Chicken Biryani", price: [250], veg: false };
  for (const line of ["Chicken Biryani 250", "chicken biryani - Rs.250/-", "Chicken Biryani ...... ₹250", "• CHICKEN BIRYANI: INR 250.00", "3) chicken biryani = 250 rs", "Chicken Biryani\t₹ 250/-"]) assert.deepEqual(only(line), same, line);
});

test("a line with no price starts a section", () => {
  const { sections } = parseMenu("STARTERS!!!\npakora 90\n\n-- main course --\ndal 110\nnaan 45");
  assert.deepEqual(sections.map((s) => [s.name, s.items.length]), [["Starters", 1], ["Main Course", 2]]);
});

test("dishes before any heading still appear, and a heading with nothing under it doesn't", () => {
  const { sections } = parseMenu("chai 20\nStarters\nDrinks\nlassi 70\nThank you visit again");
  assert.deepEqual(sections.map((s) => s.name), ["", "Drinks"]);
});

test("nothing pasted, nothing made", () => {
  for (const text of ["", "   \n\n ", "-----\n....", "only a heading"]) assert.deepEqual(parseMenu(text).sections, []);
});

test("Bengali names and Bengali numbers survive", () => {
  assert.deepEqual(only("চিকেন বিরিয়ানি ২৫০"), { name: "চিকেন বিরিয়ানি", price: [250], veg: false });
  assert.deepEqual(only("লুচি আলুর দম - ৳৬০"), { name: "লুচি আলুর দম", price: [60], veg: true });
});

test("two prices are half and full", () => {
  for (const line of ["Mutton Biryani 160/280", "Mutton Biryani 160 / 280", "mutton biryani half 160 full 280", "Mutton Biryani - Rs.160/- Rs.280/-", "Mutton Biryani 160 280", "Mutton Biryani H-160 F-280"]) assert.deepEqual(only(line), { name: "Mutton Biryani", price: [160, 280], veg: false }, line);
});

test("a number in the name is not a price", () => {
  assert.deepEqual(only("Chicken 65 180"), { name: "Chicken 65", price: [180], veg: false });
  assert.deepEqual(only("Gulab jamun (2 pc) 60"), { name: "Gulab jamun (2 pc)", price: [60], veg: true });
  assert.deepEqual(only("Cheese pizza 8 inch 1,250"), { name: "Cheese pizza 8 inch", price: [1250], veg: true });
  assert.deepEqual(only("7 Up 40"), { name: "7 Up", price: [40], veg: true });
});

test("meat, fish and egg are never marked veg", () => {
  for (const d of ["Kosha Mangsho", "Egg Roll", "Ilish Bhapa", "Murgh Malai", "Keema Pav", "Prawn Curry", "Omelette", "Double anda chowmein", "মাছের ঝোল", "ডিম ভাজা", "Bhetki fry", "Non veg thali"]) assert.equal(only(`${d} 100`).veg, false, d);
  for (const d of ["Paneer Butter Masala", "Veg Pakora", "Eggless cake", "Hamburger bun", "Champagne"]) assert.equal(only(`${d} 100`).veg, true, d);
});

test("the owner has the last word on veg", () => {
  assert.deepEqual(only("Chicken-style soya (veg) 120"), { name: "Chicken-style soya", price: [120], veg: true });
  assert.deepEqual(only("Chef's special (nonveg) 320"), { name: "Chef's special", price: [320], veg: false });
  assert.equal(only("Secret curry (nv) 320").veg, false);
});

test("the sample is ugly but readable", () => {
  const { sections } = parseMenu(SAMPLE);
  assert.ok(sections.length >= 3);
  assert.ok(sections.every((s) => s.items.length && s.name));
});

test("only a real menu is accepted from a link", () => {
  assert.ok(isShared({ name: "A", text: "chai 20", look: "dhaba" }));
  for (const bad of [null, {}, { name: 1, text: "a", look: "dhaba" }, { name: "A", text: "a", look: "comic-sans" }, { name: "A", text: "x".repeat(9000), look: "dhaba" }]) assert.ok(!isShared(bad));
});

test("a price on its own line belongs to the dish above it", () => {
  const { sections } = parseMenu("Mains\nChicken Biryani\nRs. 250/-\nDal fry\n110\nDesserts\nKheer 80");
  assert.deepEqual(sections.map((s) => [s.name, s.items.map((i) => [i.name, i.price[0]])]), [["Mains", [["Chicken Biryani", 250], ["Dal fry", 110]]], ["Desserts", [["Kheer", 80]]]]);
  assert.deepEqual(parseMenu("250\n300").sections, []);
});

test("a nasty long line doesn't freeze the page", () => {
  const t = Date.now();
  parseMenu(`a${" .-".repeat(1900)}x`);
  assert.ok(Date.now() - t < 200, `${Date.now() - t} ms`);
});
