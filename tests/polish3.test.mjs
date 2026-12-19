import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { firstSentence } from "../scripts/lib/render-home.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(path.join(ROOT, "css", "site.css"), "utf8");

test("home cards keep the first sentence only", () => {
  assert.equal(firstSentence("Web app for a body shop. Before it, quotes were on paper."), "Web app for a body shop.");
  assert.equal(firstSentence("One sentence only."), "One sentence only.");
  assert.equal(firstSentence("Cuts costs by 80% (see v2.0 notes). Next."), "Cuts costs by 80% (see v2.0 notes).");
  assert.equal(firstSentence(""), "");
  assert.equal(firstSentence("No final period"), "No final period");
});

test("About links are underlined and heading highlights are not link-blue", () => {
  assert.match(css, /\.about-links a \{[^}]*text-decoration: underline/);
  assert.match(css, /\.hl \{ color: var\(--accent-2\); \}/);
});
