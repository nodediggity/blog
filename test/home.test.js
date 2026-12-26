import assert from "node:assert/strict";
import { test } from "node:test";
import { build, post } from "./site.js";

function section(page, heading) {
  return page.match(new RegExp(`<h2[^>]*>${heading}</h2>[\\s\\S]*?</section>`))?.[0] ?? "";
}

test("the home page has my name as its heading", async () => {
  const pages = await build();
  assert.match(pages["/"], /<h1[^>]*>Gordon Smith<\/h1>/);
});

test("the home page lists posts, newest first", async () => {
  const pages = await build({
    posts: {
      newer: post({ title: "Newer", description: "Came second.", date: "2027-02-14" }),
      older: post({ title: "Older", description: "Came first.", date: "2027-01-31" }),
    },
  });
  const entries = [...section(pages["/"], "Writing").matchAll(/<a href="(.*?)"><strong>(.*?)<\/strong><span>(.*?)<\/span>/g)];
  assert.deepEqual(entries.map(([, ...entry]) => entry), [
    ["/posts/newer/", "Newer", "Came second."],
    ["/posts/older/", "Older", "Came first."],
  ]);
});

test("the home page introduces me and how I work", async () => {
  const page = (await build())["/"];
  assert.match(page, /I build apps for the Mac and iPhone, and I care about how they’re made/);
});

test("the home page lists my projects", async () => {
  const projects = section((await build())["/"], "Projects");
  assert.match(projects, /<a href="https:\/\/brim\.bar"><strong>Brim<\/strong><span>/);
  assert.match(projects, /<strong>spotlight-exclude<\/strong>/);
  assert.match(projects, /<a href="https:\/\/stackpose\.com"><strong>stackpose<\/strong><span>/);
});

test("the home page links to my GitHub, Twitter, npm and the feed, as named icons", async () => {
  const elsewhere = section((await build())["/"], "Elsewhere");
  const links = [...elsewhere.matchAll(/<a href="(.*?)" aria-label="(.*?)"[^>]*><svg[^>]*aria-hidden="true"/g)];
  assert.deepEqual(links.map(([, ...link]) => link), [
    ["https://github.com/nodediggity", "GitHub"],
    ["https://x.com/nodediggity", "Twitter"],
    ["https://www.npmjs.com/~nodediggity", "npm"],
    ["/feed.xml", "RSS"],
  ]);
});

test("before the first post, the home page says that one is coming", async () => {
  assert.match((await build())["/"], /The first post is on its way\./);
  assert.doesNotMatch((await build({ posts: { one: post() } }))["/"], /on its way/);
});
