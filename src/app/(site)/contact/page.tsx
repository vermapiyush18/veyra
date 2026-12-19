import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactMethods } from '@/components/contact/ContactMethods';
import { Reveal } from '@/components/motion/Reveal';
import { ContactMotion } from '@/components/site/SiteMotion';
import { Button } from '@/components/ui/Button';
import { PageIntro } from '@/components/ui/SectionHeading';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { resolveInitialInquiryService } from '@/lib/inquiry-services';
import { createMetadata } from '@/lib/seo';

type ContactPageProps = {
  searchParams?: Promise<{ service?: string | string[] }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Contact Veyra Studio',
    description: 'Contact Veyra Studio (Veyra) by Jashan and Piyush to start a project or request a consultation.',
    path: '/contact',
  });
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [settings, services, resolvedSearchParams] = await Promise.all([
    getSettings(), getPublishedServices(), searchParams,
  ]);

  const requested = Array.isArray(resolvedSearchParams?.service)
    ? resolvedSearchParams.service[0]
    : resolvedSearchParams?.service;
  const publishedName = services.find((service) => service.name === requested || service.slug === requested)?.name;
  const initial = resolveInitialInquiryService(publishedName ?? requested, services.map((service) => service.name));

  return (
    <div className="site-page" data-page="contact">
      <ContactMotion />
      <PageIntro
        eyebrow="01 / Get in touch"
        title={<>Start with a <span className="editorial-emphasis">clear conversation.</span></>}
        description={settings.description}
      >
        <Reveal delay={0.1}>
          <p className="mono-label mt-9 text-xs uppercase tracking-[0.22em] text-ember-300">
            Project inquiries and consultation requests
          </p>
        </Reveal>
      </PageIntro>

      <section className="contact-stage py-section">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-16">
          <Reveal>
            <div className="mb-9">
              <p className="eyebrow mb-6">02 / Inquiry</p>
              <h2 className="font-display text-display-md font-medium text-bone">Tell us what you&apos;re <span className="editorial-emphasis">building.</span></h2>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ash">
                Share a few details and we&apos;ll take it from there.
              </p>
            </div>
            <ContactForm
              initialService={initial.service}
              initialCustomRequirement={initial.customRequirement}
              initialRequestType={initial.requestType}
            />
          </Reveal>

          <Reveal delay={0.1}>
            <ContactMethods settings={settings} />
            <div className="mt-6 border-t border-[color:var(--line)] pt-7">
              <p className="eyebrow mb-5">Consultations</p>
              <p className="text-sm leading-relaxed text-ash">
                Choose the consultation option in the form to request a conversation. It is reviewed by the studio and
                handled by email or phone after review.
              </p>
            </div>
            <div className="mt-6">
              <Button href="/services" variant="ghost">Review services <ArrowRight className="h-4 w-4" aria-hidden /></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
