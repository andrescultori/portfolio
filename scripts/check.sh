#!/bin/bash
# scripts/check.sh — every check the project has. Runs from a fresh clone on Ubuntu.
# Exits non-zero on the first failure. CI and the Stop hook both run this file.
set -euo pipefail

# Build offline from data/projects.json so the check is fast and deterministic.
# The default build (no PREVIEW_HOME) is what the tests assert against.
PRERENDER_SOURCE=json npm run build
npm test

# Secrets must never be committed.
if git ls-files | grep -E '(^|/)\.env($|\.)' | grep -v '\.env\.example$'; then
  echo "A .env file is tracked by git" >&2; exit 1
fi

# A migration that creates a table must also enable RLS (a literal ALTER TABLE
# or a format('alter table ... enable row level security') loop both count).
if ls supabase/migrations/*.sql >/dev/null 2>&1; then
  for f in supabase/migrations/*.sql; do
    if grep -qiE 'create table' "$f" && ! grep -qiE 'enable row level security' "$f"; then
      echo "Migration creates a table but never enables RLS: $f" >&2; exit 1
    fi
  done
fi

echo "All checks passed."
