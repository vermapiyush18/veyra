import type { Metadata } from 'next';
import { DataRequestForm } from '@/components/legal/DataRequestForm';
import { PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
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
    <>
      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Data requests', path: '/data-requests' },
        ]}
        title="Data requests"
        lede="Use this form to ask the studio to access, correct, delete or provide a portable copy of information you submitted through the website."
        visual={<ChamberScene variant="panel" shapes={['orb','diamond','octa','ring']} className="min-h-[240px] md:min-h-[320px]" />}
      />
      <div className="h-shell py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="h-body mb-8">
            Do not include passwords, payment details or other sensitive information. The studio will use the email
            address you provide to review and respond to the request.
          </p>
          <DataRequestForm />
        </div>
      </div>
    </>
  );
}
