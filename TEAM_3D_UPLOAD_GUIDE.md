# Team 3D Upload Guide

## Supported files
- Public team model: `.glb` or `.gltf` in `team-3d-models` (public bucket, 50 MB max).
- Private original: `.glb`, `.gltf`, or image formats in `private-team-originals` (private bucket, admin-only, 50 MB max for models/images per bucket limit).

## Admin workflow
1. Open `/admin/team` and edit/create a team member.
2. Set `slug`, `role`, `short introduction`, bio, skills/expertise/specializations/technologies, and social links as needed.
3. Upload a public portrait to `team-avatars`.
4. Upload private original assets to `private-team-originals` only if needed; this is admin-only.
5. Upload the public model to `team-3d-models` and set `model_path`.
6. Configure `model_settings` JSON (camera, scale, rotation, auto-rotate, lights/background) only with values you trust.
7. Confirm display permission and publish only with consent.

## Safety and consent
- A team member cannot be published without `consent_confirmed=true` and a valid `slug`.
- Public model files are readable only when attached to a published, consented team member (`public.is_published_team_model` policy).
- Do not upload sensitive originals to public buckets.
- The public viewer loads lazily on the profile page; missing/broken models fall back to profile content.

## Verification
- Visit `/team` and `/team/<slug>`.
- Confirm the model loads, rotate/zoom/reset/fullscreen work, and fallback appears when model is unavailable.
- Confirm unapproved/non-consented members are not public.
