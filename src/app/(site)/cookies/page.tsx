import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { LegalMotion } from '@/components/site/SiteMotion';
import { Button } from '@/components/ui/Button';
import { PageIntro } from '@/components/ui/SectionHeading';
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
    <Reveal className="border-t border-[color:var(--line)] py-12 md:py-14">
      <section>
        <h2 className="font-display text-2xl font-medium text-bone md:text-3xl">{title}</h2>
        <div className="prose-veya mt-6 max-w-3xl">{children}</div>
      </section>
    </Reveal>
  );
}

export default async function CookiesPage() {
  const settings = await getSettings();
  return (
    <div className="site-page" data-page="cookies">
      <LegalMotion tone="cookies" />
      <PageIntro
        eyebrow="Legal"
        title="Cookie policy"
        description="A plain-language explanation of the cookies used by this website and its private workspaces."
      />
      <div className="shell pb-section pt-14 md:pt-20">
        <Reveal>
          <div role="note" className="surface-card border-ember-400/25 p-6 md:p-8">
            <p className="text-sm leading-relaxed text-mercury-200">
              This policy should be reviewed by the studio operator before launch, alongside the privacy policy and terms.
            </p>
          </div>
        </Reveal>
        <div className="legal-body mt-10 md:mt-14" data-legal-body>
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
              admin area or client workspace. For questions, use the <Link href="/contact">contact page</Link>
              {settings.email && <> or email <a href={`mailto:${settings.email}`}>{settings.email}</a></>}.
            </p>
          </CookieSection>
        </div>
        <Reveal className="mt-12">
          <Button href="/privacy" variant="secondary">Read the privacy policy <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
        </Reveal>
      </div>
    </div>
  );
}
