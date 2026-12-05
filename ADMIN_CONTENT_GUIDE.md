# Admin Content Guide

## Team profiles
- Required for publication: name, role, slug, `consent_confirmed=true`, `visibility=published`.
- Add short introduction, bio, skills/expertise/specializations/technologies, experience/education JSON, contributed projects, and social links.
- Upload portrait to `team-avatars`; optional public 3D model to `team-3d-models`; private originals to `private-team-originals` (admin-only).

## 3D models
- Use GLB preferred. Keep models optimized (<50MB, fewer textures/polygons where possible).
- Set `model_settings` carefully: camera position/target, scale/position/rotation, auto-rotate, background.
- Verify on `/team/<slug>` before publishing.

## Client files and activity
- `/admin/client-files`: review/download/delete client-uploaded inquiry/message attachments. Downloads use short-lived signed URLs.
- `/admin/activity`: review admin actions and key events.
- `/admin/3d-assets`: review/delete model assets; deleting removes storage+media record but not team field references.

## Inquiries
- Contact form stores request type, name, email, service, custom requirement, project description, and privacy consent timestamp.
- Legacy inquiries may still contain old fields in DB; UI no longer collects them.
