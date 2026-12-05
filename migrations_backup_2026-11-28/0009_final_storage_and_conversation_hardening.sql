-- Final VEYRA STUDIO storage and conversation hardening.
-- Safe to re-run: functions, triggers and policies are replaced deterministically.
-- This migration is transactional; do not rerun partially applied non-transactional versions.

begin;

create or replace function public.is_uuid_text(p_value text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select p_value ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';
$$;

revoke all on function public.is_uuid_text(text) from public;

create or replace function public.asset_path_matches(p_stored text, p_bucket text, p_path text)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_stored text;
  v_marker text;
  v_without_query text;
begin
  if p_stored is null or p_bucket is null or p_path is null then
    return false;
  end if;

  v_stored := btrim(p_stored);
  if v_stored = p_path or v_stored = '/' || p_path then
    return true;
  end if;

  v_marker := '/storage/v1/object/public/' || p_bucket || '/';
  v_without_query := split_part(split_part(v_stored, '?', 1), '#', 1);
  if strpos(v_without_query, v_marker) = 0 then
    return false;
  end if;

  return substring(
    v_without_query
    from strpos(v_without_query, v_marker) + char_length(v_marker)
  ) = p_path;
exception
  when others then return false;
end;
$$;

revoke all on function public.asset_path_matches(text, text, text) from public;

create or replace function public.is_published_asset(p_bucket text, p_path text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_bucket is null or p_path is null or p_path = '' then
    return false;
  end if;
  if p_path like '%/..%' or p_path like '../%' or p_path like '%/./%' then
    return false;
  end if;

  case p_bucket
    when 'site-assets' then
      return (
        exists (
          select 1
          from public.site_settings s
          where public.asset_path_matches(s.logo_path, p_bucket, p_path)
             or public.asset_path_matches(s.og_image_path, p_bucket, p_path)
        )
        or exists (
          select 1
          from public.services s
          where s.status = 'published'
            and public.asset_path_matches(s.cover_image, p_bucket, p_path)
        )
      );

    when 'project-covers' then
      return exists (
        select 1
        from public.projects p
        where p.status = 'published'
          and (
            public.asset_path_matches(p.cover_image, p_bucket, p_path)
            or public.asset_path_matches(p.thumbnail, p_bucket, p_path)
          )
      );

    when 'project-gallery' then
      return exists (
        select 1
        from public.project_media pm
        join public.projects p on p.id = pm.project_id
        where p.status = 'published'
          and public.asset_path_matches(pm.url, p_bucket, p_path)
      );

    when 'project-videos' then
      return (
        exists (
          select 1
          from public.projects p
          where p.status = 'published'
            and public.asset_path_matches(p.video_url, p_bucket, p_path)
        )
        or exists (
          select 1
          from public.project_media pm
          join public.projects p on p.id = pm.project_id
          where p.status = 'published'
            and pm.media_type = 'video'
            and public.asset_path_matches(pm.url, p_bucket, p_path)
        )
      );

    when 'team-avatars' then
      return exists (
        select 1
        from public.team_members t
        where t.visibility = 'published'
          and t.consent_confirmed
          and public.asset_path_matches(t.avatar_path, p_bucket, p_path)
      );

    when 'blog-media' then
      return exists (
        select 1
        from public.blog_posts b
        where b.status = 'published'
          and (
            public.asset_path_matches(b.cover_image, p_bucket, p_path)
            or (b.content is not null and strpos(b.content, p_path) > 0)
          )
      );

    else
      return false;
  end case;
exception
  when others then return false;
end;
$$;

revoke all on function public.is_published_asset(text, text) from public;
grant execute on function public.is_published_asset(text, text) to anon, authenticated;

create or replace function public.can_access_conversation(target_conversation_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.client_conversations c
    where c.id = target_conversation_id
      and (public.is_admin(auth.uid()) or c.client_user_id = auth.uid())
  );
$$;

revoke all on function public.can_access_conversation(uuid) from public;
grant execute on function public.can_access_conversation(uuid) to authenticated;

create or replace function public.can_read_client_file(target_path text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  parts text[] := storage.foldername(target_path);
begin
  if public.is_admin(auth.uid()) then
    return true;
  end if;
  if target_path is null or char_length(target_path) > 500 then
    return false;
  end if;
  if coalesce(array_length(parts, 1), 0) <> 3 or parts[1] <> 'client' then
    return false;
  end if;
  if not public.is_uuid_text(parts[2]) or not public.is_uuid_text(parts[3]) then
    return false;
  end if;
  if parts[2] <> auth.uid()::text then
    return false;
  end if;

  return exists (
    select 1
    from public.message_attachments a
    where a.bucket = 'client-files'
      and a.path = target_path
      and a.conversation_id = parts[3]::uuid
      and exists (
        select 1
        from public.client_conversations c
        where c.id = a.conversation_id
          and c.client_user_id = auth.uid()
      )
      and exists (
        select 1
        from public.conversation_messages m
        where m.id = a.message_id
          and m.conversation_id = a.conversation_id
          and not m.is_internal
      )
  );
exception
  when others then return false;
end;
$$;

revoke all on function public.can_read_client_file(text) from public;
grant execute on function public.can_read_client_file(text) to authenticated;

create or replace function public.can_upload_inquiry_attachment(
  target_path text,
  target_mime text,
  target_size_text text
)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  parts text[] := storage.foldername(target_path);
  v_size bigint;
  v_count integer;
begin
  if not public.is_valid_inquiry_attachment_path(target_path) then
    return false;
  end if;
  if target_mime is null
     or not (target_mime = any(array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'text/csv'])) then
    return false;
  end if;

  begin
    v_size := nullif(target_size_text, '')::bigint;
  exception
    when others then return false;
  end;
  if v_size is null or v_size < 1 or v_size > 10485760 then
    return false;
  end if;
  if coalesce(array_length(parts, 1), 0) <> 3 or parts[1] <> 'inquiries' then
    return false;
  end if;
  if not public.is_uuid_text(parts[2]) then
    return false;
  end if;

  select count(*) into v_count
  from storage.objects
  where bucket_id = 'client-files'
    and name like 'inquiries/' || parts[2] || '/%';
  if v_count >= 10 then
    return false;
  end if;

  select count(*) into v_count
  from public.inquiry_attachments
  where inquiry_id = parts[2]::uuid;
  if v_count >= 10 then
    return false;
  end if;

  return true;
exception
  when others then return false;
end;
$$;

revoke all on function public.can_upload_inquiry_attachment(text, text, text) from public;
grant execute on function public.can_upload_inquiry_attachment(text, text, text) to anon, authenticated;

create or replace function public.can_upload_client_file(
  target_path text,
  target_mime text,
  target_size_text text
)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  parts text[] := storage.foldername(target_path);
  v_size bigint;
begin
  if target_path is null or char_length(target_path) > 500 then
    return false;
  end if;
  if target_mime is null
     or not (target_mime = any(array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'text/csv'])) then
    return false;
  end if;

  begin
    v_size := nullif(target_size_text, '')::bigint;
  exception
    when others then return false;
  end;
  if v_size is null or v_size < 1 or v_size > 10485760 then
    return false;
  end if;

  if public.is_admin(auth.uid()) then
    return true;
  end if;
  if coalesce(array_length(parts, 1), 0) <> 3 then
    return false;
  end if;

  if parts[1] = 'client' then
    if not public.is_uuid_text(parts[2]) or not public.is_uuid_text(parts[3]) then
      return false;
    end if;
    return parts[2] = auth.uid()::text
      and public.can_access_conversation(parts[3]::uuid);
  elsif parts[1] = 'inquiries' then
    return public.can_upload_inquiry_attachment(target_path, target_mime, target_size_text);
  end if;

  return false;
exception
  when others then return false;
end;
$$;

revoke all on function public.can_upload_client_file(text, text, text) from public;
grant execute on function public.can_upload_client_file(text, text, text) to authenticated;

create or replace function public.cleanup_inquiry_storage(target_inquiry_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  deleted_objects integer := 0;
begin
  if auth.uid() is not null and not public.is_admin(auth.uid()) then
    return 0;
  end if;

  delete from storage.objects
  where bucket_id = 'client-files'
    and name like 'inquiries/' || target_inquiry_id::text || '/%';
  get diagnostics deleted_objects = row_count;

  delete from public.inquiry_attachments
  where inquiry_id = target_inquiry_id;

  return deleted_objects;
end;
$$;

revoke all on function public.cleanup_inquiry_storage(uuid) from public;
grant execute on function public.cleanup_inquiry_storage(uuid) to authenticated;

create or replace function public.cleanup_inquiry_storage_on_delete()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.cleanup_inquiry_storage(old.id);
  return old;
end;
$$;

drop trigger if exists inquiries_cleanup_storage on public.inquiries;
create trigger inquiries_cleanup_storage
  after delete on public.inquiries
  for each row execute function public.cleanup_inquiry_storage_on_delete();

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
  deleted_objects integer := 0;
begin
  if auth.uid() is not null and not public.is_admin(auth.uid()) then
    return 0;
  end if;
  if v_older_than < interval '1 minute' then
    v_older_than := interval '2 hours';
  end if;

  delete from storage.objects o
  where o.bucket_id = 'client-files'
    and o.name like 'inquiries/%'
    and exists (
      select 1
      from public.inquiries i
      where i.id = (
        case
          when split_part(o.name, '/', 2) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
          then split_part(o.name, '/', 2)::uuid
          else null
        end
      )
        and i.created_at < now() - v_older_than
    );
  get diagnostics deleted_objects = row_count;

  delete from public.inquiry_attachments a
  where exists (
    select 1
    from public.inquiries i
    where i.id = a.inquiry_id
      and i.created_at < now() - v_older_than
  );

  return deleted_objects;
end;
$$;

revoke all on function public.cleanup_expired_inquiry_storage(interval) from public;
grant execute on function public.cleanup_expired_inquiry_storage(interval) to authenticated;

drop policy if exists veyra_public_read_objects on storage.objects;
create policy veyra_public_read_objects on storage.objects
  for select to anon, authenticated
  using (
    bucket_id in (
      'project-covers',
      'project-gallery',
      'project-videos',
      'team-avatars',
      'blog-media',
      'site-assets'
    )
    and public.is_published_asset(bucket_id, name)
  );

drop policy if exists veyra_public_objects_admin_read on storage.objects;
create policy veyra_public_objects_admin_read on storage.objects
  for select to authenticated
  using (
    bucket_id in (
      'project-covers',
      'project-gallery',
      'project-videos',
      'team-avatars',
      'blog-media',
      'site-assets'
    )
    and public.is_admin()
  );

drop policy if exists veyra_public_objects_editor_read on storage.objects;
create policy veyra_public_objects_editor_read on storage.objects
  for select to authenticated
  using (
    bucket_id in (
      'project-covers',
      'project-gallery',
      'project-videos',
      'team-avatars',
      'blog-media',
      'site-assets'
    )
    and public.is_content_editor()
  );

drop policy if exists client_files_select_own on storage.objects;
create policy client_files_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'client-files'
    and public.can_read_client_file(name)
  );

drop policy if exists client_files_insert_own on storage.objects;
create policy client_files_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'client-files'
    and public.can_upload_client_file(name, metadata ->> 'mimetype', metadata ->> 'size')
  );

drop policy if exists client_files_anon_inquiry_upload on storage.objects;
create policy client_files_anon_inquiry_upload on storage.objects
  for insert to anon
  with check (
    bucket_id = 'client-files'
    and public.can_upload_inquiry_attachment(name, metadata ->> 'mimetype', metadata ->> 'size')
  );

drop policy if exists participant_select_conversation_participants on public.conversation_participants;
create policy participant_select_conversation_participants on public.conversation_participants
  for select to authenticated
  using (public.can_access_conversation(conversation_id));

drop policy if exists participant_select_conversation_messages on public.conversation_messages;
create policy participant_select_conversation_messages on public.conversation_messages
  for select to authenticated
  using (
    public.is_admin()
    or (
      not is_internal
      and public.can_access_conversation(conversation_id)
    )
  );

drop policy if exists participant_insert_conversation_messages on public.conversation_messages;
create policy participant_insert_conversation_messages on public.conversation_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.can_access_conversation(conversation_id)
    and (not is_internal or public.is_admin())
  );

drop policy if exists participant_select_message_attachments on public.message_attachments;
create policy participant_select_message_attachments on public.message_attachments
  for select to authenticated
  using (
    public.is_admin()
    or (
      public.can_access_conversation(conversation_id)
      and exists (
        select 1
        from public.conversation_messages m
        where m.id = message_attachments.message_id
          and m.conversation_id = message_attachments.conversation_id
          and not m.is_internal
      )
    )
  );

drop policy if exists participant_insert_message_attachments on public.message_attachments;
create policy participant_insert_message_attachments on public.message_attachments
  for insert to authenticated
  with check (
    uploaded_by = auth.uid()
    and bucket = 'client-files'
    and public.can_access_conversation(conversation_id)
    and path like 'client/' || auth.uid()::text || '/' || conversation_id::text || '/%'
    and exists (
      select 1
      from public.conversation_messages m
      where m.id = message_attachments.message_id
        and m.conversation_id = message_attachments.conversation_id
        and m.sender_id = auth.uid()
        and not m.is_internal
    )
  );

commit;
