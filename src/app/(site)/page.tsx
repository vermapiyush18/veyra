import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { CrystalHero } from '@/components/three/CrystalHero';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { ProjectCard } from '@/components/projects/ProjectCard';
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
      <ScrollProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      <section className="relative flex min-h-[92svh] items-center overflow-hidden pb-24 pt-32 md:min-h-[100svh] md:pt-36">
        <CrystalHero />
        <div className="grid-noise pointer-events-none absolute inset-0 opacity-70" />
        <div className="shell relative z-10">
          <div className="max-w-5xl">
            <Reveal>
              <p className="eyebrow mb-8 text-chrome-300">{settings.tagline}</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="font-display text-[clamp(2.4rem,10vw,3.6rem)] font-medium leading-[1.03] tracking-[-0.045em] text-white sm:text-display-xl sm:leading-[0.93] sm:tracking-[-0.055em]">
                We build digital<br className="hidden sm:block" />
                experiences that<br className="hidden sm:block" />
                <span className="text-gradient">move the future.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="mt-9 max-w-xl text-base leading-relaxed text-chrome-300 md:text-lg">
                {settings.description}
              </p>
            </Reveal>
            <Reveal delay={0.26}>
              <div className="mt-10 flex flex-wrap gap-4">
                <Button href="/projects">Explore our work <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
                <Button href="/contact" variant="secondary">Start a project <ArrowRight className="h-4 w-4" aria-hidden /></Button>
              </div>
            </Reveal>
          </div>

          <div className="mt-20 flex flex-col gap-6 border-t border-white/[0.08] pt-6 text-[0.65rem] uppercase tracking-[0.2em] text-chrome-500 sm:flex-row sm:items-center sm:justify-between md:mt-28">
            <span className="mono-label">STRATEGY · DESIGN · ENGINEERING · INTELLIGENCE</span>
            <a href="#studio" className="inline-flex items-center gap-2 text-chrome-300 transition-colors hover:text-white">
              Scroll to explore <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <section id="studio" className="border-t border-white/[0.06] py-section">
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-8">01 / The studio</p>
          </Reveal>
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-24">
            <Reveal delay={0.05}>
              <h2 className="font-display text-display-md font-medium leading-tight text-white">
                Good digital work starts with <span className="text-chrome-400">clarity</span>, then earns trust through <span className="text-electric-300">craft</span>.
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="space-y-6 text-[0.98rem] leading-relaxed text-chrome-400">
                <p>
                  VEYRA STUDIO brings strategy, design and engineering into one room. We work with teams that need more than a visual refresh — they need a product that is understandable, fast and built to evolve.
                </p>
                <p>
                  Every engagement begins with the real problem: the audience, the constraints and the decision the work needs to support. From there, we make a small number of deliberate choices and execute them well.
                </p>
                <Link href="/about" className="inline-flex items-center gap-2 pt-2 text-sm font-medium text-white transition-colors hover:text-electric-300">
                  Inside the studio <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-20">
            <div className="hairline mb-8" />
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {ABOUT_VALUES.map((value) => (
                <div key={value.title} className="flex items-center gap-2 text-sm text-chrome-300">
                  <Check className="h-3.5 w-3.5 text-electric-400" aria-hidden />
                  {value.title}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="02 / Selected work"
              title={<>Work that solves<br />a real problem.</>}
              description="A focused selection of published projects. Every case study explains the brief, the decisions and the outcome."
              action={<Button href="/projects" variant="secondary">View all projects <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>}
            />
          </Reveal>
          <StaggerGroup className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shownProjects.map((project, index) => (
              <StaggerItem key={project.id}>
                <ProjectCard project={project} index={index} featured={Boolean(featured.length)} />
              </StaggerItem>
            ))}
          </StaggerGroup>
          {shownProjects.length === 0 && (
            <Reveal className="mt-14">
              <EmptyState
                title="Selected work is being prepared"
                description="Case studies will appear here once the studio publishes them. In the meantime, we can discuss what your project needs directly."
                action={<Button href="/contact" variant="secondary" >Discuss a project</Button>}
              />
            </Reveal>
          )}
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-ink-900/40 py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="03 / Capabilities"
              title={<>One studio, the whole<br />digital stack.</>}
              description="From first sketch to production infrastructure, the work stays connected."
              action={<Button href="/services" variant="ghost">All services <ArrowRight className="h-4 w-4" aria-hidden /></Button>}
            />
          </Reveal>
          <StaggerGroup className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {shownServices.map((service) => (
              <StaggerItem key={service.id} className="h-full">
                <Link href={`/services/${service.slug}`} className="group flex h-full min-h-[220px] flex-col bg-ink-900 p-7 transition-colors duration-500 hover:bg-ink-800">
                  <div className="flex items-start justify-between">
                    <span className="text-electric-300"><ServiceIcon name={service.icon} /></span>
                    <ArrowUpRight className="h-4 w-4 text-chrome-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
                  </div>
                  <h3 className="mt-10 font-display text-lg text-white">{service.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-chrome-400">{service.short_description}</p>
                  <span className="mt-auto pt-6 text-[0.65rem] uppercase tracking-[0.18em] text-chrome-500">{service.category}</span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="py-section">
        <div className="shell grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow mb-7">04 / Why VEYRA</p>
            <h2 className="font-display text-display-md font-medium text-white">Deliberate by design. Reliable by engineering.</h2>
          </Reveal>
          <StaggerGroup className="grid gap-px sm:grid-cols-2">
            {ABOUT_VALUES.map((value, index) => (
              <StaggerItem key={value.title} className="border-t border-white/[0.09] py-8 sm:px-7 sm:first:pl-0 sm:odd:border-r">
                <span className="mono-label text-xs text-electric-400">0{index + 1}</span>
                <h3 className="mt-5 font-display text-xl text-white">{value.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-chrome-400">{value.description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-gradient-to-b from-ink-900/70 to-ink-950 py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading eyebrow="05 / How we work" title="A process you can see." description="Seven stages, clear decision points, no mystery about what happens next." />
          </Reveal>
          <div className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.slice(0, 4).map((step, index) => (
              <Reveal key={step.number} delay={index * 0.06}>
                <div className="border-t border-white/10 pt-6">
                  <span className="mono-label text-xs text-electric-400">{step.number}</span>
                  <h3 className="mt-5 font-display text-xl text-white">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-chrome-400">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10">
            <Button href="/process" variant="secondary">See the full process <ArrowRight className="h-4 w-4" aria-hidden /></Button>
          </Reveal>
        </div>
      </section>

      <section className="py-section">
        <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow mb-7">06 / Technology</p>
            <h2 className="font-display text-display-md font-medium text-white">Tooling chosen for the problem, not the trend.</h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-chrome-400">
              We use mature, well-supported technologies and keep the stack as small as the work allows. That makes products easier to hand over, secure and maintain.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-3">
              {capabilityList.map((name) => <Tag key={name} className="px-4 py-2 text-sm">{name}</Tag>)}
            </div>
            <div className="mt-12 hairline" />
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-chrome-400">
              Have a platform already in place? We can work within it, document the integration and leave the system better than we found it.
            </p>
          </Reveal>
        </div>
      </section>

      {settings.testimonials_enabled && (
        <section className="border-y border-white/[0.06] bg-ink-900/50 py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading eyebrow="07 / Client words" title="Verified feedback only." />
            </Reveal>
            <Reveal className="mt-12">
              {testimonials.length ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {testimonials.slice(0, 3).map((item) => (
                    <blockquote key={item.id} className="surface-card p-7">
                      <p className="font-display text-lg leading-relaxed text-chrome-100">“{item.quote}”</p>
                      <footer className="mt-6 border-t border-white/[0.08] pt-5 text-sm text-chrome-400">
                        <span className="text-white">{item.client_name}</span>
                        {item.company && ` — ${item.company}`}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <EmptyState title="No testimonials published yet" description="We publish client feedback only after the client has approved the exact wording." />
              )}
            </Reveal>
          </div>
        </section>
      )}

      {settings.insights_enabled && (
        <section className="border-t border-white/[0.06] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading eyebrow="08 / Insights" title="Notes from the workbench." action={<Button href="/blog" variant="ghost">All insights <ArrowRight className="h-4 w-4" aria-hidden /></Button>} />
            </Reveal>
            {posts.length ? (
              <StaggerGroup className="mt-14 grid gap-6 md:grid-cols-3">
                {posts.slice(0, 3).map((post) => (
                  <StaggerItem key={post.id}>
                    <Link href={`/blog/${post.slug}`} className="surface-card group block h-full p-7">
                      <span className="text-[0.68rem] uppercase tracking-[0.18em] text-electric-300">{post.category?.name ?? 'Insight'}</span>
                      <h3 className="mt-6 font-display text-xl text-white transition-colors group-hover:text-electric-200">{post.title}</h3>
                      {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-chrome-400">{post.excerpt}</p>}
                      <span className="mt-8 inline-flex items-center gap-2 text-xs text-chrome-300">Read article <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></span>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            ) : (
              <Reveal className="mt-14">
                <EmptyState title="No insights published yet" description="Articles will appear here when the studio has something useful to share." />
              </Reveal>
            )}
          </div>
        </section>
      )}

      <section className="relative overflow-hidden border-t border-white/[0.06] py-section">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-500/[0.09] blur-[150px]" />
        <div className="shell relative text-center">
          <Reveal>
            <p className="eyebrow mx-auto justify-center">09 / Next step</p>
            <h2 className="mx-auto mt-8 max-w-4xl font-display text-display-lg font-medium text-white">Have something ambitious in mind?</h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-chrome-400">
              Tell us what you are building and what needs to change. We will reply with an honest view of the scope and the best way forward.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button href="/contact">Start a project <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
              <Button href="/services" variant="secondary">Explore services</Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
