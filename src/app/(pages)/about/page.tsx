import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { CtaBand, EmptyState, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { getSettings, getTeamMembers } from '@/lib/data/public';
import { ABOUT_VALUES, CAPABILITIES } from '@/lib/defaults';
import { organizationSchema } from '@/lib/hearth-seo';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'About the studio',
    description: settings.description,
    path: '/about',
  });
}

export default async function AboutPage() {
  const [settings, team] = await Promise.all([getSettings(), getTeamMembers()]);

  return (
    <>
      <JsonLd data={organizationSchema(settings)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'About Veyra',
          url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://veyra.co.in'}/about`,
          description: settings.description,
          isPartOf: { '@type': 'WebSite', name: settings.studio_name || 'Veyra', url: process.env.NEXT_PUBLIC_SITE_URL || 'https://veyra.co.in' },
          about: { '@type': 'Organization', name: settings.studio_name || 'Veyra' },
        }}
      />

      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Studio', path: '/about' },
        ]}
        title="A studio shaped by clarity and craft."
        lede={settings.description}
        visual={<ChamberScene variant="hero" shapes={['diamond','knot','orb','ring','icosa']} className="min-h-[320px] md:min-h-[440px]" />}
      >
        <p className="h-small mt-5 max-w-2xl">{settings.tagline}</p>
      </PageHeader>

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:items-center">
          <h2 className="h-display-md max-w-xl">
            Strategy, design and engineering, kept in one conversation.
          </h2>
          <div>
            <div className="h-prose">
            <p>{settings.description}</p>
            <p>
              Every engagement starts with the real problem: the audience, the constraints and the decision the work
              needs to support. From there, we make a small number of deliberate choices and carry them through to
              production.
            </p>
            <p>
              We keep the team involved in the details, document the decisions that matter and hand over work that the
              people using it can understand and maintain.
            </p>
            </div>
            <div className="mt-8 overflow-hidden rounded-[2px] border border-hearth-line bg-[#070b0b]">
              <ChamberScene variant="panel" shapes={['octa','diamond','ring','shard']} className="min-h-[260px]" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-24">
        <div className="h-shell grid gap-10 lg:grid-cols-2 lg:gap-16">
          <article>
            <h2 className="h-display-sm">Digital products that stay understandable as they grow.</h2>
            <p className="h-body mt-5 max-w-lg">
              We want the work we put into the world to feel considered: clear to use, fast to load and straightforward
              to change. That means treating structure, accessibility and performance as part of the idea rather than
              cleanup after it.
            </p>
          </article>
          <article>
            <h2 className="h-display-sm">Turning an unclear brief into something that works.</h2>
            <p className="h-body mt-5 max-w-lg">
              Our job is to reduce uncertainty. We ask the questions that expose hidden assumptions, define a practical
              path and build the product so the next step is obvious to everyone involved.
            </p>
          </article>
        </div>
      </section>

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell">
          <div className="max-w-2xl">
            <h2 className="h-display-md">The values behind the work.</h2>
            <p className="h-body mt-4">
              Four commitments that shape how decisions get made, from the first conversation to the final handover.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {ABOUT_VALUES.map((value, index) => (
              <article key={value.title} className="h-card p-6 md:p-8">
                <span className="h-num text-lg">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-4 font-hearth-display text-xl text-hearth-ink">{value.title}</h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-hearth-muted">{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-24">
        <div className="h-shell">
          <div className="max-w-2xl">
            <h2 className="h-display-md">Two disciplines, one process.</h2>
            <p className="h-body mt-4">
              Creative direction and engineering decisions are made together, so what is designed can be built, measured
              and maintained.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <article className="h-card p-6 md:p-8">
              <h3 className="h-label">Creative approach</h3>
              <p className="mt-1 font-hearth-display text-2xl text-hearth-ink">Design that explains itself.</p>
              <p className="mt-4 text-sm leading-relaxed text-hearth-muted">
                We map journeys and information before choosing a visual direction. Motion, typography and colour are
                used to make meaning clearer, and every interface is tested against the tasks people actually need to
                complete.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-hearth-ink-2">
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  Research and information architecture
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  Design systems and prototypes
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  Accessible interaction and motion
                </li>
              </ul>
            </article>
            <article className="h-card p-6 md:p-8">
              <h3 className="h-label">Technical approach</h3>
              <p className="mt-1 font-hearth-display text-2xl text-hearth-ink">Engineering with a long view.</p>
              <p className="mt-4 text-sm leading-relaxed text-hearth-muted">
                We choose mature, well-supported tools and keep the stack as small as the problem allows. Data models,
                access control and deployment are designed with the same care as the interface, so the product stays
                secure and easy to hand over.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-hearth-ink-2">
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  Clear structure and useful documentation
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  Testing across real devices and browsers
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  Repeatable builds and production checks
                </li>
              </ul>
            </article>
          </div>

          <div className="mt-12">
            <h3 className="h-label">Capabilities</h3>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {CAPABILITIES.map((name) => (
                <li key={name} className="h-tag px-3.5 py-2 text-sm">
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-hearth-muted">
              Have a platform already in place? We can work within it, document the integration and leave the system
              better than we found it.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="h-display-md">The people behind the work.</h2>
              <p className="h-body mt-4">
                Profiles are published only with each person&apos;s consent and with details they have approved.
              </p>
            </div>
            <Link href="/team" className="h-btn h-btn-ghost h-btn-sm shrink-0">
              Meet the team
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {team.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((member) => (
                <article key={member.id} className="h-card flex h-full flex-col p-6">
                  <h3 className="font-hearth-display text-xl text-hearth-ink">{member.full_name}</h3>
                  <p className="mt-1.5 text-sm text-hearth-clay-2">{member.role}</p>
                  {member.bio && <p className="mt-4 text-sm leading-relaxed text-hearth-muted">{member.bio}</p>}
                  {member.skills.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Skills for ${member.full_name}`}>
                      {member.skills.slice(0, 6).map((skill) => (
                        <li key={skill} className="h-tag">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={`/team/${member.slug}`}
                    className="mt-auto inline-flex items-center gap-2 pt-6 text-sm text-hearth-clay-2"
                  >
                    View profile
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                title="Team profiles are pending"
                description="Real profiles will appear here once they are published with the person's consent. In the meantime, you can contact the studio directly."
                action={
                  <Link href="/contact" className="h-btn h-btn-secondary">
                    Talk to the studio
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </section>

      <CtaBand
        settings={settings}
        title="Tell us what you are building."
        primary={{ href: '/contact', label: 'Start a conversation' }}
        secondary={{ href: '/services', label: 'Explore services' }}
      />
    </>
  );
}
