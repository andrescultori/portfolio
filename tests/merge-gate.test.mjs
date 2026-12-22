import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decide, globToRegExp, report, reviewVerdict } from "../.github/merge-gate/gate.mjs";

const SHA = "a".repeat(40);
const config = {
  mode: "dry-run", base: ["main"], maxFiles: 5, maxLines: 100, requiredChecks: ["check"],
  auto: ["css/**", "docs/**"], ask: ["docs/legal/**"], testsAddOnly: ["tests/*.test.mjs"], needsEvidence: ["css/**"],
};
const file = (filename, extra = {}) => ({ filename, status: "modified", additions: 3, deletions: 1, ...extra });
const run = (over = {}, files = [file("docs/a.md")]) =>
  decide({
    config, owner: "me", files,
    checks: over.checks ?? [{ id: 1, name: "check", status: "completed", conclusion: "success" }],
    comments: over.comments ?? [{ user: { login: "me" }, body: `ok\nagent-review: approve ${SHA}` }],
    pr: {
      state: "open", draft: false, mergeable: true, labels: [], user: { login: "me" }, body: "",
      head: { sha: SHA, repo: { full_name: "me/r" } }, base: { ref: "main", repo: { full_name: "me/r" } },
      changed_files: files.length, additions: 3, deletions: 1, ...over.pr,
    },
  });

test("globs", () => {
  assert.ok(globToRegExp("**/CLAUDE.md").test("CLAUDE.md"));
  assert.ok(globToRegExp("**/*.sql").test("a/b/c.sql"));
  assert.ok(!globToRegExp("css/*").test("css/a/b.css"));
  assert.ok(!globToRegExp("css/**").test("xcss/a.css"));
});

test("a small, reviewed, green docs PR is low risk", () => assert.equal(run().state, "merge"));

test("protected paths always ask, even if the config lists them as auto", () => {
  for (const f of ["supabase/migrations/1.sql", ".github/workflows/x.yml", ".claude/settings.json", "CLAUDE.md", "package.json", ".env.local", "docs/legal/terms.md"]) {
    assert.equal(run({}, [file(f)]).state, "ask", f);
  }
});

test("one risky file is enough, and a rename out of a protected path is caught", () => {
  assert.equal(run({}, [file("docs/a.md"), file("js/pay.js")]).state, "ask");
  assert.equal(run({}, [file("docs/a.md", { status: "renamed", previous_filename: ".github/workflows/x.yml" })]).state, "ask");
});

test("tests may be added, not removed or rewritten", () => {
  assert.equal(run({}, [file("tests/a.test.mjs", { status: "added", deletions: 0 })]).state, "merge");
  assert.equal(run({}, [file("tests/a.test.mjs")]).state, "ask");
});

test("size, base branch, fork, hold label, conflict and truncated file list ask", () => {
  for (const pr of [
    { additions: 500 }, { changed_files: 9 }, { base: { ref: "prod", repo: { full_name: "me/r" } } },
    { head: { sha: SHA, repo: { full_name: "x/r" } } }, { user: { login: "x" } }, { labels: [{ name: "hold" }] }, { mergeable: false },
  ]) assert.equal(run({ pr }).state, "ask", JSON.stringify(pr));
});

test("checks: failed, running or missing wait; the latest run counts", () => {
  assert.equal(run({ checks: [] }).state, "wait");
  assert.equal(run({ checks: [{ id: 1, name: "check", status: "in_progress" }] }).state, "wait");
  assert.equal(run({ checks: [{ id: 1, name: "check", status: "completed", conclusion: "success" }, { id: 2, name: "check", status: "completed", conclusion: "failure" }] }).state, "wait");
});

test("the review must be the owner's, approve, and match this exact commit", () => {
  const c = (login, body) => ({ user: { login }, body });
  assert.equal(run({ comments: [] }).state, "wait");
  assert.equal(run({ comments: [c("stranger", `agent-review: approve ${SHA}`)] }).state, "wait");
  assert.equal(run({ comments: [c("me", `agent-review: approve ${"b".repeat(40)}`)] }).state, "wait");
  assert.equal(run({ comments: [c("me", `agent-review: approve ${SHA}`), c("me", `agent-review: changes ${SHA}`)] }).state, "wait");
  assert.equal(reviewVerdict([c("me", `see "agent-review: approve ${SHA}" above`)], "me"), null);
});

test("a visual change needs evidence", () => {
  const css = [file("css/a.css")];
  assert.equal(run({}, css).state, "wait");
  assert.equal(run({ pr: { body: "## Evidence\n<!-- https://x -->\nnone" } }, css).state, "wait");
  assert.equal(run({ pr: { body: "## What\nx\n\n## Evidence\nPreview: https://x.pages.dev\n\n## Next\ny" } }, css).state, "merge");
});

test("dry-run says nothing was merged", () => {
  assert.match(report({ decision: run(), pr: { head: { sha: SHA } }, mode: "dry-run" }), /would merge.*nothing was merged/);
});

test("the workflow can only merge when the config is live", () => {
  const cfg = JSON.parse(readFileSync(new URL("../.github/merge-gate/config.json", import.meta.url), "utf8"));
  const yml = readFileSync(new URL("../.github/workflows/merge-gate.yml", import.meta.url), "utf8");
  assert.ok(["dry-run", "live"].includes(cfg.mode));
  assert.equal(/^\s*contents: write/m.test(yml), cfg.mode === "live");
});
