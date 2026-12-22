/* Merge gate: decides from facts (files, size, checks, review marker) whether a PR is low risk.
   Runs only from the default branch and never executes code from the PR. No dependencies.
   mode "dry-run": comments the decision. mode "live": also merges the low-risk ones.
   Rules live in config.json next to this file; both are protected paths (always André's OK). */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const MARK = "<!-- merge-gate -->";

/* These always need André, whatever the repo's config says. */
export const ALWAYS_ASK = [
  ".github/**", ".claude/**", ".impeccable/**", "**/CLAUDE.md", "**/AGENTS.md", "REVIEW.md", "**/.env*",
  "supabase/**", "**/migrations/**", "**/*.sql", "scripts/check.sh", "tests/acceptance/**",
  "**/package.json", "**/package-lock.json", "**/pnpm-lock.yaml", "**/yarn.lock", "**/LICENSE*",
];

export function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    if (glob.startsWith("**/", i)) { re += "(?:.*/)?"; i += 2; }
    else if (glob.startsWith("**", i)) { re += ".*"; i += 1; }
    else if (glob[i] === "*") re += "[^/]*";
    else re += glob[i].replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`, "i");
}
const matches = (file, globs = []) => globs.some((g) => globToRegExp(g).test(file));

/* Latest "agent-review: <verdict> <sha>" line written by the repo owner's account. */
export function reviewVerdict(comments, owner) {
  let last = null;
  for (const c of comments) {
    if (c.user?.login !== owner) continue;
    for (const m of (c.body || "").matchAll(/^agent-review: (approve|changes) ([0-9a-f]{40})\s*$/gim)) {
      last = { verdict: m[1].toLowerCase(), sha: m[2].toLowerCase() };
    }
  }
  return last;
}

/* state "ask": a person must decide. "wait": something is still missing. "merge": low risk and ready. */
export function decide({ pr, files, checks, comments, config, owner }) {
  const ask = [];
  const wait = [];
  if (pr.state !== "open") return { state: "skip", ask: ["the PR is not open"], wait };
  if (pr.head.repo?.full_name !== pr.base.repo.full_name || pr.user.login !== owner) ask.push("it comes from another account or a fork");
  if (!config.base.includes(pr.base.ref)) ask.push(`it targets \`${pr.base.ref}\`, which never merges alone`);
  if (pr.draft) wait.push("it is still a draft");
  if (pr.labels.some((l) => l.name === "hold")) ask.push("it has the `hold` label");
  if (pr.mergeable === false) ask.push("it has a merge conflict");
  if (!files.length) ask.push("it changes no files");
  if (files.length !== pr.changed_files) ask.push("the file list is incomplete");
  if (pr.changed_files > config.maxFiles) ask.push(`it changes ${pr.changed_files} files (limit ${config.maxFiles})`);
  const lines = pr.additions + pr.deletions;
  if (lines > config.maxLines) ask.push(`it changes ${lines} lines (limit ${config.maxLines})`);

  for (const f of files) {
    const names = [f.filename, f.previous_filename].filter(Boolean);
    if (names.some((n) => matches(n, ALWAYS_ASK) || matches(n, config.ask))) ask.push(`\`${f.filename}\` is on the "needs OK" list`);
    else if (matches(f.filename, config.testsAddOnly)) {
      if (f.status === "removed" || f.status === "renamed" || f.deletions > 0) ask.push(`\`${f.filename}\` removes or changes existing test lines`);
    } else if (!names.every((n) => matches(n, config.auto))) ask.push(`\`${f.filename}\` is not on the low-risk list`);
    else if (f.status === "removed") ask.push(`\`${f.filename}\` is deleted`);
  }

  if (files.some((f) => matches(f.filename, config.needsEvidence))) {
    const section = (pr.body || "").replace(/<!--[\s\S]*?-->/g, "").match(/^## Evidence[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
    if (!section || !/https?:\/\/|!\[|<img/i.test(section[1])) wait.push('visual change without screenshots or a preview link under "## Evidence"');
  }

  for (const name of config.requiredChecks) {
    const run = checks.filter((c) => c.name === name).sort((a, b) => b.id - a.id)[0];
    if (!run || run.status !== "completed") wait.push(`check \`${name}\` has not finished`);
    else if (run.conclusion !== "success") wait.push(`check \`${name}\` is ${run.conclusion}`);
  }

  const review = reviewVerdict(comments, owner);
  if (!review || review.sha !== pr.head.sha) wait.push("no agent review of this exact version yet");
  else if (review.verdict !== "approve") wait.push("the agent review asked for changes");

  return { state: ask.length ? "ask" : wait.length ? "wait" : "merge", ask, wait };
}

export function report({ decision, pr, mode }) {
  const sha = pr.head.sha.slice(0, 7);
  const title = {
    ask: `**Needs André's OK** (\`${sha}\`)`,
    wait: `**Low risk, not ready yet** (\`${sha}\`)`,
    merge: mode === "live" ? `**Low risk: merging** (\`${sha}\`)` : `**Low risk: would merge** (\`${sha}\`). Dry-run, nothing was merged.`,
  }[decision.state];
  const list = (head, items) => (items.length ? `\n\n${head}\n${items.slice(0, 15).map((r) => `- ${r}`).join("\n")}${items.length > 15 ? `\n- and ${items.length - 15} more` : ""}` : "");
  return `${MARK}\n${title}${list("Why it needs an OK:", decision.ask)}${list("Still missing:", decision.wait)}`;
}

async function main() {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY: repo, HEAD_SHA, PR_NUMBER } = process.env;
  const config = JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "config.json"), "utf8"));
  const owner = repo.split("/")[0];
  const api = async (method, url, body) => {
    const res = await fetch(`https://api.github.com/repos/${repo}${url}`, {
      method,
      headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" },
      body: body && JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${await res.text()}`);
    return res.status === 204 ? null : res.json();
  };
  const all = async (url, pick = (x) => x) => {
    const out = [];
    for (let page = 1; page <= 30; page++) {
      const batch = pick(await api("GET", `${url}${url.includes("?") ? "&" : "?"}per_page=100&page=${page}`));
      out.push(...batch);
      if (batch.length < 100) break;
    }
    return out;
  };

  const numbers = PR_NUMBER
    ? [Number(PR_NUMBER)]
    : (await api("GET", `/commits/${HEAD_SHA}/pulls`)).filter((p) => p.state === "open" && p.head.sha === HEAD_SHA).map((p) => p.number);
  if (!numbers.length) return console.log("No open PR for this commit.");

  for (const n of numbers) {
    let pr, decision, comments;
    const deadline = Date.now() + (config.waitMinutes ?? 0) * 60_000;
    for (;;) {
      pr = await api("GET", `/pulls/${n}`);
      comments = await all(`/issues/${n}/comments`);
      decision = decide({
        pr, comments, config, owner,
        files: await all(`/pulls/${n}/files`),
        checks: await all(`/commits/${pr.head.sha}/check-runs`, (r) => r.check_runs),
      });
      // Another check (e.g. the preview deploy) may end a little later: wait only if that is all that's missing.
      const onlyChecks = decision.state === "wait" && decision.wait.every((w) => w.endsWith("has not finished"));
      if (!onlyChecks || Date.now() > deadline) break;
      await new Promise((r) => setTimeout(r, 20_000));
    }
    console.log(`#${n}: ${decision.state}`, decision.ask, decision.wait);
    if (decision.state === "skip") continue;
    const body = report({ decision, pr, mode: config.mode });
    const mine = comments.find((c) => c.user?.login === "github-actions[bot]" && c.body?.startsWith(MARK));
    if (mine) await api("PATCH", `/issues/comments/${mine.id}`, { body });
    else await api("POST", `/issues/${n}/comments`, { body });
    if (decision.state !== "merge" || config.mode !== "live") continue;
    // `sha` makes GitHub refuse the merge if anything was pushed after this decision.
    await api("PUT", `/pulls/${n}/merge`, { sha: pr.head.sha, merge_method: config.mergeMethod });
    // Merges made with this token don't start other workflows, so start the deploy explicitly.
    for (const wf of config.afterMerge ?? []) await api("POST", `/actions/workflows/${wf}/dispatches`, { ref: pr.base.ref });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
