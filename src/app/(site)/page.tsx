import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { ApertureField, ApertureMark } from '@/components/design/Aperture';
import { EditorialHeading, ProjectChapter, SectionLabel, ServiceIndexRow } from '@/components/design/Editorial';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import {
  getPublishedPosts, getPublishedProjects, getPublishedServices, getSettings,
  getTechnologies, getTestimonials,
} from '@/lib/data/public';
import { ABOUT_VALUES, CAPABILITIES, PROCESS_STEPS } from '@/lib/defaults';
import { SITE_URL } from '@/lib/env';
import { createMetadata, jsonLd } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, { path: '/' });
}

export default async function HomePage() {
  const [settings, projects, services, testimonials, posts, technologies] = await Promise.all([
    getSettings(), getPublishedProjects(), getPublishedServices(),
    getTestimonials(), getPublishedPosts(), getTechnologies(),
  ]);

  const featured = projects.filter((project) => project.featured).slice(0, 3);
  const shownProjects = featured.length ? featured : projects.slice(0, 3);
  const shownServices = services.slice(0, 6);
  const capabilityList = technologies.length ? technologies.slice(0, 12).map((item) => item.name) : CAPABILITIES;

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

      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <ApertureField
          className="pointer-events-none absolute -right-[46%] top-[8%] h-[120vmin] w-[120vmin] opacity-70 sm:-right-[26%] lg:-right-[8%]"
          muted
        />
        <div className="shell relative z-10 flex flex-1 flex-col justify-center pb-14 pt-32 md:pt-40">
          <Reveal immediate>
            <SectionLabel>{settings.tagline || 'Independent digital studio'}</SectionLabel>
          </Reveal>
          <Reveal delay={0.08} immediate>
            <h1 className="mt-8 max-w-6xl font-display text-[clamp(2.4rem,10vw,4rem)] font-medium leading-[1.02] tracking-[-0.045em] text-bone sm:text-display-xl sm:leading-[0.93] sm:tracking-[-0.055em]">
              We build digital
              <br className="hidden sm:block" /> experiences that
              <br className="hidden sm:block" />{' '}
              <span className="editorial-emphasis">move the future.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.18} immediate>
            <p className="mt-9 max-w-xl text-base leading-relaxed text-ash md:text-lg">{settings.description}</p>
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
        </div>

        <div className="relative z-10 border-t border-[color:var(--line)]">
          <div className="shell flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mercury-500">
              Strategy / Design / Engineering / Intelligence
            </span>
            <a
              href="#studio"
              className="link-editorial inline-flex w-fit items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-ash transition-colors duration-180 hover:text-bone"
            >
              Scroll to explore <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <section id="studio" className="border-t border-[color:var(--line)] py-section">
        <div className="shell">
          <Reveal>
            <SectionLabel>01 / The studio</SectionLabel>
          </Reveal>
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-24">
            <Reveal delay={0.05}>
              <EditorialHeading as="h2" variant="section">
                Good digital work starts with <span className="editorial-emphasis">clarity</span>, then earns trust
                through <span className="editorial-emphasis">craft</span>.
              </EditorialHeading>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="space-y-6 text-[0.98rem] leading-relaxed text-ash">
                <p>
                  VEYRA STUDIO brings strategy, design and engineering into one room. We work with teams that need more
                  than a visual refresh — they need a product that is understandable, fast and built to evolve.
                </p>
                <p>
                  Every engagement begins with the real problem: the audience, the constraints and the decision the work
                  needs to support. From there, we make a small number of deliberate choices and execute them well.
                </p>
                <Link
                  href="/about"
                  className="link-editorial inline-flex items-center gap-2 pt-2 text-sm font-medium text-bone transition-colors duration-180 hover:text-ember-200"
                >
                  Inside the studio <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-20">
            <div className="hairline mb-8" />
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {ABOUT_VALUES.map((value) => (
                <div key={value.title} className="flex items-center gap-2 text-sm text-mercury-300">
                  <Check className="h-3.5 w-3.5 text-ember-400" aria-hidden />
                  {value.title}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[color:var(--line)] py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="02 / Selected work"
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
              description="From first sketch to production infrastructure, the work stays connected."
              action={
                <Button href="/services" variant="ghost">
                  All services <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>
          <Reveal className="mt-12">
            <div className="grid lg:grid-cols-2 lg:gap-x-16">
              {shownServices.map((service, index) => (
                <ServiceIndexRow key={service.id} service={service} index={index} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-section">
        <div className="shell grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <Reveal>
            <SectionLabel>04 / Why VEYRA</SectionLabel>
            <h2 className="mt-7 font-display text-display-md font-medium text-bone">
              Deliberate by design. <span className="editorial-emphasis">Reliable by engineering.</span>
            </h2>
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
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="05 / How we work"
              title={
                <>
                  A process <span className="editorial-emphasis">you can see.</span>
                </>
              }
              description="Seven stages, clear decision points, no mystery about what happens next."
            />
          </Reveal>
          <div className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.slice(0, 4).map((step, index) => (
              <Reveal key={step.number} delay={index * 0.06}>
                <div className="border-t border-[color:var(--line)] pt-6">
                  <span className="font-mono text-[0.62rem] tracking-[0.16em] text-ember-300">{step.number}</span>
                  <h3 className="mt-5 font-display text-xl font-medium text-bone">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ash">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10">
            <Button href="/process" variant="secondary">
              See the full process <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Reveal>
        </div>
      </section>

      <section className="py-section">
        <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <SectionLabel>06 / Technology</SectionLabel>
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
        <section className="border-y border-[color:var(--line)] bg-obsidian py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="07 / Client words"
                title={
                  <>
                    Verified <span className="editorial-emphasis">feedback only.</span>
                  </>
                }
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
        <section className="border-t border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="08 / Insights"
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

      <section className="relative overflow-hidden border-t border-[color:var(--line)] py-section">
        <ApertureField
          muted
          className="pointer-events-none absolute left-1/2 top-1/2 h-[820px] w-[820px] -translate-x-1/2 -translate-y-1/2 opacity-50"
        />
        <div className="shell relative text-center">
          <Reveal>
            <div className="mx-auto flex w-fit items-center gap-4">
              <ApertureMark className="h-8 w-8 opacity-70" />
              <SectionLabel>09 / Next step</SectionLabel>
            </div>
            <h2 className="mx-auto mt-8 max-w-4xl font-display text-display-lg font-medium text-bone">
              Have something <span className="editorial-emphasis">ambitious</span> in mind?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ash">
              Tell us what you are building and what needs to change. We will reply with an honest view of the scope and
              the best way forward.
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
      </section>
    </>
  );
}
