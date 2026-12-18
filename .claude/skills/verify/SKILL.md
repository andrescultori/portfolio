---
name: verify
description: Use before saying a change is done — builds and serves the site, checks the change the way a visitor would, then runs scripts/check.sh.
---

# Verify

1. Build and serve the real home: `PRERENDER_SOURCE=json PREVIEW_HOME=1 npm run build && npx serve dist` (serves on http://localhost:3000). Production keeps the placeholder home, so this flag is only for looking.
2. Exercise the change like a visitor: open the affected page in English (`/`) and Portuguese (`/pt/`), at about 1280 px and 390 px wide. For motion changes, also check with reduced motion on.
3. Check the neighbours: `/work/`, one `/projects/<slug>/` page, the same pages under `/pt/`, and that links, images and the footer still render.
4. Run `bash scripts/check.sh` last: it rebuilds without `PREVIEW_HOME` and confirms production still shows the placeholder.
5. Report what you did, what you saw, and anything you could not check (real fonts, a real phone).
