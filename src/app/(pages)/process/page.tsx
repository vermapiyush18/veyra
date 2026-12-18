import type { Metadata } from 'next';
import { JsonLd } from '@/components/hearth/JsonLd';
import { CtaBand, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { getSettings } from '@/lib/data/public';
import { PROCESS_STEPS } from '@/lib/defaults';
import { absoluteUrl } from '@/lib/hearth-seo';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Our process',
    description: 'A clear seven-stage process from discovery and strategy through launch and support.',
    path: '/process',
  });
}

export default async function ProcessPage() {
  const settings = await getSettings();

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How VEYRA STUDIO moves a project from first question to working product',
    description:
      'Seven stages, clear decision points and no mystery about what happens next. This is how the studio moves from an idea to something people can use.',
    step: PROCESS_STEPS.map((step) => ({
      '@type': 'HowToStep',
      position: Number(step.number),
      name: step.title,
      text: step.description,
      url: `${absoluteUrl('/process')}#step-${step.number}`,
    })),
  };

  return (
    <>
      <JsonLd data={howToSchema} />

      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Process', path: '/process' },
        ]}
        title="From first question to working product."
        lede="Seven stages, clear decision points and no mystery about what happens next. This is how the studio moves from an idea to something people can use."
        visual={<ChamberScene variant="hero" shapes={['ring','diamond','knot','shard']} className="min-h-[280px] md:min-h-[400px]" />}
      >
        <ul className="mt-7 flex flex-wrap gap-2.5">
          <li className="h-tag px-3.5 py-2 text-sm">Seven stages</li>
          <li className="h-tag px-3.5 py-2 text-sm">Clear decision points</li>
          <li className="h-tag px-3.5 py-2 text-sm">Documented handover</li>
        </ul>
      </PageHeader>

      <section className="border-b border-hearth-line py-16 md:py-24" aria-label="Process steps">
        <div className="h-shell">
          <div className="max-w-2xl">
            <h2 className="h-display-md">A process you can see.</h2>
            <p className="h-body mt-4">
              Each stage has a purpose and an outcome. Where support is agreed, the work continues after launch rather
              than stopping at delivery.
            </p>
          </div>

          <ol className="mt-12">
            {PROCESS_STEPS.map((step) => (
              <li
                key={step.number}
                id={`step-${step.number}`}
                className="grid gap-3 border-t border-hearth-line py-7 md:grid-cols-[4rem_0.55fr_1fr] md:gap-8"
              >
                <span className="h-num text-xl leading-none">{step.number}</span>
                <h3 className="font-hearth-display text-xl leading-snug text-hearth-ink">{step.title}</h3>
                <p className="max-w-2xl text-sm leading-relaxed text-hearth-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-24">
        <div className="h-shell">
          <div className="max-w-2xl">
            <h2 className="h-display-md">No black box, no guesswork.</h2>
            <p className="h-body mt-4">
              Whatever the scope, these are the commitments {settings.studio_name} brings to every engagement.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <article className="h-card p-6 md:p-7">
              <h3 className="font-hearth-display text-xl text-hearth-ink">Clear decisions</h3>
              <p className="mt-3 text-sm leading-relaxed text-hearth-muted">
                You will know what is being decided at each stage, who needs to weigh in and what happens after your
                approval.
              </p>
            </article>
            <article className="h-card p-6 md:p-7">
              <h3 className="font-hearth-display text-xl text-hearth-ink">Agreed scope</h3>
              <p className="mt-3 text-sm leading-relaxed text-hearth-muted">
                Deliverables, timelines and responsibilities are defined before work begins, so expectations stay
                aligned as the project moves.
              </p>
            </article>
            <article className="h-card p-6 md:p-7">
              <h3 className="font-hearth-display text-xl text-hearth-ink">Change handled openly</h3>
              <p className="mt-3 text-sm leading-relaxed text-hearth-muted">
                New information is treated as a deliberate change to the plan, with its impact made visible rather than
                absorbed silently.
              </p>
            </article>
          </div>
        </div>
      </section>

      <CtaBand
        settings={settings}
        title="Ready to start the conversation?"
        description="Tell us where you are and what you want to change. We will help you find the right starting point."
        primary={{ href: '/contact', label: 'Discuss a project' }}
        secondary={{ href: '/services', label: 'Explore services' }}
      />
    </>
  );
}
