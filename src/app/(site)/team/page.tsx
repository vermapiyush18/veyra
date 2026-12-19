import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { TeamMotion } from '@/components/site/SiteMotion';
import { TeamCards } from '@/components/team/TeamCards';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageIntro, SectionHeading } from '@/components/ui/SectionHeading';
import { getSettings, getTeamMembers } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Veyra Studio Team',
    description: 'Meet the Veyra Studio team by Jashan and Piyush. Profiles appear only with the consent of the person shown.',
    path: '/team',
  });
}

export default async function TeamPage() {
  const [settings, team] = await Promise.all([getSettings(), getTeamMembers()]);

  return (
    <div className="site-page" data-page="team">
      <TeamMotion />
      <PageIntro
        eyebrow="01 / The people"
        title={<>The people <span className="editorial-emphasis">behind the work.</span></>}
        description={settings.description}
      >
        {team.length > 0 && (
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-2xl text-sm leading-relaxed text-ash">
              Profiles appear only with the consent of the person shown. Select a portrait to see their approved detail,
              published work and interactive 3D profile where available.
            </p>
          </Reveal>
        )}
        {team.length > 0 && (
          <Reveal delay={0.18}>
            <p className="mono-label mt-8 text-xs uppercase tracking-[0.22em] text-ember-300">Published profiles only</p>
          </Reveal>
        )}
      </PageIntro>

      <section className="border-b border-[color:var(--line)] bg-obsidian/30 py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="02 / Profiles"
              title={<>Meet <span className="editorial-emphasis">the team.</span></>}
              description="Browse the published portraits, then open a profile for the full detail. Interactive 3D profiles load only when a person has approved and published one."
              action={<Button href="/contact" variant="ghost">Work with the studio <ArrowRight className="h-4 w-4" aria-hidden /></Button>}
            />
          </Reveal>

          {team.length > 0 ? (
            <div className="mt-14">
              <div data-team-rail>
                <TeamCards members={team} />
              </div>
            </div>
          ) : (
            <Reveal className="mt-14">
              <EmptyState
                title="No team profiles published yet"
                description="Real profiles will appear here once the people involved approve and publish them. The studio can be contacted directly in the meantime."
                action={<Button href="/contact" variant="secondary">Contact the studio</Button>}
              />
            </Reveal>
          )}
        </div>
      </section>

      {team.length > 0 && (
        <section className="py-section">
          <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <Reveal>
              <p className="eyebrow mb-7">03 / Consent</p>
              <h2 className="font-display text-2xl font-medium leading-snug text-bone md:text-3xl">
                Profiles are published with permission.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="prose-veya">
                <p>
                  No profile is added without the consent of the person it describes. Only approved details are shown,
                  and an interactive model is loaded only when a separate 3D file has been published for that profile.
                </p>
                <p>
                  If you would like to work with the studio, send an inquiry describing what you need and the people
                  involved in the project.
                </p>
              </div>
              <div className="mt-8">
                <Button href="/contact" variant="secondary">Start an inquiry <ArrowRight className="h-4 w-4" aria-hidden /></Button>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
