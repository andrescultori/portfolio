# Portfolio — Security

A static site built from public content. Visitors have no accounts and submit no data to it.

## Data
- Projects and site settings are read at build time from Supabase (`portfolio_*`) with the publishable key. Row level security is the only access control, and only the admin can write.
- Never put real student, client or financial data in screenshots, `data/` or demos. Client names are published only with André's decision.
- Analytics is cookie-free Cloudflare Web Analytics; there are no ad pixels.

## Secrets
- None belong in the repository: it is public. `.env*` files are never committed (`scripts/check.sh` fails if one is).
- Only `css`, `js`, `img` and `data` are copied into the published site.

## Database changes
Migrations live in `supabase/migrations/`, are reviewed in a PR and are run by André. New tables get row level security in the same migration.

## Reporting a problem
Contact André through the profile links on the site. Please don't describe a vulnerability in a public issue.
