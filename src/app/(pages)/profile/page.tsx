import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, KeyRound, UserRound } from 'lucide-react';
import { PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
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
  const workspaceHref = role === 'admin' || role === 'editor' ? '/admin' : role === 'client' ? '/client' : null;

  return (
    <>
      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Profile', path: '/profile' },
        ]}
        title="Your profile."
        lede="Your VEYRA STUDIO identity and access level. Workspace tools appear in the profile menu only when your role permits them."
        visual={<ChamberScene variant="panel" shapes={['diamond','knot','orb']} className="min-h-[220px] md:min-h-[300px]" />}
      />

      <section className="py-16 md:py-24">
        <div className="h-shell">
          <div className="h-card h-grain max-w-3xl p-7 md:p-9">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-hearth-clay/40 bg-hearth-clay/10 font-hearth-display text-xl text-hearth-clay-2"
                aria-hidden
              >
                {initials}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-hearth-muted">
                  <UserRound className="h-4 w-4 text-hearth-clay" aria-hidden />
                  <span className="h-label">Account holder</span>
                </p>
                <p className="mt-1.5 truncate font-hearth-display text-2xl text-hearth-ink">{name}</p>
                <p className="mt-1 truncate text-sm text-hearth-muted">{data.user.email ?? 'No email on account'}</p>
              </div>
            </div>

            <dl className="mt-9 grid gap-4 sm:grid-cols-2">
              <div className="rounded-hearth-sm border border-hearth-line bg-hearth-deep p-5">
                <dt className="h-label flex items-center gap-2">
                  <KeyRound className="h-3.5 w-3.5 text-hearth-clay" aria-hidden />
                  Access level
                </dt>
                <dd className="mt-2.5 text-sm text-hearth-ink">{roleLabel}</dd>
              </div>
              <div className="rounded-hearth-sm border border-hearth-line bg-hearth-deep p-5">
                <dt className="h-label">Member since</dt>
                <dd className="mt-2.5 text-sm text-hearth-ink">{joined}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-hearth-line pt-6">
              {workspaceHref && (
                <Link href={workspaceHref} className="h-btn h-btn-primary h-btn-sm">
                  Open workspace
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
              <Link href="/" className="h-btn h-btn-secondary h-btn-sm">
                Back to the website
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
