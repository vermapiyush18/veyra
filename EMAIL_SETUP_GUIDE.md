# Email setup guide

Owner notifications are optional and best-effort. Submissions still save when email is disabled or delivery fails.

## Required environment variables

- `RESEND_API_KEY` — server-side only.
- `INQUIRY_TO_EMAIL` — owner-controlled destination mailbox.
- `INQUIRY_FROM_EMAIL` — address at a verified Resend sender domain.

Leave all three empty to disable notifications. Never place these values in client-side code, docs, GitHub or chat.

## Resend setup

1. Add and verify the sending domain in Resend.
2. Create a production API key.
3. Add the three variables to Vercel Production scope.
4. Add the same names to `.env.local` only for a controlled local test.
5. Redeploy after setting or changing values.

## Notification events

- `inquiry` — project and consultation inquiries, including `Other` custom requirement.
- `data_request` — new privacy request with reference and admin link; never includes the lookup token.
- `conversation_message` — first client conversation and client replies.
- `attachment` — client workspace attachment.
- `inquiry_attachment` — contact-form attachment.

Recipient is always `INQUIRY_TO_EMAIL`. Submitter addresses are used only as `reply_to`.

## Delivery behavior

- Three attempts with an 8-second timeout and bounded delays.
- Stable `Idempotency-Key` and 24-hour in-process duplicate prevention.
- Dedupe is process-local; a serverless restart can lose it.
- Content-build failures do not fail the enclosing database request.
- Logs include safe diagnostics only: no secrets, tokens, private URLs or message bodies.
- Private file paths and signed URLs are never put in email.

## Admin links

- Inquiry: `/admin/inquiries?inquiry=<id>`.
- Data request: `/admin/data-requests`.
- Conversation: `/admin/conversations?conversation=<id>`.
- Conversation attachment: `/admin/conversations?conversation=<id>&attachment=<id>`.

## Verification

A delivery is verified only when the message is received and inspected in the owner-controlled mailbox. A `sent` API response alone is not sufficient.

## Status

- Content construction, retry, dedupe and privacy tests: **PASS**.
- Real Resend delivery: **NOT VERIFIED** pending owner keys, verified sender and controlled recipient.
