// What Prism's own grammars miss in the code these posts show.
export default function ({ Prism }) {
  const { languages } = Prism;

  languages.arm64 = {
    comment: /\/\/.*/,
    directive: { pattern: /^\s*\.\w+/m, alias: "keyword" },
    label: { pattern: /^\s*\w+:/m, alias: "function" },
    register: { pattern: /\b(?:[xwvqds]\d{1,2}|sp|lr|fp|[xw]zr)\b/, alias: "class-name" },
    number: /#-?\w+/,
    // After the operands, as Prism matches ^ again in what's left of a line.
    instruction: { pattern: /^(\s*)[a-z][\w.]*/m, lookbehind: true, alias: "keyword" },
    punctuation: /[[\],!]/,
  };

  languages.insertBefore("objectivec", "function", {
    "class-name": /\b(?:NS|CG|UI)[A-Z]\w*\b(?!\s*\()/,
    selector: { pattern: /\b[a-z]\w*(?=:)/, alias: "function" },
    "framework-constant": { pattern: /\bk[A-Z]\w*/, alias: "constant" },
  });

  languages.insertBefore("bash", "function", {
    option: { pattern: /(^|\s)--?[a-z][\w-]*/, lookbehind: true, greedy: true, alias: "parameter" },
    command: { pattern: /(^|\s)(?:brim|codesign|log|simctl|xcrun)(?=\s)/, lookbehind: true, alias: "function" },
  });
}
