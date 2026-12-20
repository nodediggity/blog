// Puts each line of a code block in an element of its own, so a long line wraps under itself, two characters in.
export default function (html) {
  return html.replace(/(<code[^>]*>)([\s\S]*)(<\/code>)/, (_, start, code, end) => start + lines(code) + end);
}

function lines(code) {
  let open = [];
  return code
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => {
      const indent = line.match(/^ */)[0].length;
      // Otherwise a long first word drops to the next line on a phone, and leaves a blank one behind.
      const firstWord = line.replace(/<[^>]+>/g, "").trim().split(" ")[0];
      const long = indent && firstWord.length > 20 ? " long" : "";
      const reopened = open.join("");
      // A token can run over several lines, so it's closed at each line's end and opened again on the next.
      for (const tag of line.match(/<\/?span[^>]*>/g) ?? []) {
        if (tag.startsWith("</")) open.pop();
        else open.push(tag);
      }
      const closed = "</span>".repeat(open.length);
      const style = indent ? ` style="--indent:${indent}"` : "";
      return `<span class="line${long}"${style}>${reopened}${line}${closed}\n</span>`;
    })
    .join("");
}
