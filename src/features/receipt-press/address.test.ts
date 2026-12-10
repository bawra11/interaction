import { test } from "node:test";
import assert from "node:assert/strict";
import { isAddress } from "./address.ts";

test("only a real network address counts", () => {
  for (const ok of ["192.168.1.50", "10.0.0.1", "172.16.254.3"]) assert.ok(isAddress(ok), ok);
  for (const bad of ["", "999.1.1.1", "192.168.1", "192.168.1.1.1", "printer.local", "192.168.1.5:9100", " 10.0.0.1 x"]) assert.ok(!isAddress(bad), bad);
});
