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

test("each line is an element that knows its indent, so it can wrap under itself", async () => {
  const html = await code("", "one\n    two");
  assert.match(html, /<span class="line">one\n<\/span><span class="line" style="--indent:4">    two\n<\/span>/);
});

test("a token that runs over two lines is closed on the first and reopened on the second", async () => {
  const html = await code("swift", "/* one\ntwo */");
  const comment = '<span class="token comment">';
  assert.ok(html.includes(`<span class="line">${comment}/* one</span>\n</span><span class="line">${comment}two */</span>\n</span>`), html);
});

test("an indented line that starts with a long word may break inside it", async () => {
  assert.match(await code("", "    /a/path/that/is/wider/than/a/phone"), /<span class="line long"/);
});

test("the code itself never changes", async () => {
  const source = 'if a {\n\n    print("one")  // two\n}';
  const text = (await code("swift", source)).replace(/<[^>]+>/g, "").replaceAll("&quot;", '"');
  assert.equal(text.trimEnd(), source);
});
