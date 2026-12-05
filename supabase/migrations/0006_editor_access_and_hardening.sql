begin;

drop policy if exists editor_select_projects on public.projects;
create policy editor_select_projects on public.projects
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists editor_select_project_media on public.project_media;
create policy editor_select_project_media on public.project_media
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists editor_select_project_technologies on public.project_technologies;
create policy editor_select_project_technologies on public.project_technologies
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists editor_select_services on public.services;
create policy editor_select_services on public.services
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists editor_select_team_members on public.team_members;
create policy editor_select_team_members on public.team_members
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists editor_select_testimonials on public.testimonials;
create policy editor_select_testimonials on public.testimonials
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists editor_select_blog_posts on public.blog_posts;
create policy editor_select_blog_posts on public.blog_posts
  for select to authenticated
  using (public.is_content_editor());

drop policy if exists veyra_public_objects_editor_delete on storage.objects;
create policy veyra_public_objects_editor_delete on storage.objects
  for delete to authenticated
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

alter function public.get_public_site_settings() set search_path = public, pg_temp;
alter function public.reserve_rate_limit(text, integer, integer) set search_path = public, pg_temp;
alter function public.is_duplicate_inquiry(text, text) set search_path = public, pg_temp;
alter function public.enforce_inquiry_submission_rules() set search_path = public, pg_temp;
alter function public.is_admin(uuid) set search_path = public, pg_temp;
alter function public.is_content_editor(uuid) set search_path = public, pg_temp;
alter function public.enforce_team_publication_consent() set search_path = public, pg_temp;
alter function public.enforce_testimonial_approval() set search_path = public, pg_temp;

revoke all on function public.is_admin(uuid) from anon;
grant execute on function public.is_admin(uuid) to authenticated;
revoke all on function public.is_content_editor(uuid) from anon;
grant execute on function public.is_content_editor(uuid) to authenticated;
revoke all on function public.reserve_rate_limit(text, integer, integer) from anon, authenticated;
revoke all on function public.is_duplicate_inquiry(text, text) from anon, authenticated;

alter table public.team_members add column if not exists consent_confirmed_by uuid references auth.users(id) on delete set null;
alter table public.team_members add column if not exists consent_confirmed_at timestamptz;
alter table public.testimonials add column if not exists approved_by uuid references auth.users(id) on delete set null;
alter table public.testimonials add column if not exists approved_at timestamptz;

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

  return new;
end;
$$;

drop trigger if exists team_members_publication_consent on public.team_members;
create trigger team_members_publication_consent
  before insert or update of visibility, consent_confirmed on public.team_members
  for each row execute function public.enforce_team_publication_consent();

create or replace function public.enforce_testimonial_approval()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    if new.approved and not public.is_admin(auth.uid()) then
      raise exception 'APPROVAL_ADMIN_ONLY' using errcode = 'P0001';
    end if;
    if new.approved then
      new.approved_by := auth.uid();
      new.approved_at := now();
    else
      new.approved_by := null;
      new.approved_at := null;
    end if;
  elsif new.approved is distinct from old.approved then
    if not public.is_admin(auth.uid()) then
      raise exception 'APPROVAL_ADMIN_ONLY' using errcode = 'P0001';
    end if;
    if new.approved then
      new.approved_by := auth.uid();
      new.approved_at := now();
    else
      new.approved_by := null;
      new.approved_at := null;
    end if;
  end if;

  if new.published and not new.approved then
    raise exception 'TESTIMONIAL_APPROVAL_REQUIRED' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists testimonials_publication_approval on public.testimonials;
create trigger testimonials_publication_approval
  before insert or update of published, approved on public.testimonials
  for each row execute function public.enforce_testimonial_approval();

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

drop trigger if exists inquiries_submission_rules on public.inquiries;
create trigger inquiries_submission_rules
  before insert on public.inquiries
  for each row execute function public.enforce_inquiry_submission_rules();

commit;
