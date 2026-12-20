import assert from "node:assert/strict";
import { test } from "node:test";
import site from "../_data/site.js";
import { build, post } from "./site.js";

test("the feed carries every published post in full", async () => {
  const posts = { done: post({ title: "Done", body: "All of it." }), draft: post({ title: "Unfinished", date: undefined, draft: true }) };
  const feed = (await build({ posts }))["/feed.xml"];
  assert.match(feed, /<title>Done<\/title>/);
  assert.ok(feed.includes(`<link href="${new URL("/posts/done/", site.url)}" />`), feed);
  assert.match(feed, /All of it\./);
  assert.doesNotMatch(feed, /Unfinished/);
});

test("a page tells feed readers where the feed is", async () => {
  const page = (await build())["/"];
  assert.match(page, /<link rel="alternate" href="\/feed\.xml" type="application\/atom\+xml"/);
});
