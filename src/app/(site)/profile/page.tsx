import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Reveal } from '@/components/motion/Reveal';
import { getSettings } from '@/lib/data/public';
import { profileInitials, resolveProfileName } from '@/lib/profile';
import { createMetadata } from '@/lib/seo';
import { getServerSupabase } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, { title: 'Your profile', description: 'Your VEYRA STUDIO account.', path: '/profile', noIndex: true });
}

export default async function ProfilePage() {
  const supabase = await getServerSupabase();
  if (!supabase) redirect('/welcome');

  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/welcome');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, created_at')
    .eq('id', data.user.id)
    .maybeSingle();

  const name = resolveProfileName(profile?.full_name, data.user.user_metadata);
  const initials = profileInitials(name);
  const role = profile?.role ?? 'viewer';
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const joined = formatDate(profile?.created_at, { month: 'long', year: 'numeric' }) || '—';

  return (
    <section className="shell py-section">
      <Reveal>
        <p className="eyebrow mb-8">Account</p>
        <h1 className="font-display text-display-md font-medium text-white">Your profile</h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-chrome-400">
          Your VEYRA STUDIO identity and access level. Workspace tools appear in the profile menu only when your role permits them.
        </p>
      </Reveal>

      <Reveal delay={0.08} className="mt-12 max-w-2xl">
        <div className="surface-card p-8">
          <div className="flex items-center gap-5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-electric-300/90 via-chrome-200 to-violet-300 font-display text-lg font-semibold text-ink-950">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-xl text-white">{name}</p>
              <p className="mt-1 truncate text-sm text-chrome-400">{data.user.email ?? 'No email on account'}</p>
            </div>
          </div>

          <dl className="mt-10 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
            <div className="bg-ink-900 p-5">
              <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-chrome-500">Access level</dt>
              <dd className="mt-3 text-sm text-white">{roleLabel}</dd>
            </div>
            <div className="bg-ink-900 p-5">
              <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-chrome-500">Member since</dt>
              <dd className="mt-3 text-sm text-white">{joined}</dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </section>
  );
}
