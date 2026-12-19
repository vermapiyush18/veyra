import type { Metadata } from 'next';
import { DataRequestForm } from '@/components/legal/DataRequestForm';
import { DataRequestMotion } from '@/components/site/SiteMotion';
import { PageIntro } from '@/components/ui/SectionHeading';
import { getSettings } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Data requests',
    description: 'Submit a privacy request to access, correct, delete or receive a portable copy of your information.',
    path: '/data-requests',
  });
}

export default function DataRequestsPage() {
  return (
    <div className="site-page" data-page="data-requests">
      <DataRequestMotion />
      <PageIntro
        eyebrow="Privacy"
        title="Data requests"
        description="Use this form to ask the studio to access, correct, delete or provide a portable copy of information you submitted through the website."
      />
      <div className="shell pb-section pt-14 md:pt-20">
        <div className="mx-auto max-w-3xl">
          <p className="mb-8 text-sm leading-relaxed text-ash">
            Do not include passwords, payment details or other sensitive information. The studio will use the email address
            you provide to review and respond to the request.
          </p>
          <DataRequestForm />
        </div>
      </div>
    </div>
  );
}
