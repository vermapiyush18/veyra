import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { Media } from '@/components/hearth/Media';
import { CtaBand, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { isSupabaseConfigured } from '@/lib/env';
import { absoluteUrl, breadcrumbList } from '@/lib/hearth-seo';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata } from '@/lib/seo';

export const dynamicParams = false;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getPublishedServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  return createMetadata(settings, {
    title: service.name,
    description: service.short_description ?? service.description ?? undefined,
    path: `/services/${service.slug}`,
    image: publicMediaUrl(service.cover_image, 'site-assets'),
    type: 'website',
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);
  const index = services.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();

  const service = services[index];
  const previous = index > 0 ? services[index - 1] : null;
  const next = index < services.length - 1 ? services[index + 1] : null;
  const related = services
    .filter((item) => item.slug !== service.slug && item.category === service.category)
    .slice(0, 3);
  const cover = publicMediaUrl(service.cover_image, 'site-assets');
  const configured = isSupabaseConfigured();
  const overview = service.description ?? service.short_description;
  const enquiryHref = `/contact?service=${encodeURIComponent(service.name)}`;

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: service.name, path: `/services/${service.slug}` },
  ];

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    serviceType: service.name,
    category: service.category,
    description: service.short_description ?? service.description ?? settings.description,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: {
      '@type': 'Organization',
      name: settings.studio_name,
      url: absoluteUrl('/'),
    },
    ...(cover ? { image: cover } : {}),
  };

  return (
    <>
      <JsonLd data={[serviceSchema, breadcrumbList(crumbs)]} />

      <PageHeader
        crumbs={crumbs}
        title={service.name}
        lede={service.short_description ?? undefined}
        visual={<ChamberScene variant="panel" shapes={['knot','diamond','ring']} className="min-h-[240px] md:min-h-[340px]" />}
      >
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-hearth-muted">
          <Link href="/services" className="h-link inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All services
          </Link>
          <span className="hidden h-4 w-px bg-hearth-line-strong sm:block" aria-hidden />
          <p>{configured ? 'Scope, features and technologies for this service.' : 'Core studio service area.'}</p>
        </div>
      </PageHeader>

      {cover && (
        <section className="border-b border-hearth-line py-10 md:py-14">
          <div className="h-shell">
            <Media
              src={cover}
              alt={`${service.name} visual`}
              aspect="16 / 9"
              sizes="(min-width: 1240px) 1200px, 100vw"
              priority
            />
          </div>
        </section>
      )}

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <h2 className="h-display-md">What this service covers.</h2>
            <div className="h-prose mt-7">
              {overview ? (
                <p>{overview}</p>
              ) : (
                <p>Detailed information for this service has not been published yet.</p>
              )}
            </div>
          </div>

          <aside className="h-card h-grain p-6 md:p-8">
            <h2 className="h-label">Scope</h2>
            {service.features.length > 0 ? (
              <ul className="mt-5 space-y-3.5" aria-label={`${service.name} features`}>
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-hearth-ink-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-hearth-muted">
                A detailed scope for this service has not been published yet.
              </p>
            )}
            {service.technologies.length > 0 && (
              <div className="mt-8 border-t border-hearth-line pt-6">
                <h3 className="h-label">Technologies</h3>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${service.name} technologies`}>
                  {service.technologies.map((technology) => (
                    <li key={technology} className="h-tag">
                      {technology}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-20">
        <div className="h-shell grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="h-display-md max-w-3xl">Tell us about your {service.name.toLowerCase()} project.</h2>
            <p className="h-body mt-4 max-w-2xl">
              Your enquiry will reference this service so the conversation starts with the right context.
            </p>
          </div>
          <Link href={enquiryHref} className="h-btn h-btn-primary shrink-0">
            Start a project
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-b border-hearth-line py-16 md:py-24">
          <div className="h-shell">
            <h2 className="h-display-md">More in {service.category}.</h2>
            <p className="h-body mt-4">Other published services in the same category.</p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/services/${item.slug}`} className="h-card h-card-hover group flex h-full flex-col p-6">
                  <span className="text-hearth-clay">
                    <ServiceIcon name={item.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 font-hearth-display text-xl text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                    {item.name}
                  </h3>
                  {item.short_description && (
                    <p className="mt-3 text-sm leading-relaxed text-hearth-muted">{item.short_description}</p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm text-hearth-clay-2">
                    View details
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <nav aria-label="Service navigation" className="py-14 md:py-20">
        <div className="h-shell grid gap-4 sm:grid-cols-2">
          {previous ? (
            <Link
              href={`/services/${previous.slug}`}
              className="group flex min-w-0 flex-col gap-2 rounded-hearth border border-hearth-line p-5 transition-colors duration-180 hover:border-hearth-line-strong"
            >
              <span className="inline-flex items-center gap-2 text-sm text-hearth-muted-2">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                Previous service
              </span>
              <span className="font-hearth-display text-lg text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                {previous.name}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/services/${next.slug}`}
              className="group flex min-w-0 flex-col gap-2 rounded-hearth border border-hearth-line p-5 text-right transition-colors duration-180 hover:border-hearth-line-strong"
            >
              <span className="inline-flex items-center justify-end gap-2 text-sm text-hearth-muted-2">
                Next service
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="font-hearth-display text-lg text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                {next.name}
              </span>
            </Link>
          )}
        </div>
      </nav>

      <CtaBand
        settings={settings}
        title="Not sure which service fits?"
        description="Describe the problem and the context. We will point you to the right place to start, even if that is not us."
        primary={{ href: '/contact', label: 'Ask the studio' }}
      />
    </>
  );
}
