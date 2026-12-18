# Review guide

A reviewer (a fresh Claude session or the `auditor-entrega` agent, never the session that wrote the change) reads this first.

## What counts as a failure
- A user can see or change data that isn't theirs (missing or wrong RLS, service_role key reachable from the browser).
- A secret, token or client personal data lands in the repo, logs or a prompt.
- A change silently breaks a flow that external services call (Make webhooks, forms, payment callbacks).
- A migration that can't be reversed or that changes production data without a plan.
- The change doesn't do what the PR says.

## How to report
- Every finding cites `file:line` and says what breaks and for whom.
- Skip what `scripts/check.sh` and CI already check.
- At most five nits; drop the rest.
- End with: merge / merge after fixes / don't merge.
