import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { getSettings } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Privacy policy',
    description: 'A plain-language overview of the information this website handles, why it is used and how it is protected.',
    path: '/privacy',
  });
}

function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-hearth-line py-12 md:py-14">
      <h2 className="font-hearth-display text-2xl text-hearth-ink md:text-3xl">{title}</h2>
      <div className="h-prose mt-6 max-w-3xl">{children}</div>
    </section>
  );
}

export default async function PrivacyPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Privacy policy', path: '/privacy' },
        ]}
        title="Privacy policy"
        lede="A clear overview of the information this website handles, the reasons it is used and the choices available to you."
        visual={<ChamberScene variant="panel" shapes={['octa','diamond','ring']} className="min-h-[240px] md:min-h-[320px]" />}
      />

      <div className="h-shell py-16 md:py-24">
        <div className="mx-auto max-w-4xl">
          <div role="note" className="h-message h-message-warn px-6 py-5 md:px-8">
            <p className="text-sm leading-relaxed">
              This policy is a starter template and should be reviewed by the studio operator before launch.
            </p>
          </div>

          <div className="mt-10 md:mt-14">
            <PolicySection title="Who publishes this site">
              <p>
                This website is published by {settings.studio_name}. It does not name a legal entity or a jurisdiction;
                confirming those details is the responsibility of the studio operator before launch.
              </p>
              <p>
                For any question about this policy or about information you have sent, use the{' '}
                <Link href="/contact" className="h-link">
                  contact page
                </Link>
                .
                {settings.email && (
                  <>
                    {' '}
                    You can also write to{' '}
                    <a href={`mailto:${settings.email}`} className="h-link">
                      {settings.email}
                    </a>
                    .
                  </>
                )}
              </p>
            </PolicySection>

            <PolicySection title="Information collected through the inquiry form">
              <p>The contact form asks for the information needed to understand and answer a request:</p>
              <ul>
                <li>Your name and email address, which are required so the studio can reply.</li>
                <li>Optional details you choose to provide: phone number, company and the service you are interested in.</li>
                <li>The project description, along with an optional budget range, timeline, reference URL and additional message.</li>
                <li>Basic request information, such as an IP address, which may be processed to limit repeated submissions and protect the form.</li>
              </ul>
              <p>Submitting the form is optional. Please share only the details you are comfortable providing for a response.</p>
            </PolicySection>

            <PolicySection title="Why the information is used">
              <p>
                Inquiry information is used to read and answer your message, understand the scope of possible work, keep
                a record of the conversation and protect the form from misuse. It is not sold, and it is not used for
                advertising on this website.
              </p>
            </PolicySection>

            <PolicySection title="Retention">
              <p>
                Inquiry records are kept while they are needed to handle the conversation and for any further period the
                studio operator applies under their own retention practice. This template does not state a fixed retention
                period, because that choice belongs to the operator. You can ask about a specific record through the{' '}
                <Link href="/contact" className="h-link">
                  contact page
                </Link>
                .
              </p>
            </PolicySection>

            <PolicySection title="Third-party infrastructure">
              <p>Some services are needed to run the website. These are configured by the operator:</p>
              <ul>
                <li>Hosting: the site is served by a hosting provider chosen and configured by the operator.</li>
                <li>
                  Supabase: when it is configured, Supabase stores site content and inquiries and may provide sign-in for
                  the studio admin area. When it is not configured, the inquiry form does not accept submissions.
                </li>
                <li>
                  Email delivery: if the operator has configured email notifications, an inquiry may be passed to an email
                  delivery provider in order to notify the studio.
                </li>
              </ul>
              <p>No other third-party processor is asserted by this template.</p>
            </PolicySection>

            <PolicySection title="Cookies and admin sessions">
              <p>
                The public pages of this website do not set analytics or advertising cookies. The studio admin area and
                the private client workspace use session cookies issued by the configured authentication service so that
                authorised users can stay signed in. These cookies are needed for private access; blocking them will
                prevent sign-in. See the{' '}
                <Link href="/cookies" className="h-link">
                  cookie policy
                </Link>{' '}
                for details.
              </p>
            </PolicySection>

            <PolicySection title="Your choices and rights">
              <p>
                You can ask the studio to access, correct or delete information you submitted, ask for a portable copy,
                or object to processing. Use the{' '}
                <Link href="/data-requests" className="h-link">
                  data request form
                </Link>{' '}
                or the{' '}
                <Link href="/contact" className="h-link">
                  contact page
                </Link>
                . Depending on where you live, you may have additional rights concerning personal information; each
                request will be reviewed through those routes.
              </p>
            </PolicySection>

            <PolicySection title="Changes to content">
              <p>
                Text and settings on this website, including this policy, can be edited by the operator. The version
                currently published here is the one that applies.
              </p>
            </PolicySection>

            <PolicySection title="Contact">
              <p>
                For questions about this policy or about an inquiry you have sent, use the{' '}
                <Link href="/contact" className="h-link">
                  contact page
                </Link>
                .
                {settings.email && (
                  <>
                    {' '}
                    If configured, you can also email{' '}
                    <a href={`mailto:${settings.email}`} className="h-link">
                      {settings.email}
                    </a>
                    .
                  </>
                )}
              </p>
            </PolicySection>
          </div>

          <div className="mt-12 border-t border-hearth-line pt-8">
            <Link href="/contact" className="h-btn h-btn-secondary">
              Contact the studio
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
