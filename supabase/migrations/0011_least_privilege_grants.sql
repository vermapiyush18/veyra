-- Corrective least-privilege grants and privilege hardening.
-- This migration prepares the production fix only; it has not been applied from this workspace.
-- Table privileges and RLS policies are both required: policies alone cannot grant access.
-- Anon receives only public SELECT plus the two constrained public INSERT paths.
-- Authenticated receives table privileges needed by verified admin/editor/client policies;
-- RLS remains the sole row and role boundary.

begin;

grant usage on schema public to anon, authenticated;

revoke all on all tables in schema public from public, anon;
revoke all on all tables in schema public from authenticated;

grant select on
  public.project_categories,
  public.technologies,
  public.projects,
  public.project_media,
  public.project_technologies,
  public.services,
  public.team_members,
  public.testimonials,
  public.blog_categories,
  public.blog_posts,
  public.service_categories
to anon;

grant insert on public.inquiries, public.data_requests to anon;

grant select on
  public.profiles,
  public.site_settings,
  public.project_categories,
  public.technologies,
  public.projects,
  public.project_media,
  public.project_technologies,
  public.services,
  public.team_members,
  public.testimonials,
  public.blog_categories,
  public.blog_posts,
  public.inquiries,
  public.inquiry_notes,
  public.media_assets,
  public.rate_limit_events,
  public.service_categories,
  public.client_conversations,
  public.conversation_participants,
  public.conversation_messages,
  public.message_attachments,
  public.inquiry_attachments,
  public.data_requests,
  public.activity_logs
to authenticated;

grant insert, update, delete on
  public.site_settings,
  public.project_categories,
  public.technologies,
  public.projects,
  public.project_media,
  public.project_technologies,
  public.services,
  public.team_members,
  public.testimonials,
  public.blog_categories,
  public.blog_posts,
  public.inquiries,
  public.inquiry_notes,
  public.media_assets,
  public.rate_limit_events,
  public.service_categories,
  public.client_conversations,
  public.conversation_participants,
  public.conversation_messages,
  public.message_attachments,
  public.inquiry_attachments,
  public.data_requests,
  public.activity_logs
to authenticated;

-- Role helpers accept a target UUID for internal callers, but only the caller's own UUID
-- may be evaluated from client-callable contexts. All RLS policies use auth.uid().
create or replace function public.is_admin(user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select user_id is not null
    and user_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = user_id and p.role = 'admin'
    );
$$;

create or replace function public.is_content_editor(user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select user_id is not null
    and user_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = user_id and p.role in ('admin', 'editor')
    );
$$;

create or replace function public.is_client(user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select user_id is not null
    and user_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = user_id and p.role = 'client'
    );
$$;

create or replace function public.cleanup_inquiry_storage_internal(target_inquiry_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  deleted_objects integer := 0;
begin
  perform set_config('storage.allow_delete_query', 'true', true);

  delete from storage.objects
  where bucket_id = 'client-files'
    and name like 'inquiries/' || target_inquiry_id::text || '/%';
  get diagnostics deleted_objects = row_count;

  delete from public.inquiry_attachments
  where inquiry_id = target_inquiry_id;

  return deleted_objects;
end;
$$;

create or replace function public.cleanup_inquiry_storage(target_inquiry_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin(auth.uid()) then
    return 0;
  end if;

  return public.cleanup_inquiry_storage_internal(target_inquiry_id);
end;
$$;

create or replace function public.cleanup_expired_inquiry_storage(
  p_older_than interval default interval '2 hours'
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_older_than interval := coalesce(p_older_than, interval '2 hours');
  v_inquiry_id uuid;
  deleted_objects integer := 0;
begin
  if not public.is_admin(auth.uid()) then
    return 0;
  end if;
  if v_older_than < interval '1 minute' then
    v_older_than := interval '2 hours';
  end if;

  for v_inquiry_id in
    select i.id
    from public.inquiries i
    where i.created_at < now() - v_older_than
  loop
    deleted_objects := deleted_objects + public.cleanup_inquiry_storage_internal(v_inquiry_id);
  end loop;

  return deleted_objects;
end;
$$;

create or replace function public.cleanup_inquiry_storage_on_delete()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.cleanup_inquiry_storage_internal(old.id);
  return old;
end;
$$;

revoke all on function public.get_public_site_settings() from public, anon, authenticated;
grant execute on function public.get_public_site_settings() to anon, authenticated;

revoke all on function public.inquiry_attachment_token_valid(uuid, uuid) from public, anon, authenticated;
grant execute on function public.inquiry_attachment_token_valid(uuid, uuid) to anon, authenticated;

revoke all on function public.is_valid_inquiry_attachment_path(text) from public, anon, authenticated;
grant execute on function public.is_valid_inquiry_attachment_path(text) to anon, authenticated;

revoke all on function public.register_inquiry_attachment(uuid, uuid, text, text, text, bigint) from public, anon, authenticated;
grant execute on function public.register_inquiry_attachment(uuid, uuid, text, text, text, bigint) to anon, authenticated;

revoke all on function public.can_upload_inquiry_attachment(text, text, text) from public, anon, authenticated;
grant execute on function public.can_upload_inquiry_attachment(text, text, text) to anon, authenticated;

revoke all on function public.is_published_asset(text, text) from public, anon, authenticated;
grant execute on function public.is_published_asset(text, text) to anon, authenticated;

revoke all on function public.get_data_request_status(text, text) from public, anon, authenticated;
grant execute on function public.get_data_request_status(text, text) to anon, authenticated;

revoke all on function public.is_admin(uuid) from public, anon, authenticated;
grant execute on function public.is_admin(uuid) to authenticated;

revoke all on function public.is_content_editor(uuid) from public, anon, authenticated;
grant execute on function public.is_content_editor(uuid) to authenticated;

revoke all on function public.is_client(uuid) from public, anon, authenticated;
grant execute on function public.is_client(uuid) to authenticated;

revoke all on function public.can_access_conversation(uuid) from public, anon, authenticated;
grant execute on function public.can_access_conversation(uuid) to authenticated;

revoke all on function public.can_read_client_file(text) from public, anon, authenticated;
grant execute on function public.can_read_client_file(text) to authenticated;

revoke all on function public.can_upload_client_file(text, text, text) from public, anon, authenticated;
grant execute on function public.can_upload_client_file(text, text, text) to authenticated;

revoke all on function public.mark_conversation_waiting_on_studio(uuid) from public, anon, authenticated;
grant execute on function public.mark_conversation_waiting_on_studio(uuid) to authenticated;

revoke all on function public.cleanup_inquiry_storage(uuid) from public, anon, authenticated;
grant execute on function public.cleanup_inquiry_storage(uuid) to authenticated;

revoke all on function public.cleanup_expired_inquiry_storage(interval) from public, anon, authenticated;
grant execute on function public.cleanup_expired_inquiry_storage(interval) to authenticated;

revoke all on function public.cleanup_inquiry_storage_internal(uuid) from public, anon, authenticated;

revoke all on function public.reserve_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.is_duplicate_inquiry(text, text) from public, anon, authenticated;
revoke all on function public.is_uuid_text(text) from public, anon, authenticated;
revoke all on function public.asset_path_matches(text, text, text) from public, anon, authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.enforce_team_publication_consent() from public, anon, authenticated;
revoke all on function public.enforce_testimonial_approval() from public, anon, authenticated;
revoke all on function public.enforce_inquiry_submission_rules() from public, anon, authenticated;
revoke all on function public.seed_conversation_participants() from public, anon, authenticated;
revoke all on function public.enforce_conversation_message() from public, anon, authenticated;
revoke all on function public.touch_row_updated_at() from public, anon, authenticated;
revoke all on function public.enforce_data_request_submission_rules() from public, anon, authenticated;
revoke all on function public.cleanup_inquiry_storage_on_delete() from public, anon, authenticated;

commit;
