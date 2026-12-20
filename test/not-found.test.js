import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "./site.js";

test("an unknown address gets a page that leads home", async () => {
  const pages = await build();
  assert.match(pages["/404.html"], /<h1[^>]*>Not found<\/h1>/);
  assert.match(pages["/404.html"], /<a href="\/">Go to the home page<\/a>/);
});
