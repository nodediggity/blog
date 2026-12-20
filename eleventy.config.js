import { IdAttributePlugin } from "@11ty/eleventy";

export default function (config) {
  const publishing = process.env.ELEVENTY_RUN_MODE === "build";

  // Drafts show with `npm start`, and are left out of `npm run build`.
  config.addPreprocessor("drafts", "md", (data) => {
    if (data.draft) return publishing ? false : undefined;
    if (!data.date) throw new Error(`${data.page.inputPath} needs a date, or draft: true.`);
  });

  config.addPlugin(IdAttributePlugin);

  config.addFilter("readableDate", (date) =>
    new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(date),
  );
  config.addFilter("isoDate", (date) => date.toISOString().slice(0, 10));

  // Curly quotes and proper dashes, outside code.
  config.amendLibrary("md", (md) => md.set({ typographer: true }));
}

export const config = {
  dir: { input: "content", includes: "../_includes", data: "../_data", output: "_site" },
  markdownTemplateEngine: false,
  htmlTemplateEngine: "njk",
};
