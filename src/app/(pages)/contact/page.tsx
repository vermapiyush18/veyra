import type { Metadata } from 'next';
import NextLink from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactMethods } from '@/components/contact/ContactMethods';
import { JsonLd } from '@/components/hearth/JsonLd';
import { FaqSection, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { organizationSchema } from '@/lib/hearth-seo';
import { resolveInitialInquiryService } from '@/lib/inquiry-services';
import { createMetadata } from '@/lib/seo';

type ContactPageProps = {
  searchParams?: Promise<{ service?: string | string[] }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Contact',
    description: 'Send a project inquiry or request a consultation with VEYRA STUDIO.',
    path: '/contact',
  });
}

const CONTACT_FAQS = [
  {
    question: 'What happens after I submit the inquiry form?',
    answer:
      'The studio receives your details and reviews the request. Follow-up is handled by email or phone using the contact details you provided. A consultation request is reviewed first before a conversation is arranged.',
  },
  {
    question: 'Can I attach a file to my inquiry?',
    answer:
      'Yes. After the form is submitted, the confirmation screen lets you attach one PDF, text, CSV or image file up to 10 MB. The file is stored privately with the inquiry.',
  },
  {
    question: 'Should I include passwords or payment details?',
    answer:
      'No. Do not include passwords, payment details or other sensitive information in the form or in any attachment. Describe the project and its constraints instead.',
  },
  {
    question: 'How is the information I submit used?',
    answer:
      'Information sent through the contact form is used to review and respond to your inquiry. The Privacy Policy explains the handling of personal data, and the Data requests page explains how to ask for access, correction, deletion or a portable copy.',
  },
];

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [settings, services, resolvedSearchParams] = await Promise.all([
    getSettings(),
    getPublishedServices(),
    searchParams,
  ]);

  const requested = Array.isArray(resolvedSearchParams?.service)
    ? resolvedSearchParams.service[0]
    : resolvedSearchParams?.service;
  const publishedName = services.find((service) => service.name === requested || service.slug === requested)?.name;
  const initial = resolveInitialInquiryService(publishedName ?? requested, services.map((service) => service.name));

  return (
    <>
      <JsonLd data={organizationSchema(settings)} />

      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]}
        title="Start with a clear conversation."
        lede={settings.description}
        visual={<ChamberScene variant="panel" shapes={['orb','diamond','ring']} className="min-h-[260px] md:min-h-[360px]" />}
      >
        <p className="h-small mt-5">Project inquiries and consultation requests</p>
      </PageHeader>

      <section className="py-16 md:py-24">
        <div className="h-shell grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-14">
          <div className="min-w-0">
            <div className="mb-8">
              <h2 className="h-display-md">Tell us what you&apos;re building.</h2>
              <p className="h-body mt-4">Share a few details and we&apos;ll take it from there.</p>
            </div>
            <ContactForm
              initialService={initial.service}
              initialCustomRequirement={initial.customRequirement}
              initialRequestType={initial.requestType}
            />
          </div>

          <aside className="min-w-0">
            <ContactMethods settings={settings} />
            <div className="mt-6 rounded-hearth border border-hearth-line p-6">
              <h2 className="h-label">Consultations</h2>
              <p className="mt-3 text-sm leading-relaxed text-hearth-muted">
                Choose the consultation option in the form to request a conversation. It is reviewed by the studio and
                handled by email or phone after review.
              </p>
              <NextLink href="/services" className="h-btn h-btn-ghost h-btn-sm mt-4 -ml-3">
                Review services
                <ArrowRight className="h-4 w-4" aria-hidden />
              </NextLink>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection
        title="Before you send the form."
        lede="Straight answers about what happens with your inquiry and any files you share."
        items={CONTACT_FAQS}
        id="contact-faq"
      />
    </>
  );
}
