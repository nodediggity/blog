import assert from "node:assert/strict";
import { test } from "node:test";
import site from "../_data/site.js";
import { build, post } from "./site.js";

const address = (path) => new URL(path, site.url).href;

test("a post describes itself to search engines and link previews", async () => {
  const posts = { "my-post": post({ title: "My post", description: "What it's about." }) };
  const page = (await build({ posts }))["/posts/my-post/"];
  for (const tag of [
    "<title>My post · Gordon Smith</title>",
    '<meta name="description" content="What it&#39;s about.">',
    `<link rel="canonical" href="${address("/posts/my-post/")}">`,
    '<meta property="og:title" content="My post">',
    '<meta property="og:description" content="What it&#39;s about.">',
    `<meta property="og:url" content="${address("/posts/my-post/")}">`,
    '<meta property="og:type" content="article">',
  ]) {
    assert.ok(page.includes(tag), tag);
  }
});

test("the home page is described by the site's own title and description", async () => {
  const page = (await build())["/"];
  assert.ok(page.includes("<title>Gordon Smith</title>"));
  assert.ok(page.includes(`<meta name="description" content="${site.description}">`));
  assert.ok(page.includes('<meta property="og:type" content="website">'));
});

test("the sitemap lists the home page and published posts", async () => {
  const posts = { done: post(), draft: post({ date: undefined, draft: true }) };
  const sitemap = (await build({ posts }))["/sitemap.xml"];
  const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(listed, [address("/"), address("/posts/done/")]);
});

test("addresses are on gordonsmith.dev", async () => {
  assert.ok((await build())["/"].includes('<link rel="canonical" href="https://gordonsmith.dev/">'));
});
