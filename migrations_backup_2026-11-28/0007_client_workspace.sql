begin;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('viewer', 'client', 'editor', 'admin'));

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.inquiries add column if not exists priority text not null default 'normal';
alter table public.inquiries add column if not exists service_category_id uuid references public.service_categories(id) on delete set null;
alter table public.inquiries add column if not exists upload_token uuid not null default gen_random_uuid();
create unique index if not exists inquiries_upload_token_idx on public.inquiries (upload_token);
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'inquiries_priority_check' and conrelid = 'public.inquiries'::regclass
  ) then
    alter table public.inquiries add constraint inquiries_priority_check check (priority in ('low', 'normal', 'high', 'urgent'));
  end if;
end $$;

create index if not exists inquiries_priority_created_at_idx on public.inquiries (priority, created_at desc);

create table if not exists public.client_conversations (
  id uuid primary key default gen_random_uuid(),
  client_user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  status text not null default 'open' check (status in ('open', 'waiting_on_client', 'waiting_on_studio', 'closed')),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists client_conversations_client_user_idx on public.client_conversations (client_user_id, created_at desc);

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.client_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  participant_role text not null check (participant_role in ('client', 'studio')),
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.client_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 8000),
  is_internal boolean not null default false,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists conversation_messages_conversation_idx on public.conversation_messages (conversation_id, created_at);

create table if not exists public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.conversation_messages(id) on delete cascade,
  conversation_id uuid not null references public.client_conversations(id) on delete cascade,
  bucket text not null default 'client-files' check (bucket = 'client-files'),
  path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists message_attachments_message_idx on public.message_attachments (message_id);

create table if not exists public.inquiry_attachments (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  bucket text not null default 'client-files' check (bucket = 'client-files'),
  path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists inquiry_attachments_inquiry_idx on public.inquiry_attachments (inquiry_id);
create unique index if not exists inquiry_attachments_inquiry_path_idx on public.inquiry_attachments (inquiry_id, path);

create table if not exists public.data_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  request_type text not null check (request_type in ('access', 'correction', 'deletion', 'portability', 'objection')),
  details text not null check (char_length(details) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'in_review', 'completed', 'rejected')),
  reference_code text,
  lookup_token_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists data_requests_reference_code_idx on public.data_requests (reference_code) where reference_code is not null;
create unique index if not exists data_requests_lookup_token_hash_idx on public.data_requests (lookup_token_hash) where lookup_token_hash is not null;

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource text not null,
  resource_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_created_at_idx on public.activity_logs (created_at desc);

create or replace function public.is_client(user_id uuid default auth.uid())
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
      and role = 'client'
  );
$$;

revoke all on function public.is_client(uuid) from public;
grant execute on function public.is_client(uuid) to authenticated;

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
      and (
        public.is_admin(auth.uid())
        or c.client_user_id = auth.uid()
      )
  );
$$;

revoke all on function public.can_access_conversation(uuid) from public;
grant execute on function public.can_access_conversation(uuid) to authenticated;

create or replace function public.seed_conversation_participants()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.conversation_participants (conversation_id, user_id, participant_role)
  values (new.id, new.client_user_id, 'client')
  on conflict (conversation_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists client_conversations_seed_participants on public.client_conversations;
create trigger client_conversations_seed_participants
  after insert on public.client_conversations
  for each row execute function public.seed_conversation_participants();

create or replace function public.enforce_conversation_message()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.sender_id <> auth.uid() then
    raise exception 'MESSAGE_SENDER_MISMATCH' using errcode = 'P0001';
  end if;
  if new.is_internal and not public.is_admin(auth.uid()) then
    raise exception 'INTERNAL_MESSAGE_ADMIN_ONLY' using errcode = 'P0001';
  end if;
  if not public.can_access_conversation(new.conversation_id) then
    raise exception 'CONVERSATION_ACCESS_DENIED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists conversation_messages_access_check on public.conversation_messages;
create trigger conversation_messages_access_check
  before insert or update of sender_id, is_internal, conversation_id on public.conversation_messages
  for each row execute function public.enforce_conversation_message();

create or replace function public.touch_row_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists service_categories_set_updated_at on public.service_categories;
create trigger service_categories_set_updated_at
  before update on public.service_categories
  for each row execute function public.touch_row_updated_at();

drop trigger if exists client_conversations_set_updated_at on public.client_conversations;
create trigger client_conversations_set_updated_at
  before update on public.client_conversations
  for each row execute function public.touch_row_updated_at();

drop trigger if exists data_requests_set_updated_at on public.data_requests;
create trigger data_requests_set_updated_at
  before update on public.data_requests
  for each row execute function public.touch_row_updated_at();

drop function if exists public.inquiry_exists(uuid);

create or replace function public.inquiry_attachment_token_valid(target_inquiry_id uuid, target_token uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.inquiries
    where id = target_inquiry_id
      and upload_token = target_token
      and created_at >= now() - interval '2 hours'
  );
$$;

revoke all on function public.inquiry_attachment_token_valid(uuid, uuid) from public;
grant execute on function public.inquiry_attachment_token_valid(uuid, uuid) to anon, authenticated;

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

drop function if exists public.register_inquiry_attachment(uuid, text, text, text, bigint);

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

alter table public.service_categories enable row level security;
alter table public.client_conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.message_attachments enable row level security;
alter table public.inquiry_attachments enable row level security;
alter table public.data_requests enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists public_read_service_categories on public.service_categories;
create policy public_read_service_categories on public.service_categories
  for select to anon, authenticated
  using (is_active);

drop policy if exists admin_all_service_categories on public.service_categories;
create policy admin_all_service_categories on public.service_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists client_select_own_conversations on public.client_conversations;
create policy client_select_own_conversations on public.client_conversations
  for select to authenticated
  using (client_user_id = auth.uid());

drop policy if exists client_insert_own_conversations on public.client_conversations;
create policy client_insert_own_conversations on public.client_conversations
  for insert to authenticated
  with check (client_user_id = auth.uid() and public.is_client());

drop policy if exists admin_all_client_conversations on public.client_conversations;
create policy admin_all_client_conversations on public.client_conversations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists participant_select_conversation_participants on public.conversation_participants;
create policy participant_select_conversation_participants on public.conversation_participants
  for select to authenticated
  using (public.can_access_conversation(conversation_id));

drop policy if exists admin_all_conversation_participants on public.conversation_participants;
create policy admin_all_conversation_participants on public.conversation_participants
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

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

drop policy if exists admin_update_conversation_messages on public.conversation_messages;
create policy admin_update_conversation_messages on public.conversation_messages
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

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

drop policy if exists admin_all_message_attachments on public.message_attachments;
create policy admin_all_message_attachments on public.message_attachments
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_inquiry_attachments on public.inquiry_attachments;
create policy admin_all_inquiry_attachments on public.inquiry_attachments
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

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

drop policy if exists admin_all_data_requests on public.data_requests;
create policy admin_all_data_requests on public.data_requests
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_activity_logs on public.activity_logs;
create policy admin_all_activity_logs on public.activity_logs
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'client-files',
  'client-files',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'text/csv']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- SELECT/INSERT policies for client-files are owned by 0009 so reruns cannot
-- reintroduce path-only access to confidential attachments.

drop policy if exists client_files_admin_delete on storage.objects;
create policy client_files_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'client-files' and public.is_admin());

commit;
