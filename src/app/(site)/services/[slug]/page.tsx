import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { ServiceDetailMotion } from '@/components/site/SiteMotion';
import { MediaFrame } from '@/components/design/MediaFrame';
import { Button } from '@/components/ui/Button';
import { PageIntro, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { isSupabaseConfigured } from '@/lib/env';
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
  const services = await getPublishedServices();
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

  return (
    <div className="site-page" data-page="service-detail">
      <ServiceDetailMotion />
      <PageIntro
        eyebrow={`Services / ${service.category}`}
        title={service.name}
        description={service.short_description ?? undefined}
      >
        <Reveal delay={0.1}>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ash">
            <Link href="/services" className="inline-flex items-center gap-2 text-bone transition-colors hover:text-ember-300">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              All services
            </Link>
            <span className="h-4 w-px bg-white/15" aria-hidden />
            <p>
              {configured
                ? 'Scope, features and technologies for this service.'
                : 'Core studio service area.'}
            </p>
          </div>
        </Reveal>
      </PageIntro>

      {cover && (
        <section className="service-cover border-b border-[color:var(--line)] pb-16 pt-12 md:pb-20">
          <div className="shell">
            <Reveal>
              <MediaFrame src={cover} alt={`${service.name} visual`} aspect="16 / 9" sizes="100vw" priority />
            </Reveal>
          </div>
        </section>
      )}

      <section className="service-overview border-b border-[color:var(--line)] py-section">
        <div className="shell grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow mb-8">01 / Overview</p>
            <h2 className="font-display text-display-md font-medium text-bone">What this service <span className="editorial-emphasis">covers.</span></h2>
            <div className="prose-veya mt-8 max-w-none">
              {overview ? (
                <p>{overview}</p>
              ) : (
                <p>Detailed information for this service has not been published yet.</p>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="h-full border-t border-[color:var(--line)] pt-8">
              <span className="mono-label text-xs uppercase tracking-[0.2em] text-ember-400">Scope</span>
              {service.features.length > 0 ? (
                <ul className="mt-7 space-y-4" aria-label={`${service.name} features`}>
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-mercury-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-7 text-sm leading-relaxed text-ash">
                  A detailed scope for this service has not been published yet.
                </p>
              )}
              {service.technologies.length > 0 && (
                <div className="mt-10 border-t border-[color:var(--line)] pt-8">
                  <p className="field-label">Technologies</p>
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${service.name} technologies`}>
                    {service.technologies.map((technology) => (
                      <li key={technology}><Tag>{technology}</Tag></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="service-enquiry border-b border-[color:var(--line)] bg-obsidian/40 py-section">
        <div className="shell grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <Reveal>
            <p className="eyebrow mb-6">02 / Enquiry</p>
            <h2 className="max-w-3xl font-display text-display-md font-medium text-bone">
              Tell us about your {service.name.toLowerCase()} project.
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ash">
              Your enquiry will reference this service so the conversation starts with the right context.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Button href={enquiryHref}>Start a project <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="service-related border-b border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="03 / Related"
                title={<>More in <span className="editorial-emphasis">{service.category}</span></>}
                description="Other published services in the same category."
              />
            </Reveal>
            <StaggerGroup className="mt-12 grid gap-5 md:grid-cols-3">
              {related.map((item) => (
                <StaggerItem key={item.id} className="h-full">
                  <Link href={`/services/${item.slug}`} className="group flex h-full flex-col border-t border-[color:var(--line)] pt-6">
                    <span className="text-ember-300"><ServiceIcon name={item.icon} className="h-5 w-5" /></span>
                    <h3 className="mt-8 font-display text-lg text-bone transition-colors group-hover:text-ember-200">{item.name}</h3>
                    {item.short_description && (
                      <p className="mt-3 text-sm leading-relaxed text-ash">{item.short_description}</p>
                    )}
                    <span className="mono-label mt-auto pt-8 text-[0.65rem] uppercase tracking-[0.18em] text-mercury-500">
                      View details
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      <nav aria-label="Service navigation" className="py-section">
        <div className="shell grid gap-4 sm:grid-cols-2">
          {previous ? (
            <Link
              href={`/services/${previous.slug}`}
              className="group flex flex-col gap-3 border-t border-[color:var(--line)] py-6 transition-colors duration-180 hover:border-[color:var(--line-strong)]"
            >
              <span className="mono-label inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-mercury-500">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                Previous service
              </span>
              <span className="font-display text-lg text-bone group-hover:text-ember-200">{previous.name}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link
              href={`/services/${next.slug}`}
              className="group flex flex-col gap-3 border-t border-[color:var(--line)] py-6 text-right transition-colors duration-180 hover:border-[color:var(--line-strong)]"
            >
              <span className="mono-label inline-flex items-center justify-end gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-mercury-500">
                Next service
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="font-display text-lg text-bone group-hover:text-ember-200">{next.name}</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
