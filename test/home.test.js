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

test("the home page links to my GitHub, Twitter and the feed", async () => {
  const elsewhere = section((await build())["/"], "Elsewhere");
  assert.match(elsewhere, /<a href="https:\/\/github\.com\/nodediggity">GitHub<\/a>/);
  assert.match(elsewhere, /<a href="https:\/\/x\.com\/nodediggity">Twitter<\/a>/);
  assert.match(elsewhere, /<a href="\/feed\.xml">RSS<\/a>/);
});

test("before the first post, the home page says that one is coming", async () => {
  assert.match((await build())["/"], /The first post is on its way\./);
  assert.doesNotMatch((await build({ posts: { one: post() } }))["/"], /on its way/);
});
