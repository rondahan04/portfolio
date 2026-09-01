/**
 * Accept-header parsing for the markdown content negotiation described at
 * https://acceptmarkdown.com (RFC 9110 §12.5.1 semantics, RFC 7763 media type).
 *
 * Deliberately conservative: markdown is served ONLY when the client asks for
 * `text/markdown` by name and ranks it at least as high as HTML. A browser
 * sending `text/html,application/xhtml+xml,...,*\/*;q=0.8` keeps getting HTML,
 * and so does a social-card scraper sending `*\/*` — serving those markdown
 * would strip the OG tags they came for.
 */

export const MARKDOWN_TYPE = "text/markdown; charset=utf-8";

/** Media types this site can produce for a page URL, best first. */
export const SUPPORTED_TYPES = ["text/html", "text/markdown", "text/plain"] as const;

type Range = { type: string; subtype: string; q: number };

/** Parses an Accept header into ranges. Malformed parts are dropped, not thrown. */
export function parseAccept(header: string | null | undefined): Range[] {
  if (!header) return [];
  const ranges: Range[] = [];
  for (const part of header.split(",")) {
    const [raw, ...params] = part.trim().split(";");
    const value = raw.trim().toLowerCase();
    if (!value.includes("/")) continue;
    const [type, subtype] = value.split("/", 2);
    if (!type || !subtype) continue;

    let q = 1;
    for (const param of params) {
      const [k, v] = param.split("=", 2);
      if (k?.trim().toLowerCase() !== "q") continue;
      const parsed = Number.parseFloat(v ?? "");
      // An unparseable q is treated as the default 1, per RFC 9110.
      q = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 1) : 1;
    }
    ranges.push({ type, subtype, q });
  }
  return ranges;
}

/** Highest q-value the header assigns to `mediaType`, honouring wildcards. */
export function qualityFor(ranges: Range[], mediaType: string): number {
  const [type, subtype] = mediaType.toLowerCase().split("/", 2);
  let best = -1;
  for (const r of ranges) {
    const matches =
      (r.type === type || r.type === "*") &&
      (r.subtype === subtype || r.subtype === "*");
    if (matches && r.q > best) best = r.q;
  }
  return best;
}

/**
 * True when the client explicitly named `text/markdown` and ranked it at or
 * above `text/html`. The explicit-name requirement is what keeps `*\/*`
 * clients (curl, link unfurlers, uptime checks) on the HTML variant.
 */
export function prefersMarkdown(header: string | null | undefined): boolean {
  const ranges = parseAccept(header);
  const named = ranges.some((r) => r.type === "text" && r.subtype === "markdown");
  if (!named) return false;

  const md = qualityFor(ranges, "text/markdown");
  if (md <= 0) return false;
  return md >= qualityFor(ranges, "text/html");
}

/**
 * True when the header is present and rules out every representation we can
 * produce — the one case where 406 is the correct answer rather than a
 * gratuitous failure. A missing or empty header accepts anything.
 */
export function isUnacceptable(header: string | null | undefined): boolean {
  const ranges = parseAccept(header);
  if (ranges.length === 0) return false;
  return SUPPORTED_TYPES.every((t) => qualityFor(ranges, t) <= 0);
}
