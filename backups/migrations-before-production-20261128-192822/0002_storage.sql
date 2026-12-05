-- Storage buckets and storage.objects RLS for VEYRA STUDIO.
-- Safe to re-run: bucket settings are reconciled here; policy ownership belongs to later migrations.
--
-- NON-TRANSACTIONAL FAILURE RECOVERY:
-- This migration is not wrapped in BEGIN/COMMIT. If a later statement fails, inspect
-- `supabase migration list --remote`, restore the pre-migration schema/data dumps, then
-- use `supabase migration repair --remote --status reverted <version>` only after the
-- database is known-good. Do not rerun blindly; 0004 is also non-transactional.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'project-covers',
    'project-covers',
    true,
    10 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']::text[]
  ),
  (
    'project-gallery',
    'project-gallery',
    true,
    20 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']::text[]
  ),
  (
    'project-videos',
    'project-videos',
    true,
    100 * 1024 * 1024,
    array['video/*']::text[]
  ),
  (
    'team-avatars',
    'team-avatars',
    true,
    5 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']::text[]
  ),
  (
    'private-team-originals',
    'private-team-originals',
    false,
    10 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']::text[]
  ),
  (
    'blog-media',
    'blog-media',
    true,
    10 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'video/*']::text[]
  ),
  (
    'site-assets',
    'site-assets',
    true,
    5 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']::text[]
  ),
  (
    'client-files',
    'client-files',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'text/csv']::text[]
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table storage.objects enable row level security;
