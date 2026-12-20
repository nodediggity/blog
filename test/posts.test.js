import assert from "node:assert/strict";
import { test } from "node:test";
import { build, post } from "./site.js";

test("a Markdown file becomes a post, at an address from its name", async () => {
  const pages = await build({ posts: { "my-post": post({ title: "My post", body: "Hello, *world*." }) } });
  assert.match(pages["/posts/my-post/"], /<h1[^>]*>My post<\/h1>/);
  assert.match(pages["/posts/my-post/"], /<p>Hello, <em>world<\/em>\.<\/p>/);
});

test("a post shows the date it was published", async () => {
  const pages = await build({ posts: { "my-post": post({ date: "2027-01-31" }) } });
  assert.match(pages["/posts/my-post/"], /<time datetime="2027-01-31">31 January 2027<\/time>/);
});

test("quotes are curly in text, and left alone in code", async () => {
  const pages = await build({ posts: { "my-post": post({ body: `It's "quoted", and \`let a = "b"\` isn't.` }) } });
  assert.match(pages["/posts/my-post/"], /It’s “quoted”, and <code>let a = (?:"|&quot;)b(?:"|&quot;)<\/code> isn’t\./);
});

test("a heading can be linked to", async () => {
  const pages = await build({ posts: { "my-post": post({ body: "## Finding the sessions" }) } });
  assert.match(pages["/posts/my-post/"], /<h2 id="finding-the-sessions">/);
});
