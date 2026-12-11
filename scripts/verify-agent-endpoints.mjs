#!/usr/bin/env node
/**
 * End-to-end check of the agent-facing surfaces against a running server.
 *
 *   npm run build && npx next start -p 3100
 *   node scripts/verify-agent-endpoints.mjs http://localhost:3100
 *
 * Point it at https://www.rondahan.com after a deploy to verify production -
 * particularly the `Vary: Accept` on the HTML variant, which `next start`
 * clobbers locally (see the note in next.config.ts) and the edge does not.
 *
 * The unit tests cover the content; this covers status codes and headers,
 * which only exist once something is serving.
 */

import { projects } from "../content/projects.ts";

const base = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const MD = "text/markdown";

let failures = 0;

function check(label, ok, detail = "") {
  const mark = ok ? "PASS" : "FAIL";
  if (!ok) failures++;
  console.log(`${mark}  ${label}${detail ? ` - ${detail}` : ""}`);
}

async function get(path, accept) {
  const res = await fetch(base + path, {
    headers: accept ? { Accept: accept } : {},
    redirect: "manual",
  });
  return { res, body: await res.text() };
}

const varyHas = (res, token) =>
  (res.headers.get("vary") ?? "").toLowerCase().includes(token.toLowerCase());

const pages = ["/", "/privacy", ...projects.map((p) => `/projects/${p.slug}`)];

console.log(`Verifying ${base}\n`);

// 1. Real 404 with a Markdown recovery body.
{
  const html = await get("/this-path-does-not-exist", "text/html");
  check("404: HTML variant returns 404", html.res.status === 404, `got ${html.res.status}`);
  check(
    "404: HTML body points at the sitemap and llms.txt",
    html.body.includes("/sitemap.xml") && html.body.includes("/llms.txt"),
  );
  check(
    "404: HTML body carries a Markdown recovery block",
    html.body.includes("404 - Page not found") && html.body.includes("Where to look instead"),
  );

  const md = await get("/this-path-does-not-exist", MD);
  check("404: Markdown variant returns 404", md.res.status === 404, `got ${md.res.status}`);
  check(
    "404: Markdown variant is text/markdown",
    (md.res.headers.get("content-type") ?? "").startsWith(MD),
    md.res.headers.get("content-type") ?? "",
  );
  check("404: Markdown variant varies on Accept", varyHas(md.res, "accept"));
  check("404: Markdown body starts with an H1", md.body.startsWith("# 404"));
}

// 2. acceptmarkdown.com compliance on every page.
for (const path of pages) {
  const { res, body } = await get(path, MD);
  const type = res.headers.get("content-type") ?? "";
  check(`${path}: Accept: text/markdown -> 200`, res.status === 200, `got ${res.status}`);
  check(`${path}: -> ${MD}`, type.startsWith(MD), type);
  check(`${path}: charset declared`, type.includes("charset=utf-8"), type);
  check(`${path}: Vary includes Accept`, varyHas(res, "accept"), res.headers.get("vary") ?? "");
  check(`${path}: body is a Markdown document`, body.trimStart().startsWith("#"));

  // The same path under /md/ must agree with the negotiated variant.
  const direct = await get(path === "/" ? "/md" : `/md${path}`);
  check(`${path}: /md variant matches the negotiated one`, direct.body === body);
}

// 3. Browsers and generic clients must keep getting HTML.
for (const accept of [
  "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8",
  "*/*",
]) {
  const { res } = await get("/", accept);
  check(
    `Accept: ${accept.slice(0, 24)}... still gets HTML`,
    (res.headers.get("content-type") ?? "").startsWith("text/html"),
    res.headers.get("content-type") ?? "",
  );
}

// 4. 406 for a request that rules out everything we can serve.
{
  const { res } = await get("/", "application/pdf");
  check("Accept: application/pdf -> 406", res.status === 406, `got ${res.status}`);
}

// 5. Machine-readable files.
{
  const llms = await get("/llms.txt");
  check("/llms.txt: 200", llms.res.status === 200, `got ${llms.res.status}`);
  check(
    "/llms.txt: text/markdown",
    (llms.res.headers.get("content-type") ?? "").startsWith(MD),
    llms.res.headers.get("content-type") ?? "",
  );
  check("/llms.txt: has when-to-use guidance", llms.body.includes("## When to use this site"));
  for (const p of projects) {
    check(`/llms.txt: links ${p.slug}`, llms.body.includes(`/projects/${p.slug}`));
  }

  const sitemap = await get("/sitemap.xml");
  check("/sitemap.xml: 200", sitemap.res.status === 200, `got ${sitemap.res.status}`);
  check("/sitemap.xml: lists /privacy", sitemap.body.includes("/privacy"));

  const robots = await get("/robots.txt");
  check("/robots.txt: 200", robots.res.status === 200, `got ${robots.res.status}`);
}

// 6. Trust anchors and JSON-LD identity.
{
  const home = await get("/", "text/html");
  const ld = home.body.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  );
  check("home: has JSON-LD", Boolean(ld));
  if (ld) {
    const graph = JSON.parse(ld[1].replace(/\\u003c/g, "<"))["@graph"];
    const person = graph.find((n) => n["@type"] === "Person");
    check("home: JSON-LD declares a Person", Boolean(person));
    check("home: Person has name, url, description", Boolean(person?.name && person?.url && person?.description));
    check("home: Person has sameAs profiles", (person?.sameAs ?? []).length >= 2);
  }

  const project = await get(`/projects/${projects[0].slug}`, "text/html");
  check("project: has JSON-LD", project.body.includes("application/ld+json"));

  for (const [path, expected] of [
    ["/about", 307],
    ["/contact", 307],
    ["/privacy", 200],
  ]) {
    const { res } = await get(path, "text/html");
    check(`${path}: ${expected}`, res.status === expected, `got ${res.status}`);
  }
}

// 7. Discovery surfaces added for the Ora rescan (2026-12-11).
{
  const md = await get("/md", MD);
  check("/md with Accept: text/markdown is 200", md.res.status === 200, `got ${md.res.status}`);

  for (const path of ["/index.md", "/privacy.md", `/projects/${projects[0].slug}.md`]) {
    const { res, body } = await get(path);
    check(`${path}: markdown`, res.status === 200 && body.startsWith("# "), `got ${res.status}`);
  }

  const card = await get("/.well-known/agent-card.json");
  const cardJson = JSON.parse(card.body);
  check("agent card: 200 with skills", card.res.status === 200 && cardJson.skills?.length > 0);

  const ard = await get("/.well-known/ard.json");
  check("ard.json: 200 with entries", ard.res.status === 200 && JSON.parse(ard.body).entries?.length > 0);

  const res = await fetch(base + "/api/a2a", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "SendMessage",
      params: { message: { messageId: "m1", role: "ROLE_USER", parts: [{ text: projects[0].title }] } },
    }),
  });
  const rpc = await res.json();
  check(
    "A2A SendMessage answers with the named project",
    rpc.result?.message?.parts?.[0]?.text?.startsWith(`# ${projects[0].title}`),
  );

  const home = await get("/", "text/html");
  check("home: Link header names ard.json", (home.res.headers.get("link") ?? "").includes("ard.json"));
}

console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) failed.`}`);
process.exit(failures === 0 ? 0 : 1);
