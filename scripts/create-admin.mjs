/*
 * First-admin bootstrap for VEYRA STUDIO.
 *
 * Usage:
 *   SUPABASE_URL=https://<project>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
 *   ADMIN_EMAIL=admin@example.com \
 *   ADMIN_PASSWORD=<strong-password> \
 *   [ADMIN_FULL_NAME="Full Name"] \
 *   node scripts/create-admin.mjs
 *
 * Apply supabase/migrations/0001_initial.sql through 0012_owner_readiness.sql
 * in order first, or the reviewed owner script plus 0011 and 0012. Keep the service-role key server-side only. Re-running with the
 * same email updates the profile only; an existing user's password is not changed.
 */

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

    if (error) {
      throw error;
    }

    const match = data.users.find(
      (user) => user.email?.toLowerCase() === normalizedEmail
    );

    if (match) {
      return match;
    }

    if (data.users.length < PER_PAGE) {
      return null;
    }
  }

  throw new Error('User search exceeded the pagination limit');
}

async function main() {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  if (!supabaseUrl) throw new Error('Missing Supabase URL: set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL');
  const serviceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const email = requireEnv('ADMIN_EMAIL').toLowerCase();
  const password = requireEnv('ADMIN_PASSWORD');
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  const fullName = process.env.ADMIN_FULL_NAME?.trim() || null;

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

  const profile = {
    id: user.id,
    email,
    role: 'admin',
  };

  if (fullName) {
    profile.full_name = fullName;
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'id' });

  if (profileError) {
    throw profileError;
  }

  console.log(`Admin ready: ${email}`);
  console.log(created ? 'Created and confirmed the auth user.' : 'Auth user already existed; password was left unchanged.');
  console.log('Updated public.profiles with role=admin.');
  console.log('Next steps:');
  console.log('1. Apply all migrations 0001-0012 in order, or the reviewed owner script plus 0011 and 0012, if you have not already.');
  console.log('2. Configure Supabase Auth redirect URLs for /auth/callback and /admin/reset-password.');
  console.log('3. Sign in through the app admin login page using ADMIN_EMAIL and ADMIN_PASSWORD.');
  console.log('4. Verify the row in public.profiles has role=admin, then configure site settings in the admin UI.');
}

main().catch((error) => {
  console.error(`Admin bootstrap failed: ${errorMessage(error)}`);
  process.exit(1);
});
