import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageIntro, SectionHeading } from '@/components/ui/SectionHeading';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { isSupabaseConfigured } from '@/lib/env';
import { createMetadata } from '@/lib/seo';
import type { Service } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Services',
    description: settings.description,
    path: '/services',
    type: 'website',
  });
}

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);
  const configured = isSupabaseConfigured();

  const groups: Array<{ category: string; items: Service[] }> = [];
  for (const service of services) {
    const group = groups.find((item) => item.category === service.category);
    if (group) group.items.push(service);
    else groups.push({ category: service.category, items: [service] });
  }

  return (
    <>
      <PageIntro
        eyebrow="01 / Capabilities"
        title={<>Services shaped around <span className="text-gradient">the problem.</span></>}
        description="A clear view of the published service areas, from first strategy session through to production support."
      >
        <Reveal delay={0.1}>
          <p className="mt-9 max-w-2xl text-sm leading-relaxed text-chrome-400">
            {configured
              ? 'This list shows only service entries published in the studio content system. It reflects configured services, not guaranteed availability.'
              : 'These are the studio’s standard service areas. When the content system is connected, only published service entries will be shown.'}
          </p>
        </Reveal>
      </PageIntro>

      {services.length === 0 ? (
        <section className="py-section">
          <div className="shell">
            <Reveal>
              <EmptyState
                title="No services published yet"
                description="Service entries will appear here once they are published. You can still describe your project directly to the studio."
                action={<Button href="/contact">Discuss a project</Button>}
              />
            </Reveal>
          </div>
        </section>
      ) : (
        groups.map((group, index) => (
          <section key={group.category} className="border-b border-white/[0.06] py-section">
            <div className="shell">
              <Reveal>
                <SectionHeading
                  eyebrow={`${String(index + 1).padStart(2, '0')} / Category`}
                  title={group.category}
                  description={`Published service areas in ${group.category}. Open an entry for scope, features and technologies.`}
                />
              </Reveal>
              <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {group.items.map((service) => (
                  <StaggerItem key={service.id} className="h-full">
                    <Link
                      href={`/services/${service.slug}`}
                      className="surface-card group flex h-full flex-col p-7 transition-all duration-700 ease-velvet hover:-translate-y-1 hover:border-electric-400/30"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-electric-300">
                          <ServiceIcon name={service.icon} className="h-5 w-5" />
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-chrome-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
                      </div>
                      <h3 className="mt-8 font-display text-xl font-medium text-white transition-colors group-hover:text-electric-200">{service.name}</h3>
                      {service.short_description && (
                        <p className="mt-3 text-sm leading-relaxed text-chrome-400">{service.short_description}</p>
                      )}
                      {service.features.length > 0 && (
                        <ul className="mt-7 space-y-2.5" aria-label={`${service.name} features`}>
                          {service.features.slice(0, 3).map((feature) => (
                            <li key={feature} className="flex items-start gap-3 text-sm text-chrome-300">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-400" aria-hidden />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                      <span className="mono-label mt-auto pt-10 text-[0.65rem] uppercase tracking-[0.18em] text-chrome-500">
                        View service details
                      </span>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </section>
        ))
      )}

      <section className="relative overflow-hidden border-t border-white/[0.06] py-section">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-500/[0.09] blur-[150px]" aria-hidden />
        <div className="shell relative text-center">
          <Reveal>
            <p className="eyebrow mx-auto justify-center">{settings.tagline}</p>
            <h2 className="mx-auto mt-8 max-w-3xl font-display text-display-md font-medium text-white">Have a project in mind?</h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-chrome-400">
              Share the brief and the context. We will reply with an honest view of the scope and the next step.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button href="/contact">Start a project <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
              <Button href="/projects" variant="secondary">See the work</Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
