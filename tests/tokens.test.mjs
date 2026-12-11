import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

/* design/tokens.json is byte-identical in andrescultori/hub (design/tokens.json).
   This test checks css/site.css against it; the hub has the mirror test for
   src/index.css. Nothing is fetched across repos. See design/tokens.md. */

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8");
const css = read("css/site.css");
const tokens = JSON.parse(read("design/tokens.json"));
const rootBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const declared = (name) => {
  const m = rootBlock.match(new RegExp(`--${name}:\\s*([^;]+);`));
  return m ? m[1].trim().toLowerCase() : undefined;
};

test("tokens.json has the 13 shared tokens", () => {
  assert.deepEqual(Object.keys(tokens.shared), [
    "bg", "surface", "surface-2", "ink", "ink-2", "muted", "line", "line-soft",
    "accent", "accent-hover", "accent-soft", "accent-2", "on-accent",
  ]);
});

for (const [name, value] of Object.entries(tokens.shared)) {
  test(`css/site.css --${name} matches design/tokens.json (${value})`, () => {
    assert.equal(declared(name), value.toLowerCase());
  });
}

test("fonts are the shared pair", () => {
  assert.ok(css.includes(`"${tokens.fonts.body}"`));
  assert.ok(css.includes(`"${tokens.fonts.display}"`));
});

test("portfolio-side radii recorded under differs still match", () => {
  for (const [name, value] of Object.entries(tokens.differs.radii.portfolio)) {
    assert.equal(declared(name.replace(/^--/, "")), value);
  }
});

test("/follow/ keeps its own status colors, as recorded under differs", () => {
  const follow = read("css/follow.css");
  for (const [name, value] of Object.entries(tokens.differs.status.follow)) {
    assert.match(follow, new RegExp(`${name}:\\s*${value}`, "i"));
  }
});

test("the old violet accent is gone from the repo's CSS", () => {
  for (const f of ["css/site.css", "css/follow.css"]) assert.doesNotMatch(read(f), /#5b4cf0/i);
});

test("design/tokens.md exists next to the JSON", () => {
  assert.ok(read("design/tokens.md").includes("Midnight/Electric"));
});
