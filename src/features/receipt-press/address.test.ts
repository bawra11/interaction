import { test } from "node:test";
import assert from "node:assert/strict";
import { isAddress, SCREEN, whereTo } from "./address.ts";

test("only a real network address counts", () => {
  for (const ok of ["192.168.1.50", "10.0.0.1", "172.16.254.3"]) assert.ok(isAddress(ok), ok);
  for (const bad of ["", "999.1.1.1", "192.168.1", "192.168.1.1.1", "printer.local", "192.168.1.5:9100", " 10.0.0.1 x"]) assert.ok(!isAddress(bad), bad);
});

test("the printer on the screen has an address of its own, anything else is a real printer or nothing", () => {
  assert.ok(isAddress(SCREEN));
  assert.equal(whereTo(SCREEN), "screen");
  assert.equal(whereTo("192.168.1.50"), "real");
  for (const bad of ["", "printer", "192.168.11.", "192.168.11.1111"]) assert.equal(whereTo(bad), "nowhere", bad);
});
