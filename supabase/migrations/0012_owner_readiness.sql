-- Owner-readiness additions: inquiry privacy consent, team profile/3D fields and
-- publish-aware team model storage. This file is prepared locally only; it has not
-- been applied to any remote database from this workspace.

begin;

alter table public.inquiries
  add column if not exists privacy_consent_accepted boolean not null default false;

alter table public.inquiries
  add column if not exists privacy_consent_accepted_at timestamptz;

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
    and privacy_consent_accepted
  );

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
  if not new.privacy_consent_accepted then
    raise exception 'PRIVACY_CONSENT_REQUIRED' using errcode = 'P0001';
  end if;

  if new.privacy_consent_accepted_at is null then
    new.privacy_consent_accepted_at := now();
  end if;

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

revoke all on function public.enforce_inquiry_submission_rules() from public, anon, authenticated;

alter table public.team_members
  add column if not exists slug text;

alter table public.team_members
  add column if not exists short_introduction text;

alter table public.team_members
  add column if not exists specializations jsonb not null default '[]'::jsonb;

alter table public.team_members
  add column if not exists technologies jsonb not null default '[]'::jsonb;

alter table public.team_members
  add column if not exists contributed_projects jsonb not null default '[]'::jsonb;

alter table public.team_members
  add column if not exists professional_experience jsonb not null default '[]'::jsonb;

alter table public.team_members
  add column if not exists education jsonb not null default '[]'::jsonb;

alter table public.team_members
  add column if not exists social_links jsonb not null default '{}'::jsonb;

alter table public.team_members
  add column if not exists model_path text;

alter table public.team_members
  add column if not exists original_model_path text;

alter table public.team_members
  add column if not exists model_settings jsonb not null default '{}'::jsonb;

create unique index if not exists team_members_slug_key
  on public.team_members (slug)
  where slug is not null;

create or replace function public.enforce_team_publication_consent()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    if new.consent_confirmed and not public.is_admin(auth.uid()) then
      raise exception 'CONSENT_ADMIN_ONLY' using errcode = 'P0001';
    end if;
    if new.consent_confirmed then
      new.consent_confirmed_by := auth.uid();
      new.consent_confirmed_at := now();
    else
      new.consent_confirmed_by := null;
      new.consent_confirmed_at := null;
    end if;
  elsif new.consent_confirmed is distinct from old.consent_confirmed then
    if not public.is_admin(auth.uid()) then
      raise exception 'CONSENT_ADMIN_ONLY' using errcode = 'P0001';
    end if;
    if new.consent_confirmed then
      new.consent_confirmed_by := auth.uid();
      new.consent_confirmed_at := now();
    else
      new.consent_confirmed_by := null;
      new.consent_confirmed_at := null;
    end if;
  end if;

  if new.visibility = 'published' and not new.consent_confirmed then
    raise exception 'TEAM_CONSENT_REQUIRED' using errcode = 'P0001';
  end if;

  if new.visibility = 'published' and (new.slug is null or char_length(btrim(new.slug)) = 0) then
    raise exception 'TEAM_SLUG_REQUIRED' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_team_publication_consent() from public, anon, authenticated;

drop trigger if exists team_members_publication_consent on public.team_members;
create trigger team_members_publication_consent
  before insert or update of visibility, consent_confirmed, slug on public.team_members
  for each row execute function public.enforce_team_publication_consent();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'team-3d-models',
  'team-3d-models',
  true,
  52428800,
  array['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

update storage.buckets
set
  file_size_limit = 52428800,
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'model/gltf-binary',
    'model/gltf+json'
  ]::text[]
where id = 'private-team-originals';

create or replace function public.is_published_team_model(p_bucket text, p_path text)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.team_members t
    where t.visibility = 'published'
      and t.consent_confirmed
      and public.asset_path_matches(t.model_path, p_bucket, p_path)
  );
$$;

revoke all on function public.is_published_team_model(text, text) from public, anon, authenticated;
grant execute on function public.is_published_team_model(text, text) to anon, authenticated;

drop policy if exists veyra_public_team_models_read on storage.objects;
create policy veyra_public_team_models_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'team-3d-models'
    and public.is_published_team_model(bucket_id, name)
  );

drop policy if exists veyra_team_models_editor_insert on storage.objects;
create policy veyra_team_models_editor_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'team-3d-models'
    and public.is_content_editor()
  );

drop policy if exists veyra_team_models_editor_update on storage.objects;
create policy veyra_team_models_editor_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'team-3d-models'
    and public.is_content_editor()
  )
  with check (
    bucket_id = 'team-3d-models'
    and public.is_content_editor()
  );

drop policy if exists veyra_team_models_admin_delete on storage.objects;
create policy veyra_team_models_admin_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'team-3d-models'
    and public.is_admin()
  );

drop policy if exists participant_mark_noninternal_messages_read on public.conversation_messages;
create policy participant_mark_noninternal_messages_read on public.conversation_messages
  for update to authenticated
  using (
    not is_internal
    and sender_id <> auth.uid()
    and public.can_access_conversation(conversation_id)
  )
  with check (
    not is_internal
    and sender_id <> auth.uid()
    and public.can_access_conversation(conversation_id)
    and read_at is not null
  );

commit;
