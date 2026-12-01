# APEX AUTO LAB

**PRECISION IN EVERY DETAIL.**

APEX AUTO LAB is a fictional premium automotive studio and connected business
platform created by Hands in the Smoke as a portfolio and sales demonstration.
It demonstrates a public service website and the operational journey from an
estimate request through a quote, appointment, job, invoice, and simulated payment.

Live website: https://apex-auto-lab.handsinthesmoke.com

Sites fallback: https://apex-auto-lab-hits-demo-2.dbjerkhoel.chatgpt.site

All people, vehicles, prices, testimonials, messages, and transactions are
fictional. No real customer credentials, payments, emails, or SMS are involved.
Demo changes and uploads stay in the visitor's browser session. Reset Demo
restores the original fictional records.

## What it does

- Individual pages for window tint, detailing, ceramic coating, paint protection
  film, paint correction, and interior restoration.
- Package comparisons, a filterable before/after gallery, a fictional shop story,
  and an optional guided demonstration.
- Estimate steps: **Vehicle, Services, Photos, Timing, Contact, Review, Done**,
  with sample details and optional local photos.
- Illustrative starting prices, ranges, and inspection-required services;
  estimate and package builders do not calculate a final total.
- Connected fictional requests, versioned quotes, scheduling, job progress,
  customers and vehicles, invoices, simulated payments, and financial records.
- An Owner Command Center with content, gallery, team, and audit workspaces.
  Role previews demonstrate permissions without real authentication.

## Technology

- TypeScript, React 19, and Vinext/Vite with Next.js App Router conventions.
- CSS, Tailwind CSS 4, reusable Radix/Base UI components, and Lucide icons.
- Cloudflare Worker build output hosted through Sites.
- Browser session storage for fictional records and guided-tour progress.
- Node's test runner for acceptance, gallery, and navigation checks.
- Drizzle and optional D1 scaffolding; demo records are seeded browser state,
  rather than a production customer database.

## Local development

Requires Node.js **22.13 or later** and npm. From the repository root:

```sh
npm run install:ci
npm run dev -- --port 5180
```

Open the loopback URL printed by the server. No production secrets or real
personal information are needed for the fictional demonstration.

```sh
npx tsc --noEmit --incremental false
npm run lint -- --ignore-pattern .sites-runtime --ignore-pattern .wrangler --ignore-pattern outputs
node --test tests/*.test.mjs
npm run build
```

`npm start` previews the built Worker locally; it does not deploy it.

## Project structure

- `app/`: routes, public pages, Owner Command Center, styles, and metadata.
- `components/`: guided tour, HITS navigation, and UI primitives.
- `lib/apex-editorial.ts`: service-specific editorial content.
- `public/`: fictional automotive imagery and gallery comparisons.
- `tests/`: automated acceptance checks.
- `scripts/`, `build/`: development and Sites/Worker build support.
- `.openai/hosting.json`: the existing Sites project identity; preserve it.

## Source control and deployment

The repository preserves the local **After Hours** visual draft. Its presence
in GitHub is a source backup, not approval to deploy. The separate SEO branch
is retained independently; branches are not automatically merged. GitHub pushes
do not authorize a Sites deployment. Keep the existing Sites project, public
access, custom domain, and fallback URL intact. Deploy only after explicit owner
approval.

Finished project work must be committed and pushed to its appropriate GitHub
branch. Preserve newer work, keep unfinished work isolated, and report any push
failure instead of leaving completed work only on a local machine.

Never commit secrets, environment files, private keys, credentials, real client
data, personal uploads, session dumps, local databases, dependencies, or build
output. `.gitignore` excludes common locations and file types; also review staged
diffs and scan history. Fictional fixtures and original demo imagery are
intentional project assets.

This is a HITS-owned demonstration, not a real automotive service business.
