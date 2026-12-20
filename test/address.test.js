import assert from "node:assert/strict";
import { test } from "node:test";
import { checkAddress } from "../_includes/address.js";

test("the placeholder address can't be published", () => {
  assert.throws(() => checkAddress("https://blog.example/"), /Set the site's address in _data\/site\.js/);
});

test("a real address can be published", () => {
  assert.doesNotThrow(() => checkAddress("https://brim.bar/"));
});
