import assert from "node:assert/strict";
import { test } from "node:test";
import { build, post } from "./site.js";

const draft = post({ title: "Unfinished", date: undefined, draft: true });

test("a draft is left out of the published site", async () => {
  const pages = await build({ posts: { draft } });
  assert.equal(pages["/posts/draft/"], undefined);
  assert.doesNotMatch(pages["/"], /Unfinished/);
});

test("a draft shows in the preview, marked as one", async () => {
  const pages = await build({ posts: { draft }, mode: "serve" });
  assert.match(pages["/posts/draft/"], /<p class="date">Draft<\/p>/);
  assert.match(pages["/"], /Unfinished/);
});

test("a post that's neither dated nor a draft stops the build", async () => {
  await assert.rejects(build({ posts: { undated: post({ date: undefined }) } }), /undated\.md needs a date, or draft: true/);
});
