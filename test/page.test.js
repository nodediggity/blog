import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "./site.js";

test("a page brings its styles with it, and no scripts", async () => {
  const page = (await build())["/"];
  assert.match(page, /<style>:root \{/);
  assert.doesNotMatch(page, /<script|rel="stylesheet"/);
});
