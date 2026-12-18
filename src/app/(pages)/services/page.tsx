import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { CtaBand, EmptyState, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { isSupabaseConfigured } from '@/lib/env';
import { itemListSchema } from '@/lib/hearth-seo';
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
      <JsonLd
        data={itemListSchema({
          name: 'Studio services',
          description: 'Service areas offered by the studio.',
          items: services.map((service) => ({
            name: service.name,
            path: `/services/${service.slug}`,
            description: service.short_description,
          })),
        })}
      />

      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]}
        title="Services shaped around the problem."
        lede="A clear view of the studio's service areas, from first strategy session through to production support."
        visual={<ChamberScene variant="hero" shapes={['knot','diamond','orb','ring']} className="min-h-[300px] md:min-h-[420px]" />}
      >
        <p className="h-small mt-5 max-w-2xl">
          {configured
            ? 'Each entry sets out the typical scope, features and technologies for that area of work.'
            : "These are the studio's core service areas."}
        </p>
      </PageHeader>

      {services.length === 0 ? (
        <section className="py-16 md:py-24">
          <div className="h-shell">
            <EmptyState
              title="No services published yet"
              description="Service entries will appear here once they are published. You can still describe your project directly to the studio."
              action={
                <Link href="/contact" className="h-btn h-btn-primary">
                  Discuss a project
                </Link>
              }
            />
          </div>
        </section>
      ) : (
        groups.map((group) => (
          <section key={group.category} className="border-b border-hearth-line py-16 md:py-24">
            <div className="h-shell">
              <div className="max-w-2xl">
                <h2 className="h-display-md">{group.category}</h2>
                <p className="h-body mt-4">
                  Service areas within {group.category}. Open an entry for scope, features and technologies.
                </p>
              </div>
              <div className="mt-10">
                {group.items.map((service) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug}`}
                    className="group grid gap-4 border-t border-hearth-line py-7 transition-colors duration-180 hover:border-hearth-line-strong md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)_auto] md:items-start md:gap-10"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-1 text-hearth-clay">
                        <ServiceIcon name={service.icon} className="h-5 w-5" />
                      </span>
                      <span className="font-hearth-display text-xl leading-snug text-hearth-ink transition-colors duration-180 group-hover:text-hearth-clay-2 md:text-2xl">
                        {service.name}
                      </span>
                    </div>
                    <div className="min-w-0">
                      {service.short_description && (
                        <p className="text-sm leading-relaxed text-hearth-muted">{service.short_description}</p>
                      )}
                      {service.features.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {service.features.slice(0, 3).map((feature) => (
                            <li key={feature} className="h-tag">
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <ArrowUpRight
                      className="hidden h-5 w-5 text-hearth-muted-2 transition-transform duration-180 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-hearth-clay md:block"
                      aria-hidden
                    />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ))
      )}

      <CtaBand
        settings={settings}
        title="Have a project in mind?"
        description="Share the brief and the context. We will reply with an honest view of the scope and the next step."
        primary={{ href: '/contact', label: 'Start a project' }}
        secondary={{ href: '/projects', label: 'See the work' }}
      />
    </>
  );
}
