import Eleventy from "@11ty/eleventy";

// Builds the site in memory with only the given posts, and returns its pages by address.
export async function build({ posts = {}, mode = "build" } = {}) {
  const fixtures = new Set(Object.keys(posts).map((name) => `./content/posts/${name}.md`));

  const site = new Eleventy("content", "_site", {
    configPath: "eleventy.config.js",
    quietMode: true,
    runMode: mode,
    config(config) {
      config.addPreprocessor("only-fixtures", "md", ({ page }) => (fixtures.has(page.inputPath) ? undefined : false));
      for (const [name, content] of Object.entries(posts)) config.addTemplate(`posts/${name}.md`, content);
    },
  });

  const pages = await site.toJSON().catch((error) => Promise.reject(cause(error)));
  return Object.fromEntries(pages.map(({ url, content }) => [url, content]));
}

// 11ty wraps an error in its own, once for each step that it passes through.
function cause(error) {
  return error.originalError ? cause(error.originalError) : error;
}

export function post({ title = "A title", body = "Some text.", ...rest } = {}) {
  const fields = { title, description: "A line about it.", date: "2027-01-31", ...rest };
  const matter = Object.entries(fields).filter(([, value]) => value !== undefined);
  return `---\n${matter.map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\n${body}\n`;
}
