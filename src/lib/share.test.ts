import { test } from "node:test";
import assert from "node:assert/strict";
import { pack, unpack } from "./share.ts";

type Note = { name: string; list: number[]; deep: { on: boolean } };
const isNote = (x: unknown): x is Note =>
  typeof x === "object" && x !== null && typeof (x as Note).name === "string" && Array.isArray((x as Note).list);

const note: Note = { name: "চিকেন বিরিয়ানি ₹250", list: [1, 2.5, -3], deep: { on: true } };

test("what goes into a link comes back out", async () => {
  assert.deepEqual(await unpack(await pack(note), isNote), note);
});

test("a packed link is safe to put in a URL", async () => {
  assert.match(await pack(note), /^[A-Za-z0-9_-]+$/);
});

test("a leading # is ignored", async () => {
  assert.deepEqual(await unpack("#" + (await pack(note)), isNote), note);
});

test("a garbage link gives null", async () => {
  assert.equal(await unpack("garbage", isNote), null);
  assert.equal(await unpack("%%%", isNote), null);
});

test("an empty link gives null", async () => {
  assert.equal(await unpack("", isNote), null);
});

test("a cut-off link gives null", async () => {
  const packed = await pack(note);
  assert.equal(await unpack(packed.slice(0, packed.length / 2), isNote), null);
});

test("well-formed data of the wrong shape gives null", async () => {
  assert.equal(await unpack(await pack({ name: 5 }), isNote), null);
});
