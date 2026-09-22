import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { projects } from "../content/projects.ts";
import { site } from "../content/site.ts";

/**
 * Smoke tests for the data-driven content. The Next build type-checks and
 * statically renders every page, but it does NOT verify that a referenced
 * asset (a game build, a video, an image, the CV) actually exists on disk.
 * A typo'd `src` renders a broken page in production and passes the build.
 * These tests close that gap: they resolve every public path and fail if the
 * file is missing.
 */

const publicPath = (p: string) =>
  fileURLToPath(new URL(`../public${p}`, import.meta.url));

// A path we serve from /public: site-absolute, no external URLs here.
const isPublicPath = (p: string) => p.startsWith("/") && !p.startsWith("//");

test("every project has the required identity fields", () => {
  const seen = new Set<string>();
  for (const p of projects) {
    assert.match(p.slug, /^[a-z0-9-]+$/, `bad slug: ${p.slug}`);
    assert.ok(!seen.has(p.slug), `duplicate slug: ${p.slug}`);
    seen.add(p.slug);
    assert.ok(p.title?.trim(), `${p.slug}: missing title`);
    assert.ok(p.tagline?.trim(), `${p.slug}: missing tagline`);
    assert.ok(p.accent?.dark && p.accent?.light, `${p.slug}: missing accent`);
  }
});

test("every referenced public asset exists on disk", () => {
  for (const p of projects) {
    if (p.playHref && isPublicPath(p.playHref)) {
      assert.ok(existsSync(publicPath(p.playHref)), `${p.slug}: playHref missing → ${p.playHref}`);
    }
    const mediaItems = [...(p.cover ? [p.cover] : []), ...(p.media ?? [])];
    for (const m of mediaItems) {
      for (const asset of [m.src, m.poster]) {
        if (asset && isPublicPath(asset)) {
          assert.ok(existsSync(publicPath(asset)), `${p.slug}: media missing → ${asset}`);
        }
      }
    }
    // Both variants: the dark one is only shown under a theme the build never
    // renders, so a missing file there would ship unnoticed.
    for (const s of [...(p.showcase ?? []), ...(p.tour ?? [])]) {
      for (const asset of [s.light, s.dark]) {
        assert.ok(isPublicPath(asset), `${p.slug}: screen is not a public path → ${asset}`);
        assert.ok(existsSync(publicPath(asset)), `${p.slug}: screen missing → ${asset}`);
      }
      assert.ok(s.label.trim() && s.note.trim() && s.alt.trim(), `${p.slug}: screen missing copy`);
    }
  }
});

test("a showcase is at most three screens", () => {
  for (const p of projects) {
    assert.ok(
      (p.showcase?.length ?? 0) <= 3,
      `${p.slug}: showcase has ${p.showcase?.length} screens, the header fits three`,
    );
  }
});

test("cvHref, if set, points at a real file", () => {
  if (site.cvHref && isPublicPath(site.cvHref)) {
    assert.ok(existsSync(publicPath(site.cvHref)), `cvHref missing → ${site.cvHref}`);
  }
});
