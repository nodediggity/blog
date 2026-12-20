import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "./site.js";

test("the home page has my name as its heading", async () => {
  const pages = await build();
  assert.match(pages["/"], /<h1[^>]*>Gordon Smith<\/h1>/);
});
