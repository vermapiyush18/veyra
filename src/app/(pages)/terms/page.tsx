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
    title: 'Terms of use',
    description: 'The terms that apply when you use this website and the information published on it.',
    path: '/terms',
  });
}

function TermsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-hearth-line py-12 md:py-14">
      <h2 className="font-hearth-display text-2xl text-hearth-ink md:text-3xl">{title}</h2>
      <div className="h-prose mt-6 max-w-3xl">{children}</div>
    </section>
  );
}

export default async function TermsPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Terms of use', path: '/terms' },
        ]}
        title="Terms of use"
        lede="These terms explain how this website may be used and how to interpret the information published on it."
        visual={<ChamberScene variant="panel" shapes={['icosa','diamond','ring']} className="min-h-[240px] md:min-h-[320px]" />}
      />

      <div className="h-shell py-16 md:py-24">
        <div className="mx-auto max-w-4xl">
          <div role="note" className="h-message h-message-warn px-6 py-5 md:px-8">
            <p className="text-sm leading-relaxed">
              This policy is a starter template and should be reviewed by the studio operator before launch.
            </p>
          </div>

          <div className="mt-10 md:mt-14">
            <TermsSection title="Acceptable use">
              <p>You may use this website to learn about the studio and to contact it about legitimate work or questions. You must not:</p>
              <ul>
                <li>use the site for unlawful purposes or submit content you do not have the right to share;</li>
                <li>attempt to gain unauthorised access to the admin area, stored data or any connected system;</li>
                <li>probe, attack or overload the site, its form or its infrastructure;</li>
                <li>submit automated or excessive inquiries that interfere with the service for others.</li>
              </ul>
              <p>The studio may decline or remove inquiries that break these terms.</p>
            </TermsSection>

            <TermsSection title="Service descriptions">
              <p>
                The pages describing services explain the kinds of work {settings.studio_name} offers. They are general
                descriptions, not fixed quotes, availability guarantees or promises of specific deliverables. Scope,
                schedule, fees and responsibilities are agreed separately before work begins.
              </p>
              <p>
                Published projects, where present, illustrate earlier work. They do not mean that the same services are
                available on the same terms for every request.
              </p>
            </TermsSection>

            <TermsSection title="Intellectual property">
              <p>
                Unless stated otherwise, the text, design, code and other material published on this website belong to{' '}
                {settings.studio_name} or its licensors. You may view and reference them to evaluate the studio&apos;s work,
                but you may not copy, republish or reuse them commercially without permission.
              </p>
              <p>
                Material you submit stays yours. By sending an inquiry, you allow the studio to use that material solely
                to assess and respond to your request. Names, logos and marks belonging to other organisations remain the
                property of their owners.
              </p>
            </TermsSection>

            <TermsSection title="No guaranteed outcomes">
              <p>
                Nothing on this website is a warranty. Examples and case studies describe particular pieces of work and
                are not a promise that the same result will happen for another project. Outcomes depend on the brief,
                the data, third-party services and decisions made during delivery.
              </p>
            </TermsSection>

            <TermsSection title="Third-party links">
              <p>
                Links to external websites are provided for convenience. Those sites are controlled by their own
                operators, and the studio is not responsible for their content, availability or practices. Following an
                external link means that different terms may apply.
              </p>
            </TermsSection>

            <TermsSection title="Changes to these terms">
              <p>
                The operator may update these terms. The version published on this page is the one that applies, so check
                it before relying on anything described here.
              </p>
            </TermsSection>

            <TermsSection title="Contact">
              <p>
                If you have a question about these terms, use the{' '}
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
            </TermsSection>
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
