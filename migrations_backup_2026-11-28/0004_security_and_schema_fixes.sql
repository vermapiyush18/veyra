-- NON-TRANSACTIONAL FAILURE RECOVERY:
-- On failure, inspect `supabase migration list --remote`, restore the pre-migration dumps,
-- then repair versions only after the database is known-good.
-- Public storage read policy is intentionally owned by 0009 so reruns cannot reintroduce
-- broad public object access.

alter table public.blog_categories add column if not exists display_order int not null default 0;

create index if not exists blog_categories_display_order_idx on public.blog_categories (display_order, name);

create or replace function public.is_admin(user_id uuid default auth.uid())
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = user_id
      and role = 'admin'
  );
$$;

create or replace function public.is_content_editor(user_id uuid default auth.uid())
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = user_id
      and role in ('admin', 'editor')
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to anon, authenticated;
revoke all on function public.is_content_editor(uuid) from public;
grant execute on function public.is_content_editor(uuid) to anon, authenticated;

drop policy if exists admin_all_profiles on public.profiles;
create policy admin_all_profiles on public.profiles
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists own_profile_select on public.profiles;
create policy own_profile_select on public.profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists admin_all_site_settings on public.site_settings;
create policy admin_all_site_settings on public.site_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_inquiries on public.inquiries;
create policy admin_all_inquiries on public.inquiries
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists anon_insert_inquiries on public.inquiries;
create policy anon_insert_inquiries on public.inquiries
  for insert to anon
  with check (
    char_length(full_name) between 2 and 160
    and char_length(email) between 3 and 320
    and email like '%@%'
    and char_length(project_description) between 20 and 10000
  );

drop policy if exists admin_all_inquiry_notes on public.inquiry_notes;
create policy admin_all_inquiry_notes on public.inquiry_notes
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_media_assets on public.media_assets;
create policy admin_all_media_assets on public.media_assets
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_select_media_assets on public.media_assets;
create policy editor_select_media_assets on public.media_assets
  for select to authenticated
  using (public.is_content_editor());
drop policy if exists editor_insert_media_assets on public.media_assets;
create policy editor_insert_media_assets on public.media_assets
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_media_assets on public.media_assets;
create policy editor_update_media_assets on public.media_assets
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_rate_limit_events on public.rate_limit_events;
create policy admin_all_rate_limit_events on public.rate_limit_events
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_project_categories on public.project_categories;
create policy admin_all_project_categories on public.project_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_project_categories on public.project_categories;
create policy editor_write_project_categories on public.project_categories
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_project_categories on public.project_categories;
create policy editor_update_project_categories on public.project_categories
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_technologies on public.technologies;
create policy admin_all_technologies on public.technologies
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_technologies on public.technologies;
create policy editor_write_technologies on public.technologies
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_technologies on public.technologies;
create policy editor_update_technologies on public.technologies
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_projects on public.projects;
create policy admin_all_projects on public.projects
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_projects on public.projects;
create policy editor_write_projects on public.projects
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_projects on public.projects;
create policy editor_update_projects on public.projects
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_project_media on public.project_media;
create policy admin_all_project_media on public.project_media
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_project_media on public.project_media;
create policy editor_write_project_media on public.project_media
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_project_media on public.project_media;
create policy editor_update_project_media on public.project_media
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());
drop policy if exists editor_delete_project_media on public.project_media;

drop policy if exists admin_all_project_technologies on public.project_technologies;
create policy admin_all_project_technologies on public.project_technologies
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_project_technologies on public.project_technologies;
create policy editor_write_project_technologies on public.project_technologies
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_delete_project_technologies on public.project_technologies;

drop policy if exists admin_all_services on public.services;
create policy admin_all_services on public.services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_services on public.services;
create policy editor_write_services on public.services
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_services on public.services;
create policy editor_update_services on public.services
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_team_members on public.team_members;
create policy admin_all_team_members on public.team_members
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_team_members on public.team_members;
create policy editor_write_team_members on public.team_members
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_team_members on public.team_members;
create policy editor_update_team_members on public.team_members
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_testimonials on public.testimonials;
create policy admin_all_testimonials on public.testimonials
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_testimonials on public.testimonials;
create policy editor_write_testimonials on public.testimonials
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_testimonials on public.testimonials;
create policy editor_update_testimonials on public.testimonials
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_blog_categories on public.blog_categories;
create policy admin_all_blog_categories on public.blog_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_blog_categories on public.blog_categories;
create policy editor_write_blog_categories on public.blog_categories
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_blog_categories on public.blog_categories;
create policy editor_update_blog_categories on public.blog_categories
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

drop policy if exists admin_all_blog_posts on public.blog_posts;
create policy admin_all_blog_posts on public.blog_posts
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists editor_write_blog_posts on public.blog_posts;
create policy editor_write_blog_posts on public.blog_posts
  for insert to authenticated
  with check (public.is_content_editor());
drop policy if exists editor_update_blog_posts on public.blog_posts;
create policy editor_update_blog_posts on public.blog_posts
  for update to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

create or replace function public.enforce_team_publication_consent()
returns trigger
language plpgsql
as $$
begin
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
as $$
begin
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
set search_path = public
as $$
declare
  v_headers jsonb := '{}'::jsonb;
  v_ip text;
  v_key text;
begin
  begin
    v_headers := nullif(current_setting('request.headers', true), '')::jsonb;
  exception when others then
    v_headers := '{}'::jsonb;
  end;

  v_ip := coalesce(
    nullif(v_headers ->> 'x-real-ip', ''),
    nullif(v_headers ->> 'x-forwarded-for', ''),
    lower(new.email)
  );
  v_key := 'inquiry-db:' || left(regexp_replace(v_ip, '[^a-zA-Z0-9.:_-]', '', 'g'), 100);

  if not public.reserve_rate_limit(v_key, 3600, 4) then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  if public.is_duplicate_inquiry(new.email, new.project_description) then
    raise exception 'DUPLICATE_INQUIRY' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists inquiries_submission_rules on public.inquiries;
create trigger inquiries_submission_rules
  before insert on public.inquiries
  for each row execute function public.enforce_inquiry_submission_rules();

update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']::text[]
where id = 'site-assets';

do $$
declare
  policy_name text;
begin
  foreach policy_name in array array[
    'veyra_admin_read_private_originals',
    'veyra_admin_insert_objects',
    'veyra_admin_update_objects',
    'veyra_admin_delete_objects',
    'veyra_private_originals_admin_read',
    'veyra_public_objects_editor_insert',
    'veyra_public_objects_editor_update',
    'veyra_private_originals_admin_insert',
    'veyra_private_originals_admin_update',
    'veyra_all_objects_admin_delete'
  ] loop
    execute format('drop policy if exists %I on storage.objects', policy_name);
  end loop;
end;
$$;

create policy veyra_private_originals_admin_read on storage.objects
  for select to authenticated
  using (bucket_id = 'private-team-originals' and public.is_admin());

create policy veyra_public_objects_editor_insert on storage.objects
  for insert to authenticated
  with check (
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

create policy veyra_public_objects_editor_update on storage.objects
  for update to authenticated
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
  )
  with check (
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

create policy veyra_private_originals_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'private-team-originals' and public.is_admin());

create policy veyra_private_originals_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'private-team-originals' and public.is_admin())
  with check (bucket_id = 'private-team-originals' and public.is_admin());

create policy veyra_all_objects_admin_delete on storage.objects
  for delete to authenticated
  using (public.is_admin());
