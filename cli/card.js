/**
 * The card's facts and its renderer. Kept apart from the bin so the portfolio's
 * test suite can import `card` and fail if it drifts from content/site.ts.
 */

export const card = {
  name: "Ron Dahan",
  role: "SDE",
  availability: "Open to SDE internships & student roles",
  tagline:
    "I build systems that survive contact with the real world - flaky sites, noisy video, unreliable APIs.",
  education: "B.Sc. Computer Science, Reichman University",
  links: [
    ["Web", "https://www.rondahan.com"],
    ["GitHub", "https://github.com/rondahan04"],
    ["LinkedIn", "https://www.linkedin.com/in/rondahan04"],
    ["Email", "ron.dahan04@gmail.com"],
    ["CV", "https://www.rondahan.com/ron-dahan-cv.pdf"],
  ],
};

/** Greedy word wrap to `width` columns. */
function wrap(text, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && line.length + 1 + word.length > width) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * @param {{ color?: boolean }} [options] colour on by default; the bin turns
 *   it off for NO_COLOR and for output that is not a terminal.
 */
export function render({ color = true } = {}) {
  const paint = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
  const accent = paint("38;5;79"); // emerald, close to the site's #34d399
  const bold = paint("1");
  const dim = paint("2");

  const label = Math.max(...card.links.map(([k]) => k.length));
  const linkWidth = label + 2 + Math.max(...card.links.map(([, v]) => v.length));
  const inner = Math.max(linkWidth, 46);

  // Each row is [plain text for measuring, painted text for printing].
  const rows = [
    ["", ""],
    [`${card.name} · ${card.role}`, `${bold(accent(card.name))} ${dim("·")} ${bold(card.role)}`],
    [card.availability, card.availability],
    ["", ""],
    ...wrap(card.tagline, inner).map((l) => [l, dim(l)]),
    ["", ""],
    ...card.links.map(([k, v]) => {
      const key = k.padStart(label);
      return [`${key}  ${v}`, `${accent(key)}  ${v}`];
    }),
    ["", ""],
    [card.education, dim(card.education)],
    ["", ""],
  ];

  const pad = 3;
  const width = inner + pad * 2;
  const edge = (l, r) => accent(`${l}${"─".repeat(width)}${r}`);
  const body = rows.map(
    ([plain, painted]) =>
      `${accent("│")}${" ".repeat(pad)}${painted}${" ".repeat(width - pad - plain.length)}${accent("│")}`,
  );
  return [edge("╭", "╮"), ...body, edge("╰", "╯")].join("\n");
}
