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
    title: 'Cookie policy',
    description: 'How cookies and similar browser storage are used on the VEYRA STUDIO website and private workspaces.',
    path: '/cookies',
  });
}

function CookieSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-hearth-line py-12 md:py-14">
      <h2 className="font-hearth-display text-2xl text-hearth-ink md:text-3xl">{title}</h2>
      <div className="h-prose mt-6 max-w-3xl">{children}</div>
    </section>
  );
}

export default async function CookiesPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Cookie policy', path: '/cookies' },
        ]}
        title="Cookie policy"
        lede="A plain-language explanation of the cookies used by this website and its private workspaces."
        visual={<ChamberScene variant="panel" shapes={['diamond','orb','ring']} className="min-h-[240px] md:min-h-[320px]" />}
      />

      <div className="h-shell py-16 md:py-24">
        <div className="mx-auto max-w-4xl">
          <div role="note" className="h-message h-message-warn px-6 py-5 md:px-8">
            <p className="text-sm leading-relaxed">
              This policy should be reviewed by the studio operator before launch, alongside the privacy policy and terms.
            </p>
          </div>

          <div className="mt-10 md:mt-14">
            <CookieSection title="Essential session cookies">
              <p>
                The studio admin area and the private client workspace use session cookies issued by the configured
                authentication service. These cookies keep a signed-in user authenticated and protect private pages.
                Blocking them will prevent sign-in.
              </p>
            </CookieSection>
            <CookieSection title="Analytics and advertising cookies">
              <p>
                This website does not set analytics or advertising cookies. No advertising or behavioural tracking cookie
                is asserted by this policy.
              </p>
            </CookieSection>
            <CookieSection title="Browser storage">
              <p>
                The site does not use local browser storage for advertising or behavioural tracking. Animation preferences
                follow your device settings for reduced motion.
              </p>
            </CookieSection>
            <CookieSection title="Managing cookies">
              <p>
                You can remove cookies through your browser settings. Removing session cookies will sign you out of the
                admin area or client workspace. For questions, use the{' '}
                <Link href="/contact" className="h-link">
                  contact page
                </Link>
                {settings.email && (
                  <>
                    {' '}
                    or email{' '}
                    <a href={`mailto:${settings.email}`} className="h-link">
                      {settings.email}
                    </a>
                  </>
                )}
                .
              </p>
            </CookieSection>
          </div>

          <div className="mt-12 border-t border-hearth-line pt-8">
            <Link href="/privacy" className="h-btn h-btn-secondary">
              Read the privacy policy
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
