import assert from "node:assert/strict";
import { test } from "node:test";
import { build, post } from "./site.js";

async function code(language, source) {
  const pages = await build({ posts: { "my-post": post({ body: `\`\`\`${language}\n${source}\n\`\`\`` }) } });
  return pages["/posts/my-post/"].match(/<pre[^>]*>([\s\S]*)<\/pre>/)[1];
}

test("code is highlighted when the site is built", async () => {
  assert.match(await code("swift", "let answer = 42"), /<span class="token keyword">let<\/span>/);
});

test("Objective-C types, methods and constants are highlighted", async () => {
  const html = await code("objectivec", "CGVirtualDisplay *display;\n[display applySettings:kCGDefault];");
  assert.match(html, /<span class="token class-name">CGVirtualDisplay<\/span>/);
  assert.match(html, /<span class="token selector function">applySettings<\/span>/);
  assert.match(html, /<span class="token framework-constant constant">kCGDefault<\/span>/);
});

test("Apple's command line tools and their options are highlighted", async () => {
  const html = await code("sh", "xcrun simctl list --max-context");
  assert.match(html, /<span class="token command function">xcrun<\/span> <span class="token command function">simctl<\/span>/);
  assert.match(html, /<span class="token option parameter">--max-context<\/span>/);
});

test("arm64 assembly is highlighted", async () => {
  const html = await code("arm64", "str  x19, [sp, #16]  // keep it");
  const tokens = [...html.matchAll(/<span class="token (\w+)[^>]*>([^<]*)/g)].map(([, kind, text]) => [kind, text]);
  assert.deepEqual(tokens.filter(([kind]) => kind !== "punctuation"), [
    ["instruction", "str"],
    ["register", "x19"],
    ["register", "sp"],
    ["number", "#16"],
    ["comment", "// keep it"],
  ]);
});
