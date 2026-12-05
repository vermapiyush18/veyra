import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const migrationsDir = path.resolve(process.cwd(), 'supabase/migrations');
const files = fs.readdirSync(migrationsDir).filter((name) => /^\d{4}_.*\.sql$/.test(name)).sort();
const requiredFiles = [
  '0001_initial.sql',
  '0002_storage.sql',
  '0003_public_functions.sql',
  '0004_security_and_schema_fixes.sql',
  '0005_editor_relation_deletes.sql',
  '0006_editor_access_and_hardening.sql',
  '0007_client_workspace.sql',
  '0008_final_security_hardening.sql',
  '0009_final_storage_and_conversation_hardening.sql',
  '0010_inquiry_service_selection.sql',
  '0011_least_privilege_grants.sql',
  '0012_owner_readiness.sql',
  '0013_studio_taxonomy_seed.sql',
];
const sql = (name: string) => fs.readFileSync(path.join(migrationsDir, name), 'utf8');

describe('migration sequence guards', () => {
  it('contains every migration in order', () => {
    expect(files).toEqual(requiredFiles);
  });

  it('never drops tables, columns or truncates data', () => {
    for (const name of files) {
      const content = sql(name).toLowerCase();
      expect(content).not.toContain('drop table');
      expect(content).not.toContain('drop column');
      expect(content).not.toContain('truncate ');
    }
  });

  it('defines the core schema and public RPCs', () => {
    const initial = sql('0001_initial.sql');
    const functions = sql('0003_public_functions.sql');
    for (const table of ['profiles', 'projects', 'project_media', 'project_technologies', 'services', 'team_members', 'testimonials', 'blog_categories', 'blog_posts', 'inquiries', 'inquiry_notes', 'media_assets', 'rate_limit_events', 'site_settings']) {
      expect(initial).toContain(`create table public.${table}`);
    }
    expect(functions).toContain('public.get_public_site_settings()');
    expect(functions).toContain('public.reserve_rate_limit(');
    expect(functions).toContain('public.is_duplicate_inquiry(');
  });

  it('enforces the post-0004 admin/editor split and publication rules', () => {
    const security = sql('0004_security_and_schema_fixes.sql');
    expect(security).toContain("and role = 'admin'");
    expect(security).toContain("role in ('admin', 'editor')");
    expect(security).toContain('public.is_content_editor');
    expect(security).toContain('TEAM_CONSENT_REQUIRED');
    expect(security).toContain('TESTIMONIAL_APPROVAL_REQUIRED');
    expect(security).toContain('RATE_LIMITED');
    expect(security).toContain('DUPLICATE_INQUIRY');
    expect(security).toContain('add column if not exists display_order');
    expect(security).toContain('where id = \'site-assets\'');
  });

  it('protects private and unpublished data with RLS', () => {
    const all = files.map(sql).join('\n');
    for (const policy of ['admin_all_inquiries', 'admin_all_inquiry_notes', 'admin_all_profiles', 'admin_all_site_settings', 'public_read_projects', 'public_read_services', 'public_read_team_members', 'public_read_testimonials', 'public_read_blog_posts']) {
      expect(all).toContain(policy);
    }
    expect(sql('0002_storage.sql')).not.toContain('alter table storage.objects enable row level security');
    expect(sql('0004_security_and_schema_fixes.sql')).toContain("bucket_id = 'private-team-originals' and public.is_admin()");
  });

  it('restores editor relation deletes without widening top-level deletion', () => {
    const fix = sql('0005_editor_relation_deletes.sql');
    expect(fix).toContain('create policy editor_delete_project_media on public.project_media');
    expect(fix).toContain('create policy editor_delete_project_technologies on public.project_technologies');
    expect(fix).toContain('using (public.is_content_editor())');
    expect(fix).not.toContain('to authenticated using (true)');
  });

  it('restores editor visibility and hardens privileged functions', () => {
    const hardening = sql('0006_editor_access_and_hardening.sql');
    for (const resource of ['projects', 'project_media', 'project_technologies', 'services', 'team_members', 'testimonials', 'blog_posts']) {
      expect(hardening).toContain(`create policy editor_select_${resource} on public.${resource}`);
    }
    expect(hardening).toContain('create policy veyra_public_objects_editor_delete on storage.objects');
    expect(hardening).toContain('set search_path = public, pg_temp');
    expect(hardening).toContain('revoke all on function public.is_admin(uuid) from anon');
    expect(hardening).toContain('revoke all on function public.reserve_rate_limit(text, integer, integer) from anon, authenticated');
    expect(hardening).toContain('add column if not exists consent_confirmed_by');
    expect(hardening).toContain('add column if not exists approved_by');
    expect(hardening).toContain('CONSENT_ADMIN_ONLY');
    expect(hardening).toContain('APPROVAL_ADMIN_ONLY');
  });

  it('creates the private client workspace with least-privilege rules', () => {
    const workspace = sql('0007_client_workspace.sql');
    for (const table of ['service_categories', 'client_conversations', 'conversation_participants', 'conversation_messages', 'message_attachments', 'inquiry_attachments', 'data_requests', 'activity_logs']) {
      expect(workspace).toContain(`create table if not exists public.${table}`);
      expect(workspace).toContain(`alter table public.${table} enable row level security`);
    }
    expect(workspace).toContain("role in ('viewer', 'client', 'editor', 'admin')");
    expect(workspace).toContain('client_insert_own_conversations');
    expect(workspace).toContain('participant_insert_conversation_messages');
    expect(workspace).toContain('INTERNAL_MESSAGE_ADMIN_ONLY');
    expect(workspace).toContain("bucket_id = 'client-files'");
    expect(workspace).toContain('register_inquiry_attachment');
    expect(workspace).toContain('inquiries_priority_check');
    expect(workspace).toContain('upload_token');
    expect(workspace).toContain('inquiry_attachment_token_valid');
    expect(workspace).toContain('is_valid_inquiry_attachment_path');
    expect(workspace).toContain('not is_internal');
    expect(workspace).toContain('INQUIRY_ATTACHMENT_FORBIDDEN');
    expect(workspace).not.toContain('grant execute on function public.inquiry_exists');
    expect(workspace).not.toContain('create policy client_files_public_read');
  });

  it('hardens public submissions, attachment registration and privacy tracking', () => {
    const hardening = sql('0008_final_security_hardening.sql');
    const workspace = sql('0007_client_workspace.sql');
    expect(workspace).toContain("array_length(parts, 1), 0) <> 3");
    expect(hardening).toContain("array_length(parts, 1), 0) <> 3");
    expect(hardening).toContain("o.metadata ->> 'mimetype'");
    expect(hardening).toContain("attachment_count >= 10");
    expect(hardening).toContain('inquiry_attachments_inquiry_path_idx');
    expect(hardening).toContain("status = 'new'");
    expect(hardening).toContain("reference_code ~ '^VR-[A-Z0-9]{10}$'");
    expect(hardening).toContain("lookup_token_hash ~ '^[0-9a-f]{64}$'");
    expect(hardening).toContain('get_data_request_status');
    expect(hardening).toContain('mark_conversation_waiting_on_studio');
    expect(hardening).toContain("bucket <> 'private-team-originals'");
    expect(hardening).not.toContain('drop table');
    expect(hardening).not.toContain('drop column');
    expect(hardening).not.toContain('truncate ');
  });

  it('does not derive inquiry rate-limit keys from client-supplied IP headers', () => {
    const hardening = sql('0006_editor_access_and_hardening.sql');
    expect(hardening).toContain("'inquiry-db-email:' || md5(v_email)");
    expect(hardening).not.toContain("nullif(v_headers ->> 'cf-connecting-ip', '')");
  });

  it('documents non-transactional failure recovery in the early migration chain', () => {
    for (const name of files.slice(0, 5)) {
      const content = sql(name);
      expect(content).toContain('NON-TRANSACTIONAL FAILURE RECOVERY');
      expect(content).toContain('supabase migration list --remote');
    }
  });

  it('guards repeatable policy, trigger and index creation', () => {
    for (const name of files) {
      const content = sql(name);
      const createsPolicies = Array.from(content.matchAll(/create policy\s+([a-z0-9_]+)/g), (match) => match[1]);
      for (const policy of createsPolicies) {
        const explicitDrop = content.includes(`drop policy if exists ${policy}`);
        const dynamicDrop = content.includes(`'${policy}'`) && content.includes('drop policy if exists %I');
        expect(explicitDrop || dynamicDrop, `${name}: ${policy}`).toBe(true);
      }
      const createsTriggers = Array.from(content.matchAll(/create trigger\s+([a-z0-9_]+)/g), (match) => match[1]);
      for (const trigger of createsTriggers) {
        expect(content.includes(`drop trigger if exists ${trigger}`), `${name}: ${trigger}`).toBe(true);
      }
      expect(content, name).not.toMatch(/create index\s+(?!if not exists)/);
    }
  });

  it('keeps 0002 rerun-safe without owning storage policies', () => {
    const storage = sql('0002_storage.sql');
    expect(storage).toContain('on conflict (id) do update set');
    expect(storage).toContain("'client-files'");
    expect(storage).not.toContain('create policy');
    expect(storage).not.toContain("'image/svg+xml'");
  });

  it('does not let earlier migrations reintroduce broad storage access', () => {
    expect(sql('0004_security_and_schema_fixes.sql')).not.toContain('create policy veyra_public_read_objects');
    const workspace = sql('0007_client_workspace.sql');
    expect(workspace).not.toContain('create policy client_files_select_own');
    expect(workspace).not.toContain('create policy client_files_insert_own');
    expect(workspace).not.toContain('create policy client_files_anon_inquiry_upload');
    expect(workspace).not.toContain('from public.conversation_participants p');
  });

  it('enforces publish-aware storage, strict conversation access, and attachment limits in 0009', () => {
    const final = sql('0009_final_storage_and_conversation_hardening.sql');
    for (const token of [
      'public.is_published_asset(bucket_id, name)',
      'public.can_read_client_file(name)',
      'public.can_upload_client_file(name, metadata ->> \'mimetype\', metadata ->> \'size\')',
      'public.can_upload_inquiry_attachment(name, metadata ->> \'mimetype\', metadata ->> \'size\')',
      'public.cleanup_expired_inquiry_storage(interval)',
      'after delete on public.inquiries',
      'public.is_admin(auth.uid()) or c.client_user_id = auth.uid()',
      "not m.is_internal"
    ]) {
      expect(final).toContain(token);
    }
    expect(final).not.toContain('p.user_id = auth.uid()');
    expect(final).not.toContain('to anon, authenticated\n  using (true)');
    expect(final).toContain('begin;');
    expect(final).toContain('commit;');
  });

  it('adds compatible custom requirement storage in 0010', () => {
    const selection = sql('0010_inquiry_service_selection.sql');
    expect(selection).toContain('add column if not exists custom_requirement text');
    expect(selection).toContain('alter table public.inquiries\n  drop constraint if exists inquiries_custom_requirement_check;');
    expect(selection).toContain('service is not null');
    expect(selection).toContain("service = 'Other'");
    expect(selection).toContain('char_length(btrim(custom_requirement)) between 3 and 1000');
    expect(selection).not.toContain('drop constraint if exists inquiries_custom_requirement_check on public.inquiries');
    expect(selection).not.toContain('drop column');
  });

  it('prepares least-privilege grants and privilege hardening in 0011', () => {
    const grants = sql('0011_least_privilege_grants.sql');
    for (const token of [
      'grant usage on schema public to anon, authenticated',
      'alter table storage.objects enable row level security',
      'grant insert on public.inquiries, public.data_requests to anon',
      'grant select on',
      'grant insert, update, delete on',
      'to authenticated',
      'user_id = auth.uid()',
      'create or replace function public.cleanup_inquiry_storage_internal(target_inquiry_id uuid)',
      'return public.cleanup_inquiry_storage_internal(target_inquiry_id)',
      'perform public.cleanup_inquiry_storage_internal(old.id)',
      'revoke all on function public.cleanup_inquiry_storage_internal(uuid) from public, anon, authenticated',
      "if not public.is_admin(auth.uid()) then",
      'grant execute on function public.get_public_site_settings() to anon, authenticated',
      'grant execute on function public.inquiry_attachment_token_valid(uuid, uuid) to anon, authenticated',
      'grant execute on function public.register_inquiry_attachment(uuid, uuid, text, text, text, bigint) to anon, authenticated',
      'grant execute on function public.get_data_request_status(text, text) to anon, authenticated',
      'grant execute on function public.mark_conversation_waiting_on_studio(uuid) to authenticated',
      'grant execute on function public.is_admin(uuid) to authenticated',
      'revoke all on function public.reserve_rate_limit(text, integer, integer) from public, anon, authenticated',
      'revoke all on function public.enforce_inquiry_submission_rules() from public, anon, authenticated',
      'begin;',
      'commit;',
    ]) {
      expect(grants).toContain(token);
    }
    expect(grants).not.toContain('grant all on all tables');
    expect(grants).not.toContain('to public');
    expect(grants).not.toContain('alter table public.inquiries drop constraint');
  });

  it('prepares privacy consent, team profile details and publish-aware 3D storage in 0012', () => {
    const readiness = sql('0012_owner_readiness.sql');
    for (const token of [
      'privacy_consent_accepted boolean not null default false',
      'privacy_consent_accepted_at timestamptz',
      'and privacy_consent_accepted',
      "'PRIVACY_CONSENT_REQUIRED'",
      'add column if not exists slug text',
      'add column if not exists short_introduction text',
      'add column if not exists specializations jsonb',
      'add column if not exists technologies jsonb',
      'add column if not exists contributed_projects jsonb',
      'add column if not exists professional_experience jsonb',
      'add column if not exists education jsonb',
      'add column if not exists social_links jsonb',
      'add column if not exists model_path text',
      'add column if not exists original_model_path text',
      'add column if not exists model_settings jsonb',
      "'TEAM_SLUG_REQUIRED'",
      "'team-3d-models'",
      'public.is_published_team_model(bucket_id, name)',
      'participant_mark_noninternal_messages_read',
      'sender_id <> auth.uid()',
      'begin;',
      'commit;',
    ]) {
      expect(readiness).toContain(token);
    }
    expect(readiness).not.toContain('drop column');
    expect(readiness).not.toContain('truncate ');
  });

  it('seeds the exact studio taxonomy and links Tavryne Code to its category', () => {
    const taxonomy = sql('0013_studio_taxonomy_seed.sql');
    for (const token of [
      'Website', 'Web Application', 'Mobile Application', 'Software / Developer Tool',
      'AI / Machine Learning', 'E-commerce', 'UI / UX Design',
      'Automation / Business Tools', 'Branding / Identity', 'Other',
      "'Website Development'", "'Web Application Development'", "'Mobile App Development'",
      "'AI & Machine Learning'", "'UI/UX Design'", "'E-commerce Solutions'",
      "'Automation & Business Tools'", "'Branding & Identity'",
      "where p.slug = 'tavryne-code'",
      "c.slug = 'software-developer-tool'",
      "'published'",
      'grant select on',
      'public.project_categories',
      'public.project_technologies',
      'grant insert on public.inquiries, public.data_requests to anon',
      'begin;',
      'commit;',
    ]) {
      expect(taxonomy).toContain(token);
    }
    expect(taxonomy).not.toContain('drop table');
    expect(taxonomy).not.toContain('drop column');
    expect(taxonomy).not.toContain('truncate ');
  });

  it('only calls RPCs that remain granted to Data API roles after 0011', () => {
    const grants = sql('0011_least_privilege_grants.sql');
    const grantedCalls = new Map<string, string>([
      ['get_public_site_settings', 'grant execute on function public.get_public_site_settings() to anon, authenticated'],
      ['get_data_request_status', 'grant execute on function public.get_data_request_status(text, text) to anon, authenticated'],
      ['inquiry_attachment_token_valid', 'grant execute on function public.inquiry_attachment_token_valid(uuid, uuid) to anon, authenticated'],
      ['register_inquiry_attachment', 'grant execute on function public.register_inquiry_attachment(uuid, uuid, text, text, text, bigint) to anon, authenticated'],
      ['mark_conversation_waiting_on_studio', 'grant execute on function public.mark_conversation_waiting_on_studio(uuid) to authenticated'],
    ]);
    const sourceDir = path.resolve(process.cwd(), 'src');
    const sourceFiles = fs.readdirSync(sourceDir, { recursive: true })
      .filter((name): name is string => typeof name === 'string' && /\.(ts|tsx)$/.test(name) && !name.includes('.test.'));
    for (const name of sourceFiles) {
      const content = fs.readFileSync(path.join(sourceDir, name), 'utf8');
      for (const match of content.matchAll(/\.rpc\(\s*'([a-z_]+)'/g)) {
        const signature = grantedCalls.get(match[1]);
        expect(signature, `unapproved RPC ${match[1]} in ${name}`).toBeTruthy();
        expect(grants).toContain(signature);
      }
    }
  });

  it('keeps one consolidated owner script for the additive schema correction and public grants', () => {
    const scriptPath = path.resolve(process.cwd(), 'supabase/manual/owner-actions.sql');
    expect(fs.existsSync(scriptPath)).toBe(true);
    const script = fs.readFileSync(scriptPath, 'utf8').toLowerCase();
    expect(script).toContain("upper(cmd::text) = 'select'");
    expect(script).toContain('add column if not exists custom_requirement text');
    expect(script).toContain('alter table public.inquiries\n  drop constraint if exists inquiries_custom_requirement_check;');
    expect(script).toContain('char_length(btrim(custom_requirement)) between 3 and 1000');
    expect(script).toContain('grant select on');
    expect(script).toContain('public.service_categories');
    expect(script).not.toContain('drop constraint if exists inquiries_custom_requirement_check on public.inquiries');
    expect(script).not.toContain('grant all on all tables');
    expect(script).not.toContain('drop table');
    expect(script).not.toContain('truncate ');
  });
});
