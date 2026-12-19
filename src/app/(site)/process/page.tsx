import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { ProcessMotion } from '@/components/site/SiteMotion';
import { Button } from '@/components/ui/Button';
import { PageIntro, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { getSettings } from '@/lib/data/public';
import { PROCESS_STEPS } from '@/lib/defaults';
import { createMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';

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

  return (
    <div className="site-page" data-page="process">
      <ProcessMotion />
      <PageIntro
        eyebrow="How we work"
        title={<>From first question to <span className="editorial-emphasis">working product</span>.</>}
        description="Seven stages, clear decision points and no mystery about what happens next. This is how the studio moves from an idea to something people can use."
      >
        <Reveal delay={0.1}>
          <div className="mt-9 flex flex-wrap gap-3">
            <Tag className="px-4 py-2 text-sm">Seven stages</Tag>
            <Tag className="px-4 py-2 text-sm">Clear decision points</Tag>
            <Tag className="px-4 py-2 text-sm">Documented handover</Tag>
          </div>
        </Reveal>
      </PageIntro>

      <section className="process-sequence relative overflow-hidden py-section" aria-label="Process steps">
        <div className="grid-noise pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="shell relative">
          <Reveal>
            <SectionHeading
              eyebrow="01 / The sequence"
              title={<>A process <span className="editorial-emphasis">you can see.</span></>}
              description="Each stage has a purpose and an outcome. Where support is agreed, the work continues after launch rather than stopping at delivery."
            />
          </Reveal>

          <div className="relative mt-20">
            <div
              className="process-rail-line pointer-events-none absolute bottom-4 left-[13px] top-3 w-px bg-gradient-to-b from-ember-400/70 via-mercury-300/20 to-transparent lg:bottom-auto lg:left-0 lg:right-0 lg:top-[13px] lg:h-px lg:w-auto lg:bg-gradient-to-r"
              aria-hidden
            />
            <StaggerGroup className="relative grid gap-12 lg:grid-cols-7 lg:gap-3">
              {PROCESS_STEPS.map((step, index) => (
                <StaggerItem key={step.number} className="process-step relative pl-11 lg:pl-0 lg:pt-12">
                  <span
                    className={cn(
                      'absolute left-0 top-0 h-[27px] w-[27px] rounded-full border',
                      index === 0 ? 'border-ember-400 bg-ember-400/20' : 'border-[color:var(--line-strong)] bg-void',
                    )}
                    aria-hidden
                  />
                  <span className="pointer-events-none absolute right-0 top-6 hidden font-display text-6xl leading-none text-bone/[0.035] lg:block" aria-hidden>
                    {step.number}
                  </span>
                  <span className="mono-label block text-xs tracking-[0.2em] text-ember-300">{step.number}</span>
                  <h3 className="mt-6 font-display text-xl text-bone">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ash">{step.description}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      <section className="process-constants border-y border-[color:var(--line)] bg-obsidian/40 py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="02 / What stays constant"
              title={<>No black box, <span className="editorial-emphasis">no guesswork.</span></>}
              description={`Whatever the scope, these are the commitments ${settings.studio_name} brings to every engagement.`}
            />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <Reveal>
              <div className="process-constant h-full border-t border-[color:var(--line)] pt-7">
                <h3 className="font-display text-xl text-bone">Clear decisions</h3>
                <p className="mt-4 text-sm leading-relaxed text-ash">
                  You will know what is being decided at each stage, who needs to weigh in and what happens after your
                  approval.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="process-constant h-full border-t border-[color:var(--line)] pt-7">
                <h3 className="font-display text-xl text-bone">Agreed scope</h3>
                <p className="mt-4 text-sm leading-relaxed text-ash">
                  Deliverables, timelines and responsibilities are defined before work begins, so expectations stay
                  aligned as the project moves.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.16}>
              <div className="process-constant h-full border-t border-[color:var(--line)] pt-7">
                <h3 className="font-display text-xl text-bone">Change handled openly</h3>
                <p className="mt-4 text-sm leading-relaxed text-ash">
                  New information is treated as a deliberate change to the plan, with its impact made visible rather
                  than absorbed silently.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-section">
        <ApertureField muted className="pointer-events-none absolute left-1/2 top-1/2 h-[780px] w-[780px] -translate-x-1/2 -translate-y-1/2 opacity-40" />
        <div className="shell relative text-center">
          <Reveal>
            <p className="eyebrow mx-auto justify-center">03 / Next step</p>
            <h2 className="mx-auto mt-8 max-w-3xl font-display text-display-md font-medium text-bone">
              Ready to start <span className="editorial-emphasis">the conversation?</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ash">
              Tell us where you are and what you want to change. We will help you find the right starting point.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button href="/contact">Discuss a project <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
              <Button href="/services" variant="secondary">Explore services <ArrowRight className="h-4 w-4" aria-hidden /></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
