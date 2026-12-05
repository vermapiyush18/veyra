import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const PER_PAGE = 200;
const MAX_PAGES = 100;

function requireEnv(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function errorMessage(error) {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Unknown error';
}

async function findUserByEmail(supabase, email) {
  const normalizedEmail = email.toLowerCase();

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: PER_PAGE });

    if (error) throw error;

    const match = data.users.find((user) => user.email?.toLowerCase() === normalizedEmail);
    if (match) return match;
    if (data.users.length < PER_PAGE) return null;
  }

  throw new Error('User search exceeded the pagination limit');
}

async function main() {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  if (!supabaseUrl) throw new Error('Missing Supabase URL: set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL');

  const serviceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const email = requireEnv('CLIENT_EMAIL').toLowerCase();
  const fullName = process.env.CLIENT_FULL_NAME?.trim() || null;
  const suppliedPassword = process.env.CLIENT_PASSWORD?.trim();

  if (suppliedPassword && suppliedPassword.length < 12) {
    throw new Error('CLIENT_PASSWORD must be at least 12 characters.');
  }

  const password = suppliedPassword || randomBytes(24).toString('base64url');
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const attributes = {
    email,
    password,
    email_confirm: true,
  };

  if (fullName) {
    attributes.user_metadata = { full_name: fullName };
  }

  const { data, error } = await supabase.auth.admin.createUser(attributes);
  let user = data?.user ?? null;
  let created = Boolean(user);

  if (error || !user) {
    const alreadyExists = error?.code === 'email_exists' || /already registered|already exists|email_exists/i.test(error?.message ?? '');
    if (!alreadyExists) throw error ?? new Error('Auth admin did not return a user');

    const existingUser = await findUserByEmail(supabase, email);
    if (!existingUser) throw error ?? new Error('Auth user already exists but could not be loaded');

    user = existingUser;
    created = false;
  }

  if (fullName) {
    const { error: metadataError } = await supabase.auth.admin.updateUserById(user.id, {
      user_metadata: { ...user.user_metadata, full_name: fullName },
    });
    if (metadataError) throw metadataError;
  }

  const profile = {
    id: user.id,
    email,
    role: 'client',
  };

  if (fullName) {
    profile.full_name = fullName;
  }

  const { error: profileError } = await supabase.from('profiles').upsert(profile, { onConflict: 'id' });
  if (profileError) throw profileError;

  console.log(`Client ready: ${email}`);
  console.log(created ? 'Created and confirmed the auth user.' : 'Auth user already existed; password was left unchanged.');
  console.log('Updated public.profiles with role=client.');
  console.log('Next steps:');
  console.log('1. Apply all migrations 0001-0012 in order, or the reviewed owner script plus 0011 and 0012, if you have not already.');
  console.log('2. Configure Supabase Auth redirect URLs for /auth/callback.');
  console.log('3. Ask the client to sign in at /client/login with a secure magic link.');
  console.log('4. Create the client conversation in /admin/conversations and verify access in the client workspace.');
}

main().catch((error) => {
  console.error(`Client bootstrap failed: ${errorMessage(error)}`);
  process.exit(1);
});
