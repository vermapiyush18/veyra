# Security Policy

## Supported versions

| Version / branch | Supported |
| --- | --- |
| `main` | Yes — security fixes are applied here first |
| `v2` / older tags | No — upgrade to `main` |

## Reporting a vulnerability

Please **do not** open a public issue for a security problem. Use GitHub's
private vulnerability reporting flow: open the repository's **Security** tab
and choose **Report a vulnerability**. Include:

- A clear description of the issue and its impact
- Steps to reproduce, including any affected route or environment variable
- The version, branch, or commit you tested
- Any suggested mitigation, if you have one

We aim to acknowledge a report within 3 business days and to share a fix or
mitigation plan within 10 business days, depending on complexity. Please give
us a reasonable opportunity to address the issue before public disclosure.

## Scope

This policy covers the Veyra Studio Next.js application, its API routes,
Supabase schema and storage policies, and the configuration in `next.config.mjs`
and `.github/workflows/verify.yml`.

## Out of scope

- Vulnerabilities in third-party services (Supabase, Vercel, Resend) that are
  not caused by this repository's configuration — report those to the vendor.
- Reports that only claim a missing security header without demonstrating an
  exploitable impact on this application.
- Issues requiring credentials or data you do not own or have permission to
  test with.

## Safe testing

Use owner-controlled test accounts and data. Do not access, modify, or export
another person's inquiries, client messages, attachments, or privacy requests.
Do not run destructive database or storage operations against a live project.
