import { IdAttributePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { checkAddress } from "./_includes/address.js";
import codeLines from "./_includes/code-lines.js";
import languages from "./_includes/languages.js";
import site from "./_data/site.js";

export default function (config) {
  const publishing = process.env.ELEVENTY_RUN_MODE === "build";

  if (process.env.PUBLISH) checkAddress(site.url);

  // Drafts show with `npm start`, and are left out of `npm run build`.
  config.addPreprocessor("drafts", "md", (data) => {
    if (data.draft) return publishing ? false : undefined;
    if (!data.date) throw new Error(`${data.page.inputPath} needs a date, or draft: true.`);
  });

  config.addPassthroughCopy({ public: "/" });
  config.addPlugin(IdAttributePlugin);
  config.addPlugin(syntaxHighlight, {
    languages: ["bash", "objectivec"],
    init: languages,
  });
  config.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 0 },
    metadata: {
      language: site.language,
      title: site.title,
      subtitle: site.description,
      base: site.url,
      author: { name: site.author },
    },
  });

  config.addFilter("readableDate", (date) =>
    new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(date),
  );
  config.addFilter("isoDate", (date) => date.toISOString().slice(0, 10));
  config.addFilter("absolute", (path) => new URL(path, site.url).href);

  // Curly quotes and proper dashes, outside code.
  config.amendLibrary("md", (md) => md.set({ typographer: true }));

  config.amendLibrary("md", (md) => {
    const fence = md.renderer.rules.fence;
    md.renderer.rules.fence = (...args) => codeLines(fence(...args));
  });

  // A wide table scrolls by itself, so the page never does.
  config.amendLibrary("md", (md) => {
    md.renderer.rules.table_open = () => '<div class="table" tabindex="0"><table>\n';
    md.renderer.rules.table_close = () => "</table></div>\n";
  });
}

export const config = {
  dir: { input: "content", includes: "../_includes", data: "../_data", output: "_site" },
  markdownTemplateEngine: false,
  htmlTemplateEngine: "njk",
};
