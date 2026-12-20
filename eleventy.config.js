export default function (config) {
  config.addFilter("readableDate", (date) =>
    new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(date),
  );
  config.addFilter("isoDate", (date) => date.toISOString().slice(0, 10));
}

export const config = {
  dir: { input: "content", includes: "../_includes", data: "../_data", output: "_site" },
  markdownTemplateEngine: false,
  htmlTemplateEngine: "njk",
};
