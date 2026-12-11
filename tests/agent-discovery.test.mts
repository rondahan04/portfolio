import { test } from "node:test";
import assert from "node:assert/strict";
import { projects } from "../content/projects.ts";
import {
  a2aAnswer,
  agentCard,
  ardCatalog,
  matchProject,
} from "../lib/agent-discovery.ts";

test("agent card carries every A2A v1.0 required field", () => {
  const card = agentCard();
  for (const key of [
    "name",
    "description",
    "supportedInterfaces",
    "version",
    "capabilities",
    "defaultInputModes",
    "defaultOutputModes",
    "skills",
  ]) {
    assert.ok(key in card, `missing ${key}`);
  }
  const [iface] = card.supportedInterfaces;
  assert.match(iface.url, /^https:\/\/.+\/api\/a2a$/);
  assert.equal(iface.protocolBinding, "JSONRPC");
  for (const skill of card.skills) {
    assert.ok(skill.id && skill.name && skill.description && skill.tags.length);
  }
});

test("ARD catalog entries have identifier, displayName, type and url", () => {
  const { entries } = ardCatalog();
  assert.ok(entries.length > 0);
  for (const e of entries) {
    assert.match(e.identifier, /^urn:air:/);
    assert.ok(e.displayName && e.type && e.url);
    assert.ok(e.representativeQueries.length >= 2 && e.representativeQueries.length <= 5);
  }
});

test("A2A answer picks the named project, else the home page", () => {
  for (const p of projects) {
    assert.equal(matchProject(`tell me about ${p.title}`)?.slug, p.slug);
  }
  assert.equal(matchProject("who are you"), null);
  assert.match(a2aAnswer("any openings?"), /^# /);
});
