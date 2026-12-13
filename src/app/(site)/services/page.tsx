import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { ServiceIndexRow } from '@/components/design/Editorial';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageIntro, SectionHeading } from '@/components/ui/SectionHeading';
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
        title={
          <>
            Services shaped around <span className="editorial-emphasis">the problem.</span>
          </>
        }
        description="A clear view of the published service areas, from first strategy session through to production support."
      >
        <Reveal delay={0.1}>
          <p className="mt-9 max-w-2xl text-sm leading-relaxed text-ash">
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
          <section key={group.category} className="border-b border-[color:var(--line)] py-section">
            <div className="shell">
              <Reveal>
                <SectionHeading
                  eyebrow={`${String(index + 1).padStart(2, '0')} / Category`}
                  title={group.category}
                  description={`Published service areas in ${group.category}. Open an entry for scope, features and technologies.`}
                />
              </Reveal>
              <div className="mt-12">
                {group.items.map((service, itemIndex) => (
                  <Reveal key={service.id} delay={itemIndex * 0.04}>
                    <ServiceIndexRow service={service} index={itemIndex} />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        ))
      )}

      <section className="relative overflow-hidden border-t border-[color:var(--line)] py-section">
        <ApertureField
          muted
          className="pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 opacity-45"
        />
        <div className="shell relative text-center">
          <Reveal>
            <p className="eyebrow mx-auto justify-center">{settings.tagline}</p>
            <h2 className="mx-auto mt-8 max-w-3xl font-display text-display-md font-medium text-bone">
              Have a project <span className="editorial-emphasis">in mind?</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ash">
              Share the brief and the context. We will reply with an honest view of the scope and the next step.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/contact">
                Start a project <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/projects" variant="secondary">
                See the work
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
