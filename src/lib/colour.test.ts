import { test } from "node:test";
import assert from "node:assert/strict";
import { contrast } from "./colour.ts";

test("contrast follows the web's own rule", () => {
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
  assert.equal(contrast("#123456", "#123456"), 1);
});
