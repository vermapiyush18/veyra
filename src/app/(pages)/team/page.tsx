import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CtaBand, EmptyState, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { TeamCards } from '@/components/hearth/TeamCards';
import { getSettings, getTeamMembers } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Team',
    description: 'Published team profiles at VEYRA STUDIO. Profiles appear only with the consent of the person shown.',
    path: '/team',
  });
}

export default async function TeamPage() {
  const [settings, team] = await Promise.all([getSettings(), getTeamMembers()]);

  return (
    <>
      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Team', path: '/team' },
        ]}
        title="The people behind the work."
        lede={settings.description}
        visual={<ChamberScene variant="hero" shapes={['diamond','orb','icosa','ring']} className="min-h-[280px] md:min-h-[400px]" />}
      >
        {team.length > 0 && (
          <p className="h-small mt-5 max-w-2xl">
            Profiles appear only with the consent of the person shown. Select a portrait to see their approved detail,
            published work and interactive 3D profile where available.
          </p>
        )}
      </PageHeader>

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="h-display-md">Meet the team.</h2>
              <p className="h-body mt-4">
                Browse the published portraits, then open a profile for the full detail. Interactive 3D profiles load
                only when a person has approved and published one.
              </p>
            </div>
            <Link href="/contact" className="h-btn h-btn-ghost h-btn-sm shrink-0">
              Work with the studio
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {team.length > 0 ? (
            <div className="mt-10">
              <TeamCards members={team} />
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                title="No team profiles published yet"
                description="Real profiles will appear here once the people involved approve and publish them. The studio can be contacted directly in the meantime."
                action={
                  <Link href="/contact" className="h-btn h-btn-secondary">
                    Contact the studio
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </section>

      {team.length > 0 && (
        <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-24">
          <div className="h-shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <h2 className="h-display-sm">Profiles are published with permission.</h2>
            <div>
              <div className="h-prose">
                <p>
                  No profile is added without the consent of the person it describes. Only approved details are shown,
                  and an interactive model is loaded only when a separate 3D file has been published for that profile.
                </p>
                <p>
                  If you would like to work with the studio, send an inquiry describing what you need and the people
                  involved in the project.
                </p>
              </div>
              <div className="mt-7">
                <Link href="/contact" className="h-btn h-btn-secondary">
                  Start an inquiry
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <CtaBand
        settings={settings}
        title="Work with the studio."
        primary={{ href: '/contact', label: 'Start an inquiry' }}
        secondary={{ href: '/about', label: 'About the studio' }}
      />
    </>
  );
}
