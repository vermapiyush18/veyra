import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { ApertureField, ApertureMark } from '@/components/design/Aperture';
import { EditorialHeading, ProjectChapter, SectionLabel, ServiceIndexRow } from '@/components/design/Editorial';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { InstrumentStage } from '@/components/three/InstrumentStage';
import { TeamCards } from '@/components/team/TeamCards';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import {
  getPublishedPosts,
  getPublishedProjects,
  getPublishedServices,
  getSettings,
  getTeamMembers,
  getTechnologies,
  getTestimonials,
} from '@/lib/data/public';
import { ABOUT_VALUES, CAPABILITIES, PROCESS_STEPS } from '@/lib/defaults';
import { SITE_URL } from '@/lib/env';
import { createMetadata, jsonLd } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, { path: '/' });
}

const DISCIPLINES = ['Strategy', 'Design', 'Engineering', 'Intelligence'] as const;

export default async function HomePage() {
  const [settings, projects, services, testimonials, posts, technologies, team] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getPublishedServices(),
    getTestimonials(),
    getPublishedPosts(),
    getTechnologies(),
    getTeamMembers(),
  ]);

  const featured = projects.filter((project) => project.featured).slice(0, 3);
  const shownProjects = featured.length ? featured : projects.slice(0, 3);
  const capabilityList = technologies.length ? technologies.slice(0, 12).map((item) => item.name) : CAPABILITIES;
  const teamPreview = team.slice(0, 4);

  const socialProfiles = [
    settings.social_linkedin,
    settings.social_instagram,
    settings.social_github,
    settings.social_x,
  ].filter((value): value is string => Boolean(value));

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.studio_name,
    description: settings.description,
    url: SITE_URL,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(socialProfiles.length ? { sameAs: socialProfiles } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      <section className="relative overflow-hidden border-b border-[color:var(--line)]">
        <div className="pointer-events-none absolute inset-0 grid-noise opacity-70" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(237,232,223,0.18),transparent)]" aria-hidden />

        <div className="shell relative flex min-h-[calc(100svh-76px)] flex-col justify-between pb-8 pt-16 md:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-16">
            <div className="relative z-10 max-w-4xl">
              <Reveal immediate>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <SectionLabel>01 / The instrument</SectionLabel>
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mercury-500">
                    Studio / 2026
                  </span>
                </div>
              </Reveal>

              <Reveal delay={0.08} immediate>
                <h1 className="mt-8 max-w-5xl font-display text-[clamp(2.6rem,6.4vw,5.75rem)] font-medium leading-[0.95] tracking-[-0.048em] text-bone">
                  We build digital
                  <br className="hidden sm:block" /> experiences that
                  <br className="hidden sm:block" />{' '}
                  <span className="editorial-emphasis">move the future.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.18} immediate>
                <p className="mt-8 max-w-xl text-base leading-[1.7] text-ash md:text-lg">{settings.description}</p>
              </Reveal>

              <Reveal delay={0.26} immediate>
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button href="/projects">
                    Explore our work <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button href="/contact" variant="secondary">
                    Start a project <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={0.34} immediate>
                <div className="mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-[color:var(--line)] pt-6 sm:grid-cols-4">
                  {DISCIPLINES.map((label, index) => (
                    <div key={label}>
                      <span className="font-mono text-[0.56rem] tracking-[0.16em] text-ember-300">
                        0{index + 1}
                      </span>
                      <span className="mt-2 block font-mono text-[0.58rem] uppercase tracking-[0.16em] text-mercury-400">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.14} immediate className="relative mx-auto w-full max-w-[660px] lg:mx-0 lg:max-w-none">
              <div className="relative aspect-[4/5] w-full sm:aspect-[5/5] lg:aspect-auto lg:h-[min(64vh,620px)]">
                <InstrumentStage className="h-full w-full" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-[linear-gradient(180deg,transparent,rgba(5,6,7,0.66))]" />
              </div>
            </Reveal>
          </div>

          <div className="mt-12 flex flex-col gap-5 border-t border-[color:var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <a
              href="#studio"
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

      <section id="studio" className="relative py-section">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-24">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Reveal>
                <SectionLabel>02 / The studio</SectionLabel>
              </Reveal>
              <Reveal delay={0.06}>
                <p className="mt-10 max-w-[16rem] font-serif text-3xl italic leading-[1.05] text-bone/80 md:text-4xl">
                  Clarity is a technology.
                </p>
                <div className="mt-8 h-px w-16 bg-ember-400/70" aria-hidden />
                <p className="mt-8 max-w-[17rem] font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.16em] text-mercury-500">
                  A small studio for ambitious products, built with the patience of an instrument maker.
                </p>
              </Reveal>
            </div>

            <div>
              <Reveal>
                <EditorialHeading as="h2" variant="section">
                  Good digital work starts with <span className="editorial-emphasis">clarity</span>, then earns trust
                  through <span className="editorial-emphasis">craft</span>.
                </EditorialHeading>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-10 grid gap-8 text-[0.98rem] leading-[1.75] text-ash md:grid-cols-2 md:gap-10">
                  <p>
                    VEYRA STUDIO brings strategy, design and engineering into one room. We work with teams that need
                    more than a visual refresh — they need a product that is understandable, fast and built to evolve.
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

              <Reveal className="mt-16">
                <div className="hairline mb-8" />
                <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {ABOUT_VALUES.map((value) => (
                    <div key={value.title} className="flex items-start gap-2.5 text-sm text-mercury-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-400" aria-hidden />
                      {value.title}
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[color:var(--line)] bg-obsidian py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="03 / Capabilities"
              title={
                <>
                  One studio, the whole
                  <br />
                  <span className="editorial-emphasis">digital stack.</span>
                </>
              }
              description="From first sketch to production infrastructure, the work stays connected. Each capability is a way into the same considered process."
              action={
                <Button href="/services" variant="ghost">
                  All services <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          <Reveal className="mt-14">
            <div className="mb-7 flex items-center justify-between border-b border-[color:var(--line)] pb-4">
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-mercury-500">
                Service index / {String(services.length).padStart(2, '0')}
              </span>
              <span className="hidden font-mono text-[0.58rem] uppercase tracking-[0.18em] text-mercury-500 sm:block">
                Select a capability
              </span>
            </div>
            <div className="grid lg:grid-cols-2 lg:gap-x-16">
              {services.map((service, index) => (
                <ServiceIndexRow key={service.id} service={service} index={index} />
              ))}
            </div>
            {services.length === 0 && (
              <EmptyState
                title="Capabilities are being prepared"
                description="Service detail will appear here when the studio publishes it. You can still discuss the work directly."
                action={<Button href="/contact" variant="secondary">Start a conversation</Button>}
              />
            )}
          </Reveal>
        </div>
      </section>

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

      <section className="relative overflow-hidden border-y border-[color:var(--line)] bg-obsidian py-section">
        <ApertureField muted className="pointer-events-none absolute -right-[26%] top-[-20%] hidden h-[780px] w-[780px] opacity-40 lg:block" />
        <div className="shell relative">
          <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-24">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Reveal>
                <SectionLabel>05 / How we work</SectionLabel>
                <h2 className="mt-7 max-w-sm font-display text-display-md font-medium text-bone">
                  A process <span className="editorial-emphasis">you can see.</span>
                </h2>
                <p className="mt-6 max-w-sm text-sm leading-[1.75] text-ash">
                  Seven stages, clear decision points, no mystery about what happens next. The instrument is calibrated
                  before it is asked to perform.
                </p>
                <Button href="/process" variant="secondary" className="mt-8">
                  See the full process <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </Reveal>
            </div>

            <div className="relative border-l border-[color:var(--line)] pl-7 md:pl-12">
              {PROCESS_STEPS.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.04}>
                  <div className="relative border-b border-[color:var(--line)] py-7 first:pt-0 last:border-b-0">
                    <span className="absolute -left-[calc(1.75rem+4px)] top-8 h-2 w-2 rounded-full border border-ember-400 bg-void md:-left-[calc(3rem+4px)]" aria-hidden />
                    <div className="grid gap-3 sm:grid-cols-[3rem_1fr] sm:gap-6">
                      <span className="font-mono text-[0.6rem] tracking-[0.16em] text-ember-300">{step.number}</span>
                      <div>
                        <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-bone">{step.title}</h3>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ash">{step.description}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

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

      <section className="border-t border-[color:var(--line)] py-section">
        <div className="shell grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <Reveal>
            <SectionLabel>07 / Why VEYRA</SectionLabel>
            <h2 className="mt-7 font-display text-display-md font-medium text-bone">
              Deliberate by design. <span className="editorial-emphasis">Reliable by engineering.</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ash">
              The work is judged by how it behaves in the real world: how quickly it loads, how clearly it explains
              itself, how safely it handles information and how easily the next person can maintain it.
            </p>
          </Reveal>
          <StaggerGroup className="grid gap-px sm:grid-cols-2">
            {ABOUT_VALUES.map((value, index) => (
              <StaggerItem
                key={value.title}
                className="border-t border-[color:var(--line)] py-8 sm:px-7 sm:first:pl-0 sm:odd:border-r"
              >
                <span className="font-mono text-[0.62rem] tracking-[0.16em] text-ember-300">0{index + 1}</span>
                <h3 className="mt-5 font-display text-xl font-medium text-bone">{value.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">{value.description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="border-y border-[color:var(--line)] bg-obsidian py-section">
        <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <SectionLabel>08 / Technology</SectionLabel>
            <h2 className="mt-7 font-display text-display-md font-medium text-bone">
              Tooling chosen for the problem, <span className="editorial-emphasis">not the trend.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ash">
              We use mature, well-supported technologies and keep the stack as small as the work allows. That makes
              products easier to hand over, secure and maintain.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-2.5">
              {capabilityList.map((name) => (
                <Tag key={name} className="px-4 py-2 text-[0.7rem] normal-case tracking-[0.04em]">
                  {name}
                </Tag>
              ))}
            </div>
            <div className="mt-12 hairline" />
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-ash">
              Have a platform already in place? We can work within it, document the integration and leave the system
              better than we found it.
            </p>
          </Reveal>
        </div>
      </section>

      {settings.testimonials_enabled && (
        <section className="py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="09 / Client words"
                title={
                  <>
                    Verified <span className="editorial-emphasis">feedback only.</span>
                  </>
                }
                description="We publish client feedback only after the client has approved the exact wording."
              />
            </Reveal>
            <Reveal className="mt-12">
              {testimonials.length ? (
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
                  {testimonials.slice(0, 3).map((item) => (
                    <blockquote key={item.id} className="border-l border-ember-400/60 pl-6">
                      <p className="font-serif text-2xl italic leading-snug text-bone">“{item.quote}”</p>
                      <footer className="mt-6 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-mercury-500">
                        <span className="text-mercury-300">{item.client_name}</span>
                        {item.company && ` / ${item.company}`}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No testimonials published yet"
                  description="We publish client feedback only after the client has approved the exact wording."
                />
              )}
            </Reveal>
          </div>
        </section>
      )}

      {settings.insights_enabled && (
        <section className="border-y border-[color:var(--line)] bg-obsidian py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="10 / Insights"
                title={
                  <>
                    Notes from the <span className="editorial-emphasis">workbench.</span>
                  </>
                }
                action={
                  <Button href="/blog" variant="ghost">
                    All insights <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                }
              />
            </Reveal>
            {posts.length ? (
              <div className="mt-12 border-t border-[color:var(--line)]">
                {posts.slice(0, 3).map((post, index) => (
                  <Reveal key={post.id} delay={index * 0.05}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group grid gap-4 border-b border-[color:var(--line)] py-7 md:grid-cols-[8rem_1fr_auto] md:items-start md:gap-8"
                    >
                      <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-ember-300">
                        {post.category?.name ?? 'Insight'}
                      </span>
                      <span>
                        <span className="block font-display text-xl font-medium tracking-[-0.02em] text-bone transition-colors duration-180 group-hover:text-ember-200 md:text-2xl">
                          {post.title}
                        </span>
                        {post.excerpt && (
                          <span className="mt-2 line-clamp-2 block max-w-2xl text-sm leading-relaxed text-ash">
                            {post.excerpt}
                          </span>
                        )}
                      </span>
                      <ArrowUpRight className="hidden h-4 w-4 text-mercury-500 transition-[color,transform] duration-180 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-300 md:block" aria-hidden />
                    </Link>
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal className="mt-12">
                <EmptyState
                  title="No insights published yet"
                  description="Articles will appear here when the studio has something useful to share."
                />
              </Reveal>
            )}
          </div>
        </section>
      )}

      <section className="relative overflow-hidden py-section">
        <ApertureField
          muted
          className="pointer-events-none absolute left-1/2 top-1/2 h-[820px] w-[820px] -translate-x-1/2 -translate-y-1/2 opacity-50"
        />
        <div className="shell relative">
          <div className="mx-auto max-w-4xl text-center">
            <Reveal>
              <div className="mx-auto flex w-fit items-center gap-4">
                <ApertureMark className="h-8 w-8 opacity-70" />
                <SectionLabel>11 / Next step</SectionLabel>
              </div>
              <h2 className="mx-auto mt-8 max-w-4xl font-display text-display-lg font-medium text-bone">
                Have something <span className="editorial-emphasis">ambitious</span> in mind?
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ash">
                Tell us what you are building and what needs to change. We will reply with an honest view of the scope
                and the best way forward.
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
            <div className="grid gap-px border border-[color:var(--line)] bg-[color:var(--line)] sm:grid-cols-3">
              {[
                { label: '01 / Share', value: 'Tell us what you are building and what needs to change.' },
                { label: '02 / Review', value: 'We read the brief, the constraints and the decision in front of you.' },
                { label: '03 / Reply', value: 'A clear view of scope, fit and the best next step.' },
              ].map((item) => (
                <div key={item.label} className="bg-obsidian px-6 py-6 text-left">
                  <p className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mercury-500">{item.label}</p>
                  <p className="mt-3 text-sm leading-relaxed text-bone">{item.value}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
