-- Initial VEYRA STUDIO schema, RLS, and admin bootstrap support.
-- Apply the first-admin bootstrap only through scripts/create-admin.mjs after this migration.
-- Public registration is intentionally not enabled; the auth trigger below exists only
-- for admin-created users and must not be paired with a public signup form.
--
-- NON-TRANSACTIONAL FAILURE RECOVERY:
-- This migration is not wrapped in BEGIN/COMMIT. On failure, inspect migrations with
-- `supabase migration list --remote`, restore the pre-migration schema/data dumps, then
-- use `supabase migration repair --remote --status reverted <version>` only after the
-- database is known-good. Do not rerun partially applied migrations blindly.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'viewer' check (role in ('viewer', 'editor', 'admin')),
  created_at timestamptz default now()
);

create table public.site_settings (
  id int primary key check (id = 1),
  studio_name text,
  tagline text,
  description text,
  email text,
  whatsapp_number text,
  phone text,
  address text,
  social_linkedin text,
  social_instagram text,
  social_github text,
  social_x text,
  logo_path text,
  announcement_text text,
  announcement_enabled boolean default false,
  footer_text text,
  seo_title text,
  seo_description text,
  og_image_path text,
  insights_enabled boolean default true,
  testimonials_enabled boolean default true,
  theme_accent text default '#4da3ff',
  updated_at timestamptz default now(),
  updated_by uuid references auth.users(id)
);

insert into public.site_settings (
  id,
  studio_name,
  tagline,
  description,
  email,
  whatsapp_number,
  phone,
  address,
  social_linkedin,
  social_instagram,
  social_github,
  social_x,
  logo_path,
  announcement_text,
  announcement_enabled,
  footer_text,
  seo_title,
  seo_description,
  og_image_path,
  insights_enabled,
  testimonials_enabled,
  theme_accent
)
values (
  1,
  'VEYRA STUDIO',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  false,
  '',
  '',
  '',
  '',
  true,
  true,
  '#4da3ff'
)
on conflict (id) do nothing;

create table public.project_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  display_order int default 0,
  created_at timestamptz default now()
);

create table public.technologies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text unique not null,
  display_order int default 0,
  created_at timestamptz default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  short_description text,
  full_description text,
  cover_image text,
  thumbnail text,
  video_url text,
  category_id uuid references public.project_categories(id) on delete set null,
  client_name text,
  completed_on date,
  live_url text,
  github_url text,
  objectives text,
  challenges text,
  solutions text,
  key_features jsonb not null default '[]'::jsonb,
  design_approach text,
  results text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  seo_title text,
  seo_description text,
  display_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  published_at timestamptz
);

create table public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  url text not null,
  alt_text text,
  caption text,
  display_order int default 0,
  created_at timestamptz default now()
);

create table public.project_technologies (
  project_id uuid references public.projects(id) on delete cascade,
  technology_id uuid references public.technologies(id) on delete cascade,
  primary key (project_id, technology_id)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  short_description text,
  description text,
  icon text,
  category text not null default 'Development',
  features jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  cover_image text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  display_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role text not null,
  bio text,
  avatar_path text,
  original_photo_path text,
  skills jsonb not null default '[]'::jsonb,
  expertise jsonb not null default '[]'::jsonb,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  model_url text,
  display_order int default 0,
  visibility text not null default 'hidden' check (visibility in ('hidden', 'published')),
  consent_confirmed boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_role text,
  company text,
  quote text not null,
  rating int check (rating between 1 and 5),
  approved boolean not null default false,
  published boolean not null default false,
  display_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  created_at timestamptz default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text,
  cover_image text,
  category_id uuid references public.blog_categories(id) on delete set null,
  tags jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  seo_title text,
  seo_description text,
  reading_minutes int,
  published_at timestamptz,
  display_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  company text,
  service text,
  project_description text not null,
  budget text,
  timeline text,
  reference_url text,
  additional_message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'in_progress', 'completed', 'archived')),
  source text not null default 'contact' check (source in ('contact', 'consultation')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint inquiries_full_name_length_check check (char_length(full_name) <= 160),
  constraint inquiries_email_length_check check (char_length(email) <= 320 and email like '%@%'),
  constraint inquiries_project_description_length_check check (char_length(project_description) <= 10000)
);

create table public.inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  note text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  path text not null,
  bucket text not null,
  file_type text,
  size_bytes bigint,
  mime_type text,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table public.rate_limit_events (
  id bigint generated always as identity primary key,
  rule_key text not null,
  created_at timestamptz not null default now(),
  constraint rate_limit_events_rule_key_length_check check (char_length(rule_key) <= 200)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at
before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists team_members_set_updated_at on public.team_members;
create trigger team_members_set_updated_at
before update on public.team_members
for each row execute function public.set_updated_at();

drop trigger if exists testimonials_set_updated_at on public.testimonials;
create trigger testimonials_set_updated_at
before update on public.testimonials
for each row execute function public.set_updated_at();

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
before update on public.blog_posts
for each row execute function public.set_updated_at();

drop trigger if exists inquiries_set_updated_at on public.inquiries;
create trigger inquiries_set_updated_at
before update on public.inquiries
for each row execute function public.set_updated_at();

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
      and role in ('admin', 'editor')
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    'viewer'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.project_categories enable row level security;
alter table public.technologies enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.project_technologies enable row level security;
alter table public.services enable row level security;
alter table public.team_members enable row level security;
alter table public.testimonials enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.inquiries enable row level security;
alter table public.inquiry_notes enable row level security;
alter table public.media_assets enable row level security;
alter table public.rate_limit_events enable row level security;

drop policy if exists admin_all_profiles on public.profiles;
create policy admin_all_profiles on public.profiles
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_site_settings on public.site_settings;
create policy admin_all_site_settings on public.site_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_project_categories on public.project_categories;
create policy public_read_project_categories on public.project_categories
  for select to anon, authenticated using (true);
drop policy if exists admin_all_project_categories on public.project_categories;
create policy admin_all_project_categories on public.project_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_technologies on public.technologies;
create policy public_read_technologies on public.technologies
  for select to anon, authenticated using (true);
drop policy if exists admin_all_technologies on public.technologies;
create policy admin_all_technologies on public.technologies
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_projects on public.projects;
create policy public_read_projects on public.projects
  for select to anon, authenticated using (status = 'published');
drop policy if exists admin_all_projects on public.projects;
create policy admin_all_projects on public.projects
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_project_media on public.project_media;
create policy public_read_project_media on public.project_media
  for select to anon, authenticated using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published'
    )
  );
drop policy if exists admin_all_project_media on public.project_media;
create policy admin_all_project_media on public.project_media
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_project_technologies on public.project_technologies;
create policy public_read_project_technologies on public.project_technologies
  for select to anon, authenticated using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published'
    )
  );
drop policy if exists admin_all_project_technologies on public.project_technologies;
create policy admin_all_project_technologies on public.project_technologies
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_services on public.services;
create policy public_read_services on public.services
  for select to anon, authenticated using (status = 'published');
drop policy if exists admin_all_services on public.services;
create policy admin_all_services on public.services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_team_members on public.team_members;
create policy public_read_team_members on public.team_members
  for select to anon, authenticated using (
    visibility = 'published' and consent_confirmed = true
  );
drop policy if exists admin_all_team_members on public.team_members;
create policy admin_all_team_members on public.team_members
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_testimonials on public.testimonials;
create policy public_read_testimonials on public.testimonials
  for select to anon, authenticated using (published = true and approved = true);
drop policy if exists admin_all_testimonials on public.testimonials;
create policy admin_all_testimonials on public.testimonials
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_blog_categories on public.blog_categories;
create policy public_read_blog_categories on public.blog_categories
  for select to anon, authenticated using (true);
drop policy if exists admin_all_blog_categories on public.blog_categories;
create policy admin_all_blog_categories on public.blog_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists public_read_blog_posts on public.blog_posts;
create policy public_read_blog_posts on public.blog_posts
  for select to anon, authenticated using (status = 'published');
drop policy if exists admin_all_blog_posts on public.blog_posts;
create policy admin_all_blog_posts on public.blog_posts
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_inquiries on public.inquiries;
create policy admin_all_inquiries on public.inquiries
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_inquiry_notes on public.inquiry_notes;
create policy admin_all_inquiry_notes on public.inquiry_notes
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_media_assets on public.media_assets;
create policy admin_all_media_assets on public.media_assets
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_rate_limit_events on public.rate_limit_events;
create policy admin_all_rate_limit_events on public.rate_limit_events
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists project_categories_display_order_idx on public.project_categories (display_order, created_at desc);
create index if not exists technologies_display_order_idx on public.technologies (display_order, created_at desc);
create index if not exists projects_status_published_at_idx on public.projects (status, published_at desc);
create index if not exists projects_display_order_idx on public.projects (display_order);
create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists projects_category_id_idx on public.projects (category_id);
create index if not exists project_media_project_id_idx on public.project_media (project_id, display_order);
create index if not exists project_technologies_technology_id_idx on public.project_technologies (technology_id);
create index if not exists services_status_display_order_idx on public.services (status, display_order);
create index if not exists services_created_at_idx on public.services (created_at desc);
create index if not exists team_members_visibility_idx on public.team_members (visibility, consent_confirmed, display_order);
create index if not exists testimonials_visibility_idx on public.testimonials (published, approved, display_order);
create index if not exists blog_posts_status_published_at_idx on public.blog_posts (status, published_at desc);
create index if not exists blog_posts_display_order_idx on public.blog_posts (display_order);
create index if not exists blog_posts_created_at_idx on public.blog_posts (created_at desc);
create index if not exists inquiries_status_created_at_idx on public.inquiries (status, created_at desc);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiry_notes_inquiry_id_idx on public.inquiry_notes (inquiry_id);
create index if not exists media_assets_created_at_idx on public.media_assets (created_at desc);
create index if not exists rate_limit_events_rule_key_created_at_idx on public.rate_limit_events (rule_key, created_at desc);
