import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { ApertureField, ApertureMark } from '@/components/design/Aperture';
import { ProjectChapter, SectionLabel } from '@/components/design/Editorial';
import { CapabilityExplorer } from '@/components/home/CapabilityExplorer';
import { ProcessSequence } from '@/components/home/ProcessSequence';
import { Reveal } from '@/components/motion/Reveal';
import { InstrumentStage } from '@/components/three/InstrumentStage';
import { TeamCards } from '@/components/team/TeamCards';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading } from '@/components/ui/SectionHeading';
import { getPublishedProjects, getPublishedServices, getSettings, getTeamMembers } from '@/lib/data/public';
import { SITE_URL } from '@/lib/env';
import { createMetadata, jsonLd } from '@/lib/seo';

const DISCIPLINES = ['Strategy', 'Design', 'Engineering', 'Intelligence'] as const;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, { path: '/' });
}

export default async function HomePage() {
  const [settings, projects, services, team] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getPublishedServices(),
    getTeamMembers(),
  ]);

  const featured = projects.filter((project) => project.featured).slice(0, 3);
  const shownProjects = featured.length ? featured : projects.slice(0, 3);
  const teamPreview = team.slice(0, 4);

  const socialProfiles = [
    settings.social_linkedin,
    settings.social_instagram,
    settings.social_github,
    settings.social_x,
  ].filter((value): value is string => Boolean(value));

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: settings.studio_name || 'Veyra',
      alternateName: ['Veyra Studio', 'Veyra'],
      description: settings.description,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      image: `${SITE_URL}/og-veyra.png`,
      ...(settings.email ? { email: settings.email } : {}),
      ...(settings.phone ? { telephone: settings.phone } : {}),
      ...(socialProfiles.length ? { sameAs: socialProfiles } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: settings.studio_name || 'Veyra',
      alternateName: 'Veyra',
      url: SITE_URL,
      description: settings.seo_description || settings.description,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: settings.seo_title || `${settings.studio_name || 'Veyra'} — Creative digital studio`,
      description: settings.seo_description || settings.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en-IN',
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      {/* 01 / The instrument */}
      <section className="relative overflow-clip border-b border-[color:var(--line)]">
        <div className="pointer-events-none absolute inset-0 grid-noise opacity-70" aria-hidden />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(237,232,223,0.18),transparent)]"
          aria-hidden
        />

        <div className="shell relative pt-12 md:pt-16 lg:pb-8">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-10">
            <div className="relative z-10 lg:min-h-[2000px]">
              <Reveal immediate>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <SectionLabel>The instrument / 01</SectionLabel>
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mercury-500">
                    Studio / 2026
                  </span>
                </div>
              </Reveal>

              <Reveal delay={0.08} immediate>
                <h1 className="mt-7 max-w-3xl font-display text-[clamp(2.5rem,4.4vw,4.7rem)] font-medium uppercase leading-[0.96] tracking-[-0.052em] text-bone">
                  We engineer
                  <br />
                  what comes <span className="editorial-emphasis">next.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.18} immediate>
                <p className="mt-6 max-w-xl text-base leading-[1.7] text-ash">
                  VEYRA STUDIO designs and engineers digital products, intelligent systems and immersive experiences
                  for organisations that demand clarity, craft and precision.
                </p>
              </Reveal>

              <Reveal delay={0.26} immediate>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button href="/projects">
                    Explore our work <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button href="/contact" variant="secondary">
                    Start a project <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={0.34} immediate>
                <div className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-[color:var(--line)] pt-6 sm:grid-cols-4">
                  {DISCIPLINES.map((label, index) => (
                    <div key={label}>
                      <span className="font-mono text-[0.56rem] tracking-[0.16em] text-ember-300">0{index + 1}</span>
                      <span className="mt-2 block font-mono text-[0.58rem] uppercase tracking-[0.16em] text-mercury-400">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* The stage stays on screen while these notes pass. */}
              <div className="mt-24 hidden border-t border-[color:var(--line)] pt-8 lg:block">
                <SectionLabel>Instrument study / 01—03</SectionLabel>
                <div className="mt-9 space-y-10">
                  {[
                    {
                      title: 'Layered aperture',
                      copy: 'Offset plates and counter-rotating shutters expose a different depth from every angle.',
                    },
                    {
                      title: 'Autonomous field',
                      copy: 'The sculpture drifts on its own. Rest the cursor over it and the viewing angle follows — gently, and only inside its frame.',
                    },
                    {
                      title: 'Persistent view',
                      copy: 'The stage stays with you as these notes pass. Scrolling remains entirely your own.',
                    },
                  ].map((note, index) => (
                    <div key={note.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4">
                      <span className="font-mono text-[0.62rem] tracking-[0.16em] text-ember-300">0{index + 1}</span>
                      <div>
                        <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-bone">{note.title}</h2>
                        <p className="mt-2 max-w-md text-sm leading-relaxed text-ash">{note.copy}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop: right of the headline, vertically aligned with it. */}
            <div className="relative mx-auto w-full lg:mx-0 lg:mt-5 lg:h-full lg:max-w-none lg:self-stretch">
              <div className="lg:sticky lg:top-[96px]">
                <div className="relative aspect-[4/5] w-full sm:aspect-[16/11] lg:aspect-auto lg:h-[min(76vh,720px)]">
                  <InstrumentStage className="h-full w-full" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-[linear-gradient(180deg,transparent,rgba(5,6,7,0.66))]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-5 border-t border-[color:var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <a
              href="#philosophy"
              className="link-editorial inline-flex w-fit items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-ash transition-colors duration-180 hover:text-bone"
            >
              Scroll to explore <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </a>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-mercury-500">
              <span>Independent digital studio</span>
              <span className="hidden h-1 w-1 rounded-full bg-ember-400 sm:block" aria-hidden />
              <span>Strategy / Design / Engineering / Intelligence</span>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / The philosophy */}
      <section id="philosophy" className="relative overflow-hidden py-section">
        <ApertureField
          muted
          className="pointer-events-none absolute -left-[30%] top-[-24%] hidden h-[760px] w-[760px] opacity-30 lg:block"
        />
        <div className="shell relative">
          <div className="grid gap-12 lg:grid-cols-[0.62fr_1.38fr] lg:gap-24">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Reveal>
                <SectionLabel>02 / The philosophy</SectionLabel>
              </Reveal>
              <Reveal delay={0.06}>
                <p className="mt-10 max-w-[18rem] text-sm leading-[1.75] text-ash">
                  VEYRA is a studio for ideas that need to become real. We bring imagination, intelligent systems and
                  engineering into the same room.
                </p>
                <div className="mt-8 h-px w-16 bg-ember-400/70" aria-hidden />
                <p className="mt-8 max-w-[17rem] font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.16em] text-mercury-500">
                  Built with the patience of an instrument maker.
                </p>
              </Reveal>
            </div>

            <div>
              <Reveal>
                <h2 className="max-w-5xl font-display text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[1.06] tracking-[-0.045em] text-bone">
                  Technology with <span className="editorial-emphasis">intention.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-10 grid gap-8 text-[0.98rem] leading-[1.75] text-ash md:grid-cols-2 md:gap-10">
                  <p>
                    We design and engineer digital products, websites and intelligent systems for organisations that
                    need clarity, craft and reliable engineering. Strategy, interface and code stay connected from the
                    first sketch to production.
                  </p>
                  <p>
                    Every engagement begins with the real problem: the audience, the constraints and the decision the
                    work needs to support. From there, we make a small number of deliberate choices and execute them
                    well.
                  </p>
                </div>
                <Link
                  href="/about"
                  className="link-editorial mt-9 inline-flex items-center gap-2 text-sm font-medium text-bone transition-colors duration-180 hover:text-ember-200"
                >
                  Inside the studio <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / What we engineer */}
      <section className="border-y border-[color:var(--line)] bg-obsidian py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="03 / What we engineer"
              title={
                <>
                  Precision across the
                  <br />
                  <span className="editorial-emphasis">whole digital stack.</span>
                </>
              }
              description="A connected capability index. Explore a discipline to see its place in the instrument."
              action={
                <Button href="/services" variant="ghost">
                  All services <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>
          <Reveal className="mt-14">
            <CapabilityExplorer services={services} />
          </Reveal>
          {services.length === 0 && (
            <Reveal className="mt-10">
              <EmptyState
                title="Capabilities are being prepared"
                description="Service detail will appear here when the studio publishes it. You can still discuss the work directly."
                action={<Button href="/contact" variant="secondary">Start a conversation</Button>}
              />
            </Reveal>
          )}
        </div>
      </section>

      {/* 04 / Selected work */}
      <section className="py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="04 / Selected work"
              title={
                <>
                  Work that solves
                  <br />a <span className="editorial-emphasis">real problem.</span>
                </>
              }
              description="A focused selection of published projects. Every case study explains the brief, the decisions and the outcome."
              action={
                <Button href="/projects" variant="secondary">
                  View all projects <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          {shownProjects.length > 0 ? (
            <div className="mt-14">
              {shownProjects.map((project, index) => (
                <ProjectChapter key={project.id} project={project} index={index} reverse={index % 2 === 1} />
              ))}
            </div>
          ) : (
            <Reveal className="mt-14">
              <EmptyState
                title="Selected work is being prepared"
                description="Case studies will appear here once the studio publishes them. In the meantime, we can discuss what your project needs directly."
                action={<Button href="/contact" variant="secondary">Discuss a project</Button>}
              />
            </Reveal>
          )}
        </div>
      </section>

      {/* 05 / How we work */}
      <section className="relative overflow-hidden border-y border-[color:var(--line)] bg-obsidian py-section">
        <ApertureField
          muted
          className="pointer-events-none absolute -right-[26%] top-[-20%] hidden h-[780px] w-[780px] opacity-30 lg:block"
        />
        <div className="shell relative">
          <Reveal>
            <SectionHeading
              eyebrow="05 / How we work"
              title={
                <>
                  A process <span className="editorial-emphasis">you can see.</span>
                </>
              }
              description="Five connected stages carry an idea from first question to a system that is ready to evolve."
              action={
                <Button href="/process" variant="secondary">
                  See the full process <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>
          <Reveal className="mt-16">
            <ProcessSequence />
          </Reveal>
        </div>
      </section>

      {/* 06 / The people */}
      <section className="py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="06 / The people"
              title={
                <>
                  The people <span className="editorial-emphasis">behind the work.</span>
                </>
              }
              description="Profiles appear only with the consent of the person shown. Published portraits and interactive 3D profiles live on the team page."
              action={
                <Button href="/team" variant="ghost">
                  Meet the studio <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          {teamPreview.length > 0 ? (
            <Reveal className="mt-12">
              <TeamCards members={teamPreview} />
            </Reveal>
          ) : (
            <Reveal className="mt-12">
              <EmptyState
                title="The team index is being prepared"
                description="Real profiles will appear here once the people involved approve and publish them. The studio can be contacted directly in the meantime."
                action={<Button href="/contact" variant="secondary">Contact the studio</Button>}
              />
            </Reveal>
          )}
        </div>
      </section>

      {/* 07 / Start something */}
      <section className="relative overflow-hidden border-t border-[color:var(--line)] py-section">
        <ApertureField
          muted
          className="pointer-events-none absolute left-1/2 top-1/2 h-[860px] w-[860px] -translate-x-1/2 -translate-y-1/2 opacity-40"
        />
        <div className="shell relative">
          <div className="mx-auto max-w-4xl text-center">
            <Reveal>
              <div className="mx-auto flex w-fit items-center gap-4">
                <ApertureMark className="h-8 w-8 opacity-70" />
                <SectionLabel>07 / Start something</SectionLabel>
              </div>
              <h2 className="mx-auto mt-8 max-w-4xl font-display text-display-lg font-medium text-bone">
                Have something <span className="editorial-emphasis">meaningful</span> in mind?
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ash">
                Let&apos;s turn a clear ambition into something exceptional.
              </p>
              <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                <Button href="/contact">
                  Start a project <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Button>
                <Button href="/services" variant="secondary">
                  Explore services
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-16">
            <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-x-8 gap-y-3 border-t border-[color:var(--line)] pt-6 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-mercury-500">
              <span>Website</span>
              <span className="h-1 w-1 rounded-full bg-ember-400/70" aria-hidden />
              <span>Application</span>
              <span className="h-1 w-1 rounded-full bg-ember-400/70" aria-hidden />
              <span>Intelligent system</span>
              <span className="h-1 w-1 rounded-full bg-ember-400/70" aria-hidden />
              <span>Digital product</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
