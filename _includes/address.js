export function checkAddress(url) {
  if (new URL(url).hostname.endsWith(".example")) {
    throw new Error("Set the site's address in _data/site.js before publishing.");
  }
}
