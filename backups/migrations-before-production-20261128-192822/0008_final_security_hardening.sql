begin;

create unique index if not exists inquiry_attachments_inquiry_path_idx on public.inquiry_attachments (inquiry_id, path);

alter table public.data_requests add column if not exists reference_code text;
alter table public.data_requests add column if not exists lookup_token_hash text;
create unique index if not exists data_requests_reference_code_idx on public.data_requests (reference_code) where reference_code is not null;
create unique index if not exists data_requests_lookup_token_hash_idx on public.data_requests (lookup_token_hash) where lookup_token_hash is not null;

create or replace function public.is_valid_inquiry_attachment_path(target_path text)
returns boolean
language plpgsql
security definer
stable
set search_path = public, pg_temp
as $$
declare
  parts text[] := storage.foldername(target_path);
begin
  if target_path is null or char_length(target_path) > 500 then
    return false;
  end if;
  if coalesce(array_length(parts, 1), 0) <> 3 or parts[1] <> 'inquiries' then
    return false;
  end if;
  if parts[2] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    return false;
  end if;
  if parts[3] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    return false;
  end if;
  return public.inquiry_attachment_token_valid(parts[2]::uuid, parts[3]::uuid);
exception
  when others then return false;
end;
$$;

revoke all on function public.is_valid_inquiry_attachment_path(text) from public;
grant execute on function public.is_valid_inquiry_attachment_path(text) to anon, authenticated;

create or replace function public.register_inquiry_attachment(
  target_inquiry_id uuid,
  target_token uuid,
  target_path text,
  target_file_name text,
  target_mime_type text,
  target_size_bytes bigint
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  attachment_id uuid;
  stored_mime_type text;
  stored_size_bytes bigint;
  attachment_count integer;
begin
  if not public.inquiry_attachment_token_valid(target_inquiry_id, target_token) then
    raise exception 'INQUIRY_ATTACHMENT_FORBIDDEN' using errcode = 'P0001';
  end if;
  if not public.is_valid_inquiry_attachment_path(target_path)
    or split_part(target_path, '/', 2) <> target_inquiry_id::text
    or split_part(target_path, '/', 3) <> target_token::text then
    raise exception 'INVALID_ATTACHMENT_PATH' using errcode = 'P0001';
  end if;
  if target_file_name is null or char_length(target_file_name) < 1 or char_length(target_file_name) > 200 then
    raise exception 'INVALID_ATTACHMENT_NAME' using errcode = 'P0001';
  end if;

  select o.metadata ->> 'mimetype', (o.metadata ->> 'size')::bigint
    into stored_mime_type, stored_size_bytes
    from storage.objects o
    where o.bucket_id = 'client-files' and o.name = target_path;
  if not found or stored_mime_type is null or stored_size_bytes is null then
    raise exception 'INVALID_ATTACHMENT_OBJECT' using errcode = 'P0001';
  end if;
  if not (stored_mime_type = any(array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'text/csv'])) then
    raise exception 'INVALID_ATTACHMENT_TYPE' using errcode = 'P0001';
  end if;
  if stored_size_bytes < 1 or stored_size_bytes > 10485760 then
    raise exception 'INVALID_ATTACHMENT_SIZE' using errcode = 'P0001';
  end if;

  select count(*) into attachment_count
    from public.inquiry_attachments
    where inquiry_id = target_inquiry_id;
  if attachment_count >= 10 then
    raise exception 'ATTACHMENT_LIMIT_REACHED' using errcode = 'P0001';
  end if;

  insert into public.inquiry_attachments (
    inquiry_id, path, file_name, mime_type, size_bytes, uploaded_by
  )
  values (
    target_inquiry_id, target_path, target_file_name, stored_mime_type, stored_size_bytes, auth.uid()
  )
  on conflict (inquiry_id, path) do nothing
  returning id into attachment_id;

  if attachment_id is null then
    select id into attachment_id
      from public.inquiry_attachments
      where inquiry_id = target_inquiry_id and path = target_path;
  end if;
  return attachment_id;
end;
$$;

revoke all on function public.register_inquiry_attachment(uuid, uuid, text, text, text, bigint) from public;
grant execute on function public.register_inquiry_attachment(uuid, uuid, text, text, text, bigint) to anon, authenticated;

create or replace function public.enforce_inquiry_submission_rules()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key text;
  v_email text;
  v_description text;
begin
  v_email := lower(btrim(new.email));
  v_description := btrim(regexp_replace(new.project_description, '[[:space:]]+', ' ', 'g'));
  v_key := 'inquiry-db-email:' || md5(v_email);

  if not public.reserve_rate_limit(v_key, 3600, 4) then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  if public.is_duplicate_inquiry(v_email, v_description) then
    raise exception 'DUPLICATE_INQUIRY' using errcode = 'P0001';
  end if;

  new.email := v_email;
  new.project_description := v_description;
  return new;
end;
$$;

alter function public.enforce_inquiry_submission_rules() set search_path = public, pg_temp;

create or replace function public.enforce_data_request_submission_rules()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email text;
  v_details text;
begin
  v_email := lower(btrim(new.email));
  v_details := btrim(regexp_replace(new.details, '[[:space:]]+', ' ', 'g'));

  if new.status is distinct from 'new' then
    raise exception 'INVALID_DATA_REQUEST_STATUS' using errcode = 'P0001';
  end if;
  if new.reference_code is null or new.reference_code !~ '^VR-[A-Z0-9]{10}$' then
    raise exception 'INVALID_DATA_REQUEST_REFERENCE' using errcode = 'P0001';
  end if;
  if new.lookup_token_hash is null or new.lookup_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'INVALID_DATA_REQUEST_TOKEN' using errcode = 'P0001';
  end if;
  if not public.reserve_rate_limit('data-request-db-email:' || md5(v_email), 3600, 3) then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  new.email := v_email;
  new.details := v_details;
  new.status := 'new';
  return new;
end;
$$;

drop trigger if exists data_requests_submission_rules on public.data_requests;
create trigger data_requests_submission_rules
  before insert on public.data_requests
  for each row execute function public.enforce_data_request_submission_rules();

create or replace function public.get_data_request_status(target_reference text, target_token_hash text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(
    (
      select jsonb_build_object(
        'reference', d.reference_code,
        'request_type', d.request_type,
        'status', d.status,
        'created_at', d.created_at,
        'updated_at', d.updated_at
      )
      from public.data_requests d
      where d.reference_code = target_reference
        and d.lookup_token_hash = target_token_hash
      limit 1
    ),
    '{}'::jsonb
  );
$$;

revoke all on function public.get_data_request_status(text, text) from public;
grant execute on function public.get_data_request_status(text, text) to anon, authenticated;

create or replace function public.mark_conversation_waiting_on_studio(target_conversation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.client_conversations
    set status = 'waiting_on_studio',
        updated_by = auth.uid(),
        updated_at = now()
    where id = target_conversation_id
      and client_user_id = auth.uid()
      and status <> 'closed';
  return found;
end;
$$;

revoke all on function public.mark_conversation_waiting_on_studio(uuid) from public;
grant execute on function public.mark_conversation_waiting_on_studio(uuid) to authenticated;

drop policy if exists anon_insert_inquiries on public.inquiries;
create policy anon_insert_inquiries on public.inquiries
  for insert to anon
  with check (
    char_length(full_name) between 2 and 160
    and char_length(email) between 3 and 320
    and email like '%@%'
    and char_length(project_description) between 20 and 10000
    and status = 'new'
    and priority = 'normal'
    and source in ('contact', 'consultation')
    and upload_token is not null
    and created_at between now() - interval '5 minutes' and now() + interval '5 minutes'
  );

drop policy if exists anon_insert_data_requests on public.data_requests;
create policy anon_insert_data_requests on public.data_requests
  for insert to anon, authenticated
  with check (
    char_length(email) between 3 and 320
    and email like '%@%'
    and char_length(details) between 10 and 5000
    and status = 'new'
    and reference_code ~ '^VR-[A-Z0-9]{10}$'
    and lookup_token_hash ~ '^[0-9a-f]{64}$'
    and created_at between now() - interval '5 minutes' and now() + interval '5 minutes'
  );

drop policy if exists editor_select_media_assets on public.media_assets;
create policy editor_select_media_assets on public.media_assets
  for select to authenticated
  using (public.is_content_editor() and bucket <> 'private-team-originals');

commit;
