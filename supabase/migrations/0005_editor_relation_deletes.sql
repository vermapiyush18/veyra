-- NON-TRANSACTIONAL FAILURE RECOVERY:
-- This migration is not wrapped in BEGIN/COMMIT. On failure, inspect
-- `supabase migration list --remote`, restore the pre-migration dumps, and repair
-- migration versions only after the database is known-good.

drop policy if exists editor_delete_project_media on public.project_media;
create policy editor_delete_project_media on public.project_media
  for delete to authenticated
  using (public.is_content_editor());

drop policy if exists editor_delete_project_technologies on public.project_technologies;
create policy editor_delete_project_technologies on public.project_technologies
  for delete to authenticated
  using (public.is_content_editor());
