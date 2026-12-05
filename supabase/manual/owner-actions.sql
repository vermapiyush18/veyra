select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and upper(cmd::text) = 'SELECT'
order by tablename, policyname;

select table_name, grantee,
       string_agg(privilege_type, ',' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'project_categories','technologies','projects','project_media',
    'project_technologies','services','team_members','testimonials',
    'blog_categories','blog_posts','service_categories'
  )
  and grantee in ('anon','authenticated')
group by table_name, grantee
order by table_name, grantee;

select c.relname, c.relrowsecurity, c.relforcerowsecurity
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'project_categories','technologies','projects','project_media',
    'project_technologies','services','team_members','testimonials',
    'blog_categories','blog_posts','service_categories'
  )
order by c.relname;

begin;

alter table public.inquiries
  add column if not exists custom_requirement text;

alter table public.inquiries
  drop constraint if exists inquiries_custom_requirement_check;

select id, service, custom_requirement
from public.inquiries
where custom_requirement is not null
  and not (
    service is not null
    and service = 'Other'
    and char_length(btrim(custom_requirement)) between 3 and 1000
  );

alter table public.inquiries
  add constraint inquiries_custom_requirement_check check (
    custom_requirement is null
    or (
      service is not null
      and service = 'Other'
      and char_length(btrim(custom_requirement)) between 3 and 1000
    )
  );

commit;

begin;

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
to anon, authenticated;

commit;

select table_name, grantee,
       string_agg(privilege_type, ',' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'project_categories','technologies','projects','project_media',
    'project_technologies','services','team_members','testimonials',
    'blog_categories','blog_posts','service_categories'
  )
  and grantee in ('anon','authenticated')
group by table_name, grantee
order by table_name, grantee;

select conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'public.inquiries'::regclass
  and conname = 'inquiries_custom_requirement_check';

select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'inquiries'
  and column_name in ('privacy_consent_accepted', 'privacy_consent_accepted_at')
order by column_name;

select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'team_members'
  and column_name in (
    'slug','short_introduction','specializations','technologies','contributed_projects',
    'professional_experience','education','social_links','model_path','original_model_path','model_settings'
  )
order by column_name;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'team-3d-models';
