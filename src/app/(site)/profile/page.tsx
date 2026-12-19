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
    <div className="site-page" data-page="profile">
      <section className="shell py-section">
      <Reveal>
        <p className="eyebrow mb-8">Account</p>
        <h1 className="font-display text-display-md font-medium text-bone">Your <span className="editorial-emphasis">profile.</span></h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash">
          Your VEYRA STUDIO identity and access level. Workspace tools appear in the profile menu only when your role permits them.
        </p>
      </Reveal>

      <Reveal delay={0.08} className="mt-12 max-w-2xl">
        <div className="border border-[color:var(--line)] p-8">
          <div className="flex items-center gap-5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-ember-400/30 bg-ember-400/10 font-display text-lg font-semibold text-ember-200">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-xl text-bone">{name}</p>
              <p className="mt-1 truncate text-sm text-ash">{data.user.email ?? 'No email on account'}</p>
            </div>
          </div>

          <dl className="mt-10 grid gap-px border border-[color:var(--line)] bg-[color:var(--line)] sm:grid-cols-2">
            <div className="bg-obsidian p-5">
              <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-mercury-500">Access level</dt>
              <dd className="mt-3 text-sm text-bone">{roleLabel}</dd>
            </div>
            <div className="bg-obsidian p-5">
              <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-mercury-500">Member since</dt>
              <dd className="mt-3 text-sm text-bone">{joined}</dd>
            </div>
          </dl>
        </div>
      </Reveal>
      </section>
    </div>
  );
}
