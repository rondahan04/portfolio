import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isUnacceptable,
  parseAccept,
  prefersMarkdown,
  qualityFor,
} from "../lib/content-negotiation.ts";
import {
  AGENT_ROUTES,
  homeMarkdown,
  llmsTxt,
  notFoundMarkdown,
  privacy,
  privacyMarkdown,
  projectMarkdown,
} from "../lib/agent-content.ts";
import { projects } from "../content/projects.ts";
import { site } from "../content/site.ts";

/**
 * Covers the agent-facing surfaces: content negotiation (acceptmarkdown.com),
 * the Markdown renderings, llms.txt, the 404 recovery body and the privacy
 * page's substance. The rendered HTTP behaviour of these - status codes and
 * headers - is verified against a running production build; see
 * `scripts/verify-agent-endpoints.mjs`.
 */

// ── Accept negotiation ────────────────────────────────────────────────

test("parseAccept reads types and q-values, and drops junk", () => {
  const ranges = parseAccept("text/html;q=0.9, text/markdown, */*;q=0.1, garbage");
  assert.deepEqual(ranges, [
    { type: "text", subtype: "html", q: 0.9 },
    { type: "text", subtype: "markdown", q: 1 },
    { type: "*", subtype: "*", q: 0.1 },
  ]);
});

test("qualityFor honours wildcards", () => {
  const ranges = parseAccept("text/*;q=0.5, */*;q=0.1");
  assert.equal(qualityFor(ranges, "text/markdown"), 0.5);
  assert.equal(qualityFor(ranges, "application/json"), 0.1);
  assert.equal(qualityFor(parseAccept("text/html"), "text/markdown"), -1);
});

test("markdown is served only when explicitly asked for and ranked at least as high as HTML", () => {
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.5"), true);
  assert.equal(prefersMarkdown("text/markdown;q=0.9, text/html;q=0.9"), true);

  // A browser. Must keep getting HTML.
  assert.equal(
    prefersMarkdown(
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8",
    ),
    false,
  );
  // curl, uptime checks and link unfurlers. `*/*` is not a request for
  // markdown - answering it with markdown would strip their OG tags.
  assert.equal(prefersMarkdown("*/*"), false);
  assert.equal(prefersMarkdown("text/*"), false);
  assert.equal(prefersMarkdown(null), false);
  assert.equal(prefersMarkdown("text/markdown;q=0"), false);
  assert.equal(prefersMarkdown("text/html, text/markdown;q=0.5"), false);
});

test("406 is reserved for headers that rule out every representation", () => {
  assert.equal(isUnacceptable("application/pdf"), true);
  assert.equal(isUnacceptable("text/html;q=0"), true);
  assert.equal(isUnacceptable(null), false);
  assert.equal(isUnacceptable("*/*"), false);
  assert.equal(isUnacceptable("text/html"), false);
  assert.equal(isUnacceptable("text/markdown"), false);
  assert.equal(isUnacceptable("application/pdf, */*;q=0.1"), false);
});

// ── Markdown renderings ───────────────────────────────────────────────

const isMarkdownDoc = (md: string, heading: string) => {
  assert.ok(md.startsWith(`# ${heading}`), `expected an H1 "${heading}"`);
  assert.ok(md.endsWith("\n"), "expected a trailing newline");
  assert.ok(!md.includes("\n\n\n"), "expected no triple blank lines");
  assert.ok(!md.includes("undefined"), "a template hole leaked into the output");
};

test("home markdown carries identity, contact and every project", () => {
  const md = homeMarkdown();
  isMarkdownDoc(md, `${site.name} - ${site.role}`);
  assert.ok(md.includes(site.email));
  assert.ok(md.includes(site.linkedin));
  assert.ok(md.includes(site.availability));
  for (const p of projects) {
    assert.ok(md.includes(p.title), `home markdown missing ${p.slug}`);
    assert.ok(
      md.includes(`${site.url}/projects/${p.slug}`),
      `home markdown missing link to ${p.slug}`,
    );
  }
});

test("every project renders a complete markdown document", () => {
  for (const p of projects) {
    const md = projectMarkdown(p);
    isMarkdownDoc(md, p.title);
    assert.ok(md.includes(p.summary), `${p.slug}: missing summary`);
    assert.ok(md.includes(p.what), `${p.slug}: missing "what it is"`);
    assert.ok(md.includes(p.honestly), `${p.slug}: missing "honestly"`);
    assert.ok(md.includes("## How it works"), `${p.slug}: missing architecture`);
    for (const link of p.links ?? []) {
      assert.ok(md.includes(link.href), `${p.slug}: missing link ${link.href}`);
    }
  }
});

test("the 404 body names every real page and both machine-readable files", () => {
  const md = notFoundMarkdown("/nope");
  isMarkdownDoc(md, "404 - Page not found");
  assert.ok(md.includes("/nope"), "404 body should name the path that missed");
  for (const route of AGENT_ROUTES) {
    assert.ok(md.includes(`${site.url}${route.path}`), `404 body missing ${route.path}`);
  }
  assert.ok(md.includes("/llms.txt"));
  assert.ok(md.includes("/sitemap.xml"));
});

test("AGENT_ROUTES matches the real route table", () => {
  const paths = AGENT_ROUTES.map((r) => r.path);
  assert.deepEqual(paths, [
    "/",
    ...projects.map((p) => `/projects/${p.slug}`),
    "/developers",
    "/privacy",
  ]);
});

// ── llms.txt ──────────────────────────────────────────────────────────

test("llms.txt follows the llmstxt.org shape", () => {
  const md = llmsTxt();
  isMarkdownDoc(md, site.name);
  const lines = md.split("\n");
  assert.equal(lines[0], `# ${site.name}`);
  // H1, blank, then the blockquote summary.
  assert.ok(lines[2].startsWith("> "), "expected a blockquote summary under the H1");
});

test("llms.txt carries when-to-use guidance, not just a link list", () => {
  const md = llmsTxt();
  assert.ok(md.includes("## When to use this site"), "missing when-to-use section");

  const section = md.split("## When to use this site")[1].split("\n## ")[0];
  assert.ok(section.length > 500, "when-to-use guidance is too thin to be guidance");
  assert.ok(section.includes("How to call it"), "missing calling instructions");
  assert.ok(section.includes(site.availability), "missing availability signal");
  for (const p of projects) {
    assert.ok(section.includes(`\`${p.slug}\``), `when-to-use missing slug ${p.slug}`);
  }
});

test("llms.txt links every project and both machine-readable files", () => {
  const md = llmsTxt();
  for (const p of projects) {
    assert.ok(md.includes(`${site.url}/projects/${p.slug}`), `llms.txt missing ${p.slug}`);
  }
  assert.ok(md.includes(`${site.url}/sitemap.xml`));
  assert.ok(md.includes(`${site.url}/privacy`));
  assert.ok(md.includes(site.github));
  assert.ok(md.includes(site.linkedin));
});

// ── Privacy ───────────────────────────────────────────────────────────

test("the privacy page is substantive, not a stub", () => {
  const prose =
    privacy.intro + privacy.sections.flatMap((s) => s.body).join(" ");
  // The trust-anchor threshold agent audits check for.
  assert.ok(prose.length > 500, `privacy prose is only ${prose.length} chars`);
  assert.ok(privacy.sections.length >= 4);
  const md = privacyMarkdown();
  isMarkdownDoc(md, privacy.title);
  assert.ok(md.includes(site.email), "privacy page must give a way to ask");
  assert.match(privacy.updated, /^\d{4}-\d{2}-\d{2}$/);
});
