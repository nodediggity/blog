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
