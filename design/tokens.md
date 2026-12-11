# Design tokens

One look for the portfolio (`andrescultori/portfolio`) and the hub (`andrescultori/hub`): **Midnight/Electric**, dark only, Inter + Space Grotesk.

`design/tokens.json` is the single list of shared names and values. The same file lives in both repos. Each repo has its own test that compares its CSS to the file, so a change in one repo that is not mirrored in the other shows up when the second repo's tests next run. Nothing is imported across repos at runtime or build time.

## Shared colors

CSS variable names are the same in both repos. In the portfolio they live in `css/site.css`; in the hub, in `src/index.css`.

| Token            | Value     | Use                                        |
| ---------------- | --------- | ------------------------------------------ |
| `--bg`           | `#0a0c10` | page background                            |
| `--surface`      | `#161b26` | cards, panels                              |
| `--surface-2`    | `#1c2230` | raised surfaces, dialogs                   |
| `--ink`          | `#ebeff9` | body text                                  |
| `--ink-2`        | `#c5cddf` | secondary text                             |
| `--muted`        | `#9aa6bc` | tertiary text, captions                    |
| `--line`         | `#252d3d` | borders, dividers                          |
| `--line-soft`    | `#1e2533` | subtle dividers                            |
| `--accent`       | `#578df7` | electric blue: fills, focus, links on dark |
| `--accent-hover` | `#7ba4fa` | hover; also readable as text               |
| `--accent-soft`  | `#1a2a4d` | tinted backgrounds behind accent content   |
| `--accent-2`     | `#f0a070` | highlights, eyebrows                       |
| `--on-accent`    | `#0a0c10` | text and icons **on** an accent fill       |

## Hub variable names vs Tailwind utilities

Hub components use Tailwind utilities; the utility names did not change when the variables were renamed to the canonical names.

| Utility                                                               | Variable                                                    |
| --------------------------------------------------------------------- | ----------------------------------------------------------- |
| `text-text`, `text-text-secondary`, `text-text-muted`                 | `--ink`, `--ink-2`, `--muted`                               |
| `bg-surface`, `bg-surface-raised`                                     | `--surface`, `--surface-2`                                  |
| `border-border`, `border-border-subtle`                               | `--line`, `--line-soft`                                     |
| `bg-accent`, `text-accent-text`, `bg-accent-soft`, `text-on-accent` … | `--accent`, `--accent-text`, `--accent-soft`, `--on-accent` |

## Hub-only tokens

Not in the portfolio, so not in `tokens.json`: `--sidebar`, `--chip` (same value as `--line`), `--accent-bar`, `--accent-text` (`#7ba4fa`), `--info`, `--success`, `--warning`, `--danger`, `--danger-text`, `--header-h`, `--sidebar-w`.

## Not aligned yet (on purpose, for now)

- **Radii.** Portfolio: buttons 6 px, cards 12 px. Hub: controls 8 px, cards 10 px. André wants them aligned but is still finalizing the design; both sides are recorded under `differs.radii` and tested, so the later change is a deliberate one.
- **Status colors.** The hub uses `success #4ccb8b`, `warning #f2b54a`, `danger #e5707a`. The client page `/follow/` uses its own `--fw-ok #7fd1a0` and `--fw-warn #f2958d`, and is not edited, so the Client view preview in the hub is close to, not identical with, what a client sees.

## Contrast rules (both products)

- Text on the accent fill is **dark** (`--on-accent`): 6.11:1. White on `#578df7` is only 3.2:1.
- Do not set `--accent` text on `--accent-soft` (4.42:1). Use `--accent-hover` / hub `--accent-text` (5.76:1).
- `--line` against `--bg` is 1.42:1: fine for dividers, but below the 3:1 WCAG asks of an input's outline. Known and shared by both products; not changed here.

## Changing a token

1. Edit `design/tokens.json` in both repos (identical content).
2. Update the CSS in both repos.
3. Run the tests in both repos (`npm test` in the hub; the portfolio's own test run).
