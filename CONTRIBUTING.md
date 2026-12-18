# Contributing to Veyra Studio

Thanks for helping improve Veyra. This repository is a Next.js 15 App Router
site with a Supabase-backed CMS, a private client workspace, and a scoped design
system. Please keep changes focused, verified, and respectful.

## Ground rules

- The homepage (`src/app/(site)/page.tsx`) and `/welcome` are intentionally
  frozen. Do not change their shared chrome or primitives unless explicitly
  asked.
- Redesigned public pages live under `src/app/(pages)`. They use the Hearth
  system and the Nocturne Spectrum tokens in `src/app/hearth.css`. Do not
  hard-code colours or font families in those pages; use the `hearth-*`
  Tailwind tokens.
- Keep SEO metadata, canonical URLs, Open Graph/Twitter tags, JSON-LD, one
  `h1` per page, and visible answers intact.
- Public content pages stay accessible without the welcome gate. `/profile`,
  `/client/*`, and `/admin/*` remain auth-gated.
- Never commit credentials, service-role keys, or private originals. Private
  team photographs belong outside the repository.
- Keep commits author-only. Do not add generated co-author trailers.

## Local setup

Use Node 22 and npm 9 or newer (see `.nvmrc` and `engines` in `package.json`).

```bash
git clone https://github.com/vermapiyush18/veyra.git
cd veyra
npm ci
cp .env.example .env.local
npm run dev
```

The site runs at `http://localhost:3000`. Without Supabase credentials it
renders with honest empty states and reports that auth/inquiry systems are not
configured. See `README.md`, `ENVIRONMENT_VARIABLES.md`, and
`DEPLOYMENT_GUIDE.md` for the full configuration and migration order.

## Before you open a pull request

```bash
npm run typecheck
npm run lint
npm test -- --run
npm run audit
npm run build
```

`npm run verify` runs typecheck, lint, tests, and build in sequence. The CI
workflow runs the same gates plus the dependency audit on every push and pull
request. If a test is flaky, rerun it and mention the flake in your PR rather
than skipping the check.

## Branching and commits

- Branch from `main` with a short name such as `fix/inquiry-validation` or
  `feat/spectrum-atmosphere`.
- Write imperative commit subjects ("Fix inquiry rate-limit check") and keep
  unrelated changes in separate commits.
- Do not rewrite shared history after review has started.

## Pull requests

Describe what changed and why, link the related issue, and include screenshots
or recordings for visible UI changes. Confirm that you checked responsive
layout, keyboard focus, and `prefers-reduced-motion`. Note any owner-only
actions (Supabase migrations, email/DNS configuration) that remain outstanding.

## Reporting issues and security

Use the issue templates for bugs and feature requests. Do not report security
vulnerabilities in public issues; follow `SECURITY.md` and use GitHub's private
vulnerability reporting instead. See `CODE_OF_CONDUCT.md` for community
standards.
