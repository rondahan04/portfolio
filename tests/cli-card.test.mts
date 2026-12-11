import { test } from "node:test";
import assert from "node:assert/strict";
import { site } from "../content/site.ts";
import { card, render } from "../cli/card.js";

// The npm package (cli/) is published on its own, so it carries a copy of
// these facts. This is what stops the copy drifting from the site.
test("npx card matches content/site.ts", () => {
  assert.equal(card.name, site.name);
  assert.equal(card.role, site.role);
  assert.equal(card.availability, site.availability);
  assert.equal(card.tagline, site.tagline);
  assert.equal(card.education, `${site.education.degree}, ${site.education.school}`);
  const links = Object.fromEntries(card.links);
  assert.equal(links.Web, site.url);
  assert.equal(links.GitHub, site.github);
  assert.equal(links.LinkedIn, site.linkedin);
  assert.equal(links.Email, site.email);
  assert.equal(links.CV, `${site.url}${site.cvHref}`);
});

test("npx card never prints the phone number", () => {
  const out = render({ color: false });
  assert.ok(!out.includes(site.phoneParts.join("")));
  assert.ok(!out.includes(site.phoneParts.slice(1).join("")));
});

test("npx card rows are all the same width", () => {
  const widths = new Set(render({ color: false }).split("\n").map((l: string) => [...l].length));
  assert.equal(widths.size, 1);
});
