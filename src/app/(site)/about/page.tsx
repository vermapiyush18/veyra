import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { AboutMotion } from '@/components/site/SiteMotion';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageIntro, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { getSettings, getTeamMembers } from '@/lib/data/public';
import { ABOUT_VALUES, CAPABILITIES } from '@/lib/defaults';
import { SITE_URL } from '@/lib/env';
import { createMetadata, jsonLd } from '@/lib/seo';
import { cn } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'About Veyra Studio',
    description: `Learn about Veyra Studio (Veyra), a creative technology studio by Jashan and Piyush. ${settings.description}`,
    path: '/about',
  });
}

export default async function AboutPage() {
  const [settings, team] = await Promise.all([getSettings(), getTeamMembers()]);

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${settings.studio_name || 'Veyra Studio'}`,
    url: `${SITE_URL}/about`,
    description: settings.seo_description || settings.description,
    isPartOf: { '@type': 'WebSite', name: settings.studio_name || 'Veyra Studio', url: SITE_URL },
    about: {
      '@type': 'Organization',
      name: settings.studio_name || 'Veyra Studio',
      alternateName: ['Veyra', 'Veyra Studio by Jashan and Piyush'],
      url: SITE_URL,
      founder: [
        { '@type': 'Person', name: 'Jashan' },
        { '@type': 'Person', name: 'Piyush' },
      ],
    },
  };

  return (
    <div className="site-page" data-page="about">
      <AboutMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(aboutSchema) }} />

      <PageIntro
        eyebrow="01 / The studio"
        title={<>A studio shaped by <span className="editorial-emphasis">clarity</span> and craft.</>}
        description={settings.description}
      >
        <Reveal delay={0.1}>
          <p className="mono-label mt-9 text-xs uppercase tracking-[0.22em] text-ember-300">{settings.tagline}</p>
        </Reveal>
      </PageIntro>

      <section data-about-chapter="work" className="border-b border-[color:var(--line)] py-section">
        <div className="shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow mb-8">The work</p>
            <h2 className="font-display text-display-md font-medium leading-tight text-bone">
              Strategy, design and engineering, kept in{' '}
          <span className="editorial-emphasis">one conversation.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="prose-veya">
              <p>{settings.description}</p>
              <p>
                Every engagement starts with the real problem: the audience, the constraints and the decision the work
                needs to support. From there, we make a small number of deliberate choices and carry them through to
                production.
              </p>
              <p>
                We keep the team involved in the details, document the decisions that matter and hand over work that
                the people using it can understand and maintain.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section data-about-chapter="vision" className="border-b border-[color:var(--line)] bg-obsidian/40 py-section">
        <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <p className="eyebrow mb-7">02 / Vision</p>
            <h2 className="font-display text-2xl font-medium leading-snug text-bone md:text-3xl">
              Digital products that stay understandable as they grow.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ash">
              We want the work we put into the world to feel considered: clear to use, fast to load and straightforward
              to change. That means treating structure, accessibility and performance as part of the idea rather than
              cleanup after it.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow mb-7">03 / Mission</p>
            <h2 className="font-display text-2xl font-medium leading-snug text-bone md:text-3xl">
              Turning an unclear brief into something that works.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ash">
              Our job is to reduce uncertainty. We ask the questions that expose hidden assumptions, define a practical
              path and build the product so the next step is obvious to everyone involved.
            </p>
          </Reveal>
        </div>
      </section>

      <section data-about-chapter="principles" className="py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="04 / Principles"
              title={<>The values behind <span className="editorial-emphasis">the work.</span></>}
              description="Four commitments that shape how decisions get made, from the first conversation to the final handover."
            />
          </Reveal>
          <StaggerGroup className="mt-14 grid gap-px bg-[color:var(--line)] sm:grid-cols-2">
            {ABOUT_VALUES.map((value, index) => (
              <StaggerItem key={value.title} className="h-full">
                <article className="flex h-full flex-col bg-obsidian p-8">
                  <span className="mono-label text-xs text-ember-400">0{index + 1}</span>
                  <h3 className="mt-6 font-display text-xl text-bone">{value.title}</h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-ash">{value.description}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section data-about-chapter="approach" className="border-y border-[color:var(--line)] bg-obsidian py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="05 / Approach"
              title={<>Two disciplines, <span className="editorial-emphasis">one process.</span></>}
              description="Creative direction and engineering decisions are made together, so what is designed can be built, measured and maintained."
            />
          </Reveal>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <Reveal>
              <article className="h-full border-t border-[color:var(--line)] pt-8">
                <span className="mono-label text-xs text-ember-400">Creative approach</span>
                <h3 className="mt-6 font-display text-2xl text-bone">Design that explains itself.</h3>
                <p className="mt-4 text-sm leading-relaxed text-ash">
                  We map journeys and information before choosing a visual direction. Motion, typography and colour are
                  used to make meaning clearer, and every interface is tested against the tasks people actually need to
                  complete.
                </p>
                <ul className="mt-8 space-y-3 text-sm text-mercury-300">
                  <li className="flex items-start gap-3"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />Research and information architecture</li>
                  <li className="flex items-start gap-3"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />Design systems and prototypes</li>
                  <li className="flex items-start gap-3"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />Accessible interaction and motion</li>
                </ul>
              </article>
            </Reveal>
            <Reveal delay={0.1}>
              <article className="h-full border-t border-[color:var(--line)] pt-8">
                <span className="mono-label text-xs text-ember-400">Technical approach</span>
                <h3 className="mt-6 font-display text-2xl text-bone">Engineering with a long view.</h3>
                <p className="mt-4 text-sm leading-relaxed text-ash">
                  We choose mature, well-supported tools and keep the stack as small as the problem allows. Data models,
                  access control and deployment are designed with the same care as the interface, so the product stays
                  secure and easy to hand over.
                </p>
                <ul className="mt-8 space-y-3 text-sm text-mercury-300">
                  <li className="flex items-start gap-3"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />Clear structure and useful documentation</li>
                  <li className="flex items-start gap-3"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />Testing across real devices and browsers</li>
                  <li className="flex items-start gap-3"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />Repeatable builds and production checks</li>
                </ul>
              </article>
            </Reveal>
          </div>

          <Reveal className="mt-16">
            <div className="hairline mb-8" />
            <p className="eyebrow mb-6">Capabilities</p>
            <div className="flex flex-wrap gap-3">
              {CAPABILITIES.map((name) => (
                <Tag key={name} className="px-4 py-2 text-sm">{name}</Tag>
              ))}
            </div>
            <p className="mt-7 max-w-xl text-sm leading-relaxed text-ash">
              Have a platform already in place? We can work within it, document the integration and leave the system
              better than we found it.
            </p>
          </Reveal>
        </div>
      </section>

      <section data-about-chapter="people" className="py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="06 / The people"
              title={<>The people <span className="editorial-emphasis">behind the work.</span></>}
              description="Profiles are published only with each person's consent and with details they have approved."
              action={<Button href="/team" variant="ghost">Meet the team <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>}
            />
          </Reveal>

          {team.length ? (
            <StaggerGroup className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((member) => (
                <StaggerItem key={member.id} className="h-full">
                  <article className={cn('h-full border-t border-[color:var(--line)] pt-6', !member.bio && 'min-h-[180px]')}>
                    <h3 className="font-display text-xl text-bone">{member.full_name}</h3>
                    <p className="mt-2 text-sm text-ember-300">{member.role}</p>
                    {member.bio && <p className="mt-5 text-sm leading-relaxed text-ash">{member.bio}</p>}
                    {member.skills.length > 0 && (
                      <ul className="mt-7 flex flex-wrap gap-2" aria-label={`Skills for ${member.full_name}`}>
                        {member.skills.slice(0, 6).map((skill) => (
                          <li key={skill}><Tag>{skill}</Tag></li>
                        ))}
                      </ul>
                    )}
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          ) : (
            <Reveal className="mt-14">
              <EmptyState
                title="Team profiles are pending"
                description="Real profiles will appear here once they are published with the person's consent. In the meantime, you can contact the studio directly."
                action={<Button href="/contact" variant="secondary">Talk to the studio</Button>}
              />
            </Reveal>
          )}
        </div>
      </section>

      <section data-about-chapter="next" className="relative overflow-hidden border-t border-[color:var(--line)] py-section">
        <ApertureField muted className="pointer-events-none absolute left-1/2 top-1/2 h-[820px] w-[820px] -translate-x-1/2 -translate-y-1/2 opacity-45" />
        <div className="shell relative text-center">
          <Reveal>
            <p className="eyebrow mx-auto justify-center">07 / Next step</p>
            <h2 className="mx-auto mt-8 max-w-3xl font-display text-display-md font-medium text-bone">
              Tell us what you are building.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ash">
              Share the brief, the constraints and what needs to change. We will reply with an honest view of the scope
              and the best way forward.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button href="/contact">Start a conversation <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
              <Button href="/services" variant="secondary">Explore services <ArrowRight className="h-4 w-4" aria-hidden /></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
