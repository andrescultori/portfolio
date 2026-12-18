#!/bin/bash
# .claude/hooks/on-stop.sh — in cloud sessions, keep Claude working until checks pass.
# Exit 0 = may stop. Exit 2 = go back and fix (stderr is shown to Claude).

[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2
[ -f scripts/check.sh ] || exit 0

# Cap retries so a check that can never pass doesn't loop forever.
COUNTER=".claude/.stop-attempts"
attempts=$(cat "$COUNTER" 2>/dev/null || echo 0)
if [ "$attempts" -ge 3 ]; then
  rm -f "$COUNTER"
  echo "Checks still failing after 3 attempts; stopping. Say so in the PR." >&2
  exit 0
fi

if bash scripts/check.sh >&2; then
  rm -f "$COUNTER"
  exit 0
fi

echo $((attempts + 1)) > "$COUNTER"
echo "scripts/check.sh failed — fix the cause (don't weaken the checks), then stop again." >&2
exit 2
