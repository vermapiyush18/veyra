import Link from 'next/link';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { ApertureField, SignalRing } from '@/components/design/Aperture';
import { SectionLabel } from '@/components/design/Editorial';
import { MediaFrame } from '@/components/design/MediaFrame';
import { Reveal } from '@/components/motion/Reveal';
import { InstrumentStage } from '@/components/three/InstrumentStage';
import { TeamCards } from '@/components/team/TeamCards';
import { Button } from '@/components/ui/Button';
import { getPublishedProjects, getPublishedServices, getSettings, getTeamMembers } from '@/lib/data/public';
import { PROCESS_STEPS } from '@/lib/defaults';
import { SITE_URL } from '@/lib/env';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata, jsonLd } from '@/lib/seo';
import { safeExternalUrl } from '@/lib/utils';
import styles from '@/components/home/home.module.css';

const CAPABILITIES = [
  {
    number: '01',
    title: 'Strategy',
    copy: 'Positioning, product direction and the decisions that give the work a clear centre before anything is built.',
    meta: 'Direction / Scope / Positioning',
  },
  {
    number: '02',
    title: 'Design',
    copy: 'Interface, identity and interaction shaped as one system — legible, deliberate and built to be used.',
    meta: 'Interface / Identity / Interaction',
  },
  {
    number: '03',
    title: 'Engineering',
    copy: 'Accessible, fast and maintainable products with the architecture to hold together in production.',
    meta: 'Web / Product / Platform',
  },
  {
    number: '04',
    title: 'Intelligence',
    copy: 'Applied AI and automation that reduce effort, sharpen decisions and earn their place in the product.',
    meta: 'AI / Automation / Systems',
  },
] as const;

const INSTRUMENT_NOTES = [
  {
    title: 'Layered aperture',
    copy: 'Offset plates and counter-rotating shutters expose a different depth from every angle.',
  },
  {
    title: 'Autonomous field',
    copy: 'The sculpture drifts on its own. The viewing angle follows the pointer gently, and only inside its frame.',
  },
  {
    title: 'Persistent view',
    copy: 'The stage stays with you as these notes pass. Scrolling remains entirely your own.',
  },
] as const;

function yearOf(value: string | null | undefined): number | null {
  if (!value) return null;
  const year = new Date(value).getFullYear();
  return Number.isFinite(year) ? year : null;
}

function ChapterHead({
  index,
  label,
  title,
  lead,
  action,
}: {
  index: string;
  label: string;
  title: ReactNode;
  lead: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <SectionLabel>
          {index} / {label}
        </SectionLabel>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <p className={styles.sectionLead}>{lead}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, { path: '/home' });
}

export default async function HomePage() {
  const [settings, projects, services, team] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getPublishedServices(),
    getTeamMembers(),
  ]);

  const featured = projects.filter((project) => project.featured).slice(0, 3);
  const shownProjects = featured.length ? featured : projects.slice(0, 3);
  const teamPreview = team.slice(0, 4);

  const primary = shownProjects[0];
  const restProjects = shownProjects.slice(1);
  const cover = primary ? publicMediaUrl(primary.thumbnail || primary.cover_image, 'project-covers') : null;
  const liveUrl = primary ? safeExternalUrl(primary.live_url) : null;
  const features = primary ? (primary.key_features ?? []).slice(0, 4) : [];
  const workMeta = primary
    ? [primary.category?.name, yearOf(primary.completed_on)].filter(Boolean).join(' / ')
    : '';

  const socialProfiles = [
    settings.social_linkedin,
    settings.social_instagram,
    settings.social_github,
    settings.social_x,
  ].filter((value): value is string => Boolean(value));

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': ['Organization', 'ProfessionalService'],
      '@id': `${SITE_URL}/#organization`,
      name: settings.studio_name || 'Veyra Studio',
      alternateName: ['Veyra', 'Veyra Studio', 'Veyra Studio by Jashan and Piyush'],
      description: settings.seo_description || settings.description,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      image: `${SITE_URL}/og-veyra.png`,
      slogan: settings.tagline || undefined,
      ...(settings.email ? { email: settings.email } : {}),
      ...(settings.phone ? { telephone: settings.phone } : {}),
      ...(settings.address ? { address: { '@type': 'PostalAddress', streetAddress: settings.address } } : {}),
      founder: [
        { '@type': 'Person', name: 'Jashan' },
        { '@type': 'Person', name: 'Piyush' },
      ],
      ...(socialProfiles.length ? { sameAs: socialProfiles } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: settings.studio_name || 'Veyra Studio',
      alternateName: ['Veyra', 'Veyra Studio'],
      url: SITE_URL,
      description: settings.seo_description || settings.description,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: settings.seo_title || `${settings.studio_name || 'Veyra Studio'} — Creative digital studio`,
      description: settings.seo_description || settings.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      primaryImageOfPage: `${SITE_URL}/og-veyra.png`,
      inLanguage: 'en-IN',
    },
  ];

  return (
    <div className={styles.home}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      {/* 01 / The instrument */}
      <section className={styles.hero}>
        <div className={styles.heroAtmosphere} aria-hidden />
        <div className={styles.heroGrid} aria-hidden />
        <ApertureField muted className={styles.heroContour} />
        <div className={styles.heroVignette} aria-hidden />

        <div className="shell relative pb-16 pt-12 md:pt-16 lg:pb-20">
          <Reveal immediate>
            <div className={styles.heroRail}>
              <SectionLabel>The instrument / 01</SectionLabel>
              <span className={styles.railMeta}>Studio / 2026</span>
            </div>
          </Reveal>

          <div className={`${styles.heroLayout} mt-10`}>
            <div className={`${styles.heroCopy} relative z-10`}>
              <Reveal delay={0.08} immediate>
                <h1 className={styles.heroTitle}>
                  We engineer
                  <br />
                  what comes <span className="editorial-emphasis">next.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.16} immediate>
                <p className={styles.heroLead}>
                  VEYRA STUDIO designs and engineers digital products, intelligent systems and immersive experiences
                  for organisations that demand clarity, craft and precision.
                </p>
              </Reveal>

              <Reveal delay={0.24} immediate>
                <div className={styles.heroActions}>
                  <Button href="/projects">
                    Explore our work <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button href="/contact" variant="secondary">
                    Start a project <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={0.32} immediate>
                <div className={styles.capabilityIndex}>
                  {CAPABILITIES.map((capability) => (
                    <div key={capability.title} className={styles.capabilityIndexItem}>
                      <span className={styles.capabilityIndexNumber}>{capability.number}</span>
                      <span className={styles.capabilityIndexTitle}>{capability.title}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.4} immediate>
                <a href="#capabilities" className={styles.heroCue}>
                  Scroll to explore <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                </a>
              </Reveal>
            </div>

            {/* The protected instrument. Its dimensions and behaviour are unchanged. */}
            <div className={styles.stageCell}>
              <div className={styles.stickyStage}>
                <div className={styles.stageShell}>
                  <div className={styles.chamberGlow} aria-hidden />
                  <div className={styles.chamber} aria-hidden>
                    <span className={`${styles.chamberCorner} ${styles.chamberCornerTopLeft}`} />
                    <span className={`${styles.chamberCorner} ${styles.chamberCornerTopRight}`} />
                    <span className={`${styles.chamberCorner} ${styles.chamberCornerBottomLeft}`} />
                    <span className={`${styles.chamberCorner} ${styles.chamberCornerBottomRight}`} />
                  </div>
                  <div className={styles.chamberFrame} aria-hidden />
                  <div className={styles.chamberGeometry} aria-hidden>
                    <svg viewBox="0 0 600 600" className={styles.chamberGeometrySvg} fill="none">
                      <g className={styles.ambientArc}>
                        <ellipse
                          cx="300"
                          cy="300"
                          rx="286"
                          ry="168"
                          stroke="currentColor"
                          strokeWidth="0.8"
                          strokeDasharray="2 10"
                          opacity="0.55"
                        />
                        <ellipse cx="300" cy="300" rx="238" ry="140" stroke="currentColor" strokeWidth="0.6" opacity="0.3" />
                      </g>
                      <circle cx="300" cy="300" r="190" stroke="currentColor" strokeWidth="0.5" opacity="0.18" />
                      <line x1="300" y1="38" x2="300" y2="562" stroke="currentColor" strokeWidth="0.5" opacity="0.14" />
                      <circle cx="300" cy="108" r="2.5" fill="#20b89a" opacity="0.75" />
                    </svg>
                  </div>
                  <div className={styles.chamberShelf} aria-hidden />
                  <div className={styles.chamberShelfGlow} aria-hidden />
                  <div className={styles.stageAspect}>
                    <InstrumentStage className="h-full w-full" />
                    <div className={styles.stageFade} aria-hidden />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.heroBottom}>
              <a href="#instrument-study" className={styles.heroBottomLink}>
                Instrument study <ArrowDown className="h-3.5 w-3.5" aria-hidden />
              </a>
              <div className={styles.heroBottomMeta}>
                <span>Independent digital studio</span>
                <span className={styles.heroBottomDot} aria-hidden />
                <span>Strategy / Design / Engineering / Intelligence</span>
              </div>
            </div>

            <div id="instrument-study" className={`${styles.study} mt-16 scroll-mt-24`}>
              <SectionLabel>Instrument study / 01—03</SectionLabel>
              <div className={styles.studyList}>
                {INSTRUMENT_NOTES.map((note, index) => (
                  <div key={note.title} className={styles.studyItem}>
                    <span className={styles.studyNode} aria-hidden />
                    <span className={styles.studyNumber}>0{index + 1}</span>
                    <div>
                      <h3 className={styles.studyTitle}>{note.title}</h3>
                      <p className={styles.studyCopy}>{note.copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / Studio capabilities */}
      <section
        id="capabilities"
        className="relative scroll-mt-24 overflow-hidden border-y border-[color:var(--line)] bg-obsidian py-section"
      >
        <div className={styles.capabilityAtmosphere} aria-hidden />
        <div className="shell relative">
          <Reveal>
            <ChapterHead
              index="02"
              label="Studio capabilities"
              title={
                <>
                  Four disciplines.
                  <br />
                  <span className="editorial-emphasis">One instrument.</span>
                </>
              }
              lead="Strategy, design, engineering and intelligence are not separate departments. They are four ways of looking at the same problem."
              action={
                <Button href="/services" variant="ghost">
                  Services index <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          <div className="mt-12">
            {CAPABILITIES.map((capability, index) => (
              <Reveal key={capability.title} delay={index * 0.04}>
                <div className={styles.capabilityRow}>
                  <span className={styles.capabilityNumber}>{capability.number}</span>
                  <div>
                    <h3 className={styles.capabilityTitle}>{capability.title}</h3>
                    <p className={styles.capabilityCopy}>{capability.copy}</p>
                    <span className={styles.capabilityMeta}>{capability.meta}</span>
                  </div>
                  <span className={`${styles.capabilityGlyph} hidden sm:block`} aria-hidden>
                    <SignalRing className={styles.signalGlyph} />
                  </span>
                </div>
              </Reveal>
            ))}
          </div>

          <div className={styles.capabilityFooter}>
            <span>04 disciplines / one connected studio</span>
            <Link href="/services" className={styles.heroBottomLink}>
              Explore the service index <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* 03 / Selected work */}
      <section className="relative overflow-hidden py-section">
        <div className={styles.workAtmosphere} aria-hidden />
        <div className="shell relative">
          <Reveal>
            <ChapterHead
              index="03"
              label="Selected work"
              title={
                <>
                  Work that solves
                  <br />a <span className="editorial-emphasis">real problem.</span>
                </>
              }
              lead="A focused selection of published projects. Every case study explains the brief, the decisions and the outcome."
              action={
                <Button href="/projects" variant="ghost">
                  View all projects <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          {primary ? (
            <div className="mt-12">
              <Reveal>
                <div className={styles.workFeature}>
                  <Link
                    href={`/projects/${primary.slug}`}
                    className={`${styles.workPlate} group`}
                    aria-label={`View case study: ${primary.title}`}
                  >
                    <MediaFrame
                      src={cover}
                      alt={`${primary.title} preview`}
                      aspect="16 / 11"
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      fallbackLabel={primary.title}
                      imageClassName="transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.03]"
                    />
                    <span className={styles.workPlateLabel}>{primary.category?.name ?? 'Case study'}</span>
                    <span className={styles.workPlateAction}>
                      View case study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>

                  <div className={styles.workBody}>
                    <div>
                      <p className={styles.workMeta}>{workMeta || 'Published project'}</p>
                      <h3 className={styles.workTitle}>
                        <Link href={`/projects/${primary.slug}`} className="link-editorial">
                          {primary.title}
                        </Link>
                      </h3>
                      {primary.short_description && <p className={styles.workCopy}>{primary.short_description}</p>}
                      {features.length > 0 && (
                        <div className={styles.workFeatures}>
                          {features.map((feature, index) => (
                            <span key={`${feature}-${index}`} className={styles.workFeatureItem}>
                              <span className={styles.workFeatureDot} aria-hidden />
                              {feature}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className={styles.workActions}>
                        <Button href={`/projects/${primary.slug}`} variant="secondary">
                          Read the case study <ArrowUpRight className="h-4 w-4" aria-hidden />
                        </Button>
                        {liveUrl && (
                          <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={styles.workLiveLink}>
                            Live site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        )}
                      </div>
                      <div className={styles.workNote}>
                        <p className={styles.workNoteLabel}>Published project</p>
                        <p className={styles.workNoteCopy}>
                          Every case study explains the brief, the decisions and the outcome.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              {restProjects.length > 0 && (
                <div className={`${styles.workIndex} mt-16`}>
                  {restProjects.map((project, index) => {
                    const meta = [project.category?.name, yearOf(project.completed_on)].filter(Boolean).join(' / ');
                    return (
                      <Link key={project.id} href={`/projects/${project.slug}`} className={styles.workIndexRow}>
                        <span className={styles.workIndexNumber}>{String(index + 2).padStart(2, '0')}</span>
                        <span>
                          <span className={styles.workIndexTitle}>{project.title}</span>
                          <span className={styles.workIndexMeta}>{meta || 'Case study'}</span>
                        </span>
                        <ArrowUpRight className={styles.workIndexArrow} aria-hidden />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <Reveal className="mt-12">
              <div className={styles.workEmpty}>
                <span className={styles.workEmptyNumber} aria-hidden>
                  —
                </span>
                <div>
                  <h3 className={styles.workEmptyTitle}>Selected work is being prepared</h3>
                  <p className={styles.workEmptyCopy}>
                    Case studies will appear here once the studio publishes them. In the meantime, we can discuss what
                    your project needs directly.
                  </p>
                  <div className="mt-7">
                    <Button href="/contact" variant="secondary">
                      Discuss a project
                    </Button>
                  </div>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* 04 / The philosophy */}
      <section
        id="philosophy"
        className="relative scroll-mt-24 border-y border-[color:var(--line)] bg-obsidian py-section"
      >
        <div className={styles.philosophyGlow} aria-hidden />
        <div className="shell relative">
          <div className="grid gap-12 lg:grid-cols-[0.62fr_1.38fr] lg:gap-24">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Reveal>
                <SectionLabel>04 / The philosophy</SectionLabel>
              </Reveal>
              <Reveal delay={0.06}>
                <p className={styles.philosophyQuote}>Built with the patience of an instrument maker.</p>
                <p className="mt-8 max-w-[18rem] text-sm leading-[1.75] text-ash">
                  VEYRA is a studio for ideas that need to become real. We bring imagination, intelligent systems and
                  engineering into the same room.
                </p>
                <div className="mt-8 h-px w-16 bg-ember-400/70" aria-hidden />
                <p className={styles.philosophyNote}>Technology with intention / Craft with consequence</p>
              </Reveal>
            </div>

            <div>
              <Reveal>
                <h2 className={styles.sectionTitle}>
                  Technology with <span className="editorial-emphasis">intention.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-8 grid gap-8 text-[0.98rem] leading-[1.75] text-ash md:grid-cols-2 md:gap-10">
                  <p>
                    We design and engineer digital products, websites and intelligent systems for organisations that
                    need clarity, craft and reliable engineering. Strategy, interface and code stay connected from the
                    first sketch to production.
                  </p>
                  <p>
                    Every engagement begins with the real problem: the audience, the constraints and the decision the
                    work needs to support. From there, we make a small number of deliberate choices and execute them
                    well.
                  </p>
                </div>
                <Link href="/about" className={`${styles.heroBottomLink} mt-9`}>
                  Inside the studio <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>

                <div className={styles.principleGrid}>
                  <div className={styles.principleCell}>
                    <span className={styles.principleNumber}>01</span>
                    <h3 className={styles.principleTitle}>Instrument</h3>
                    <p className={styles.principleCopy}>
                      We treat the interface as an instrument: calibrated, legible and purposeful.
                    </p>
                  </div>
                  <div className={styles.principleCell}>
                    <span className={styles.principleNumber}>02</span>
                    <h3 className={styles.principleTitle}>Interface</h3>
                    <p className={styles.principleCopy}>
                      Every surface earns its place. Nothing decorative survives without a job.
                    </p>
                  </div>
                  <div className={styles.principleCell}>
                    <span className={styles.principleNumber}>03</span>
                    <h3 className={styles.principleTitle}>Intelligence</h3>
                    <p className={styles.principleCopy}>
                      Systems should reduce effort, not add noise. Intelligence belongs inside the product.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 05 / Services */}
      <section className="relative overflow-hidden py-section">
        <div className={styles.servicesAtmosphere} aria-hidden />
        <div className="shell relative">
          <Reveal>
            <ChapterHead
              index="05"
              label="Services"
              title={
                <>
                  A connected practice,
                  <br />
                  <span className="editorial-emphasis">not a menu.</span>
                </>
              }
              lead="Strategy, design, engineering and intelligence are delivered as one system. The full service index explains how each engagement is shaped."
              action={
                <Button href="/services" variant="secondary">
                  Explore all services <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          {services.length > 0 ? (
            <div className={`${styles.serviceGrid} mt-12`}>
              {services.map((service, index) => (
                <Link key={service.id} href={`/services/${service.slug}`} className={styles.serviceLink}>
                  <span className={styles.serviceNumber}>{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    <span className={styles.serviceName}>{service.name}</span>
                    <span className={styles.serviceCategory}>{service.category}</span>
                    {service.short_description && (
                      <span className="mt-1.5 block max-w-md text-xs leading-relaxed text-ash">
                        {service.short_description}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight className={styles.serviceArrow} aria-hidden />
                </Link>
              ))}
            </div>
          ) : (
            <div className={`${styles.servicesEmpty} mt-12`}>
              <h3 className={styles.workEmptyTitle}>Services are being prepared</h3>
              <p className={styles.workEmptyCopy}>
                Service detail will appear here when the studio publishes it. You can still discuss the work directly.
              </p>
              <div className="mt-7">
                <Button href="/contact" variant="secondary">
                  Start a conversation
                </Button>
              </div>
            </div>
          )}

          <div className={styles.serviceFooter}>
            <span>{String(services.length).padStart(2, '0')} published services</span>
            <Link href="/services" className={styles.heroBottomLink}>
              Full service index <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* 06 / Process */}
      <section className="relative overflow-hidden border-y border-[color:var(--line)] bg-obsidian py-section">
        <div className="shell relative">
          <Reveal>
            <ChapterHead
              index="06"
              label="Process"
              title={
                <>
                  A process <span className="editorial-emphasis">you can see.</span>
                </>
              }
              lead="Five connected stages carry an idea from first question to a system that is ready to evolve."
              action={
                <Button href="/process" variant="ghost">
                  See the full process <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          <Reveal className="mt-16">
            <div className={styles.process}>
              <div className={styles.processLine} aria-hidden />
              <div className={styles.processGrid}>
                {PROCESS_STEPS.slice(0, 5).map((step) => (
                  <div key={step.number} className={styles.processStep}>
                    <span className={styles.processNode} aria-hidden>
                      <span className={styles.processNodeCore} />
                    </span>
                    <p className={styles.processNumber}>{step.number}</p>
                    <h3 className={styles.processTitle}>{step.title}</h3>
                    <p className={styles.processCopy}>{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className={styles.processFooter}>
            <p>
              Five stages shown from a seven-stage practice. The full sequence covers discovery through launch and
              support.
            </p>
            <Link href="/process" className={styles.heroBottomLink}>
              View the process <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* 07 / The people */}
      <section className="relative overflow-hidden py-section">
        <div className={styles.peopleAtmosphere} aria-hidden />
        <div className="shell relative">
          <Reveal>
            <ChapterHead
              index="07"
              label="The people"
              title={
                <>
                  The people <span className="editorial-emphasis">behind the work.</span>
                </>
              }
              lead="Profiles appear only with the consent of the person shown. Published portraits and interactive 3D profiles live on the team page."
              action={
                <Button href="/team" variant="ghost">
                  Meet the studio <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
          </Reveal>

          {teamPreview.length > 0 ? (
            <Reveal className="mt-12">
              <TeamCards members={teamPreview} />
            </Reveal>
          ) : (
            <Reveal className="mt-12">
              <div className={styles.peopleEmpty}>
                <div>
                  <p className={styles.peopleEmptyLabel}>Studio index / Awaiting publication</p>
                  <h3 className={styles.peopleEmptyTitle}>The team index is being prepared</h3>
                  <p className={styles.peopleEmptyCopy}>
                    Real profiles will appear here once the people involved approve and publish them. The studio can be
                    contacted directly in the meantime.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button href="/contact" variant="secondary">
                    Contact the studio
                  </Button>
                  <Button href="/team" variant="ghost">
                    Visit the team page <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* 08 / Start something */}
      <section className="relative overflow-hidden border-t border-[color:var(--line)] py-section">
        <div className={styles.finaleAtmosphere} aria-hidden />
        <div className={styles.finaleGrid} aria-hidden />
        <ApertureField
          muted
          className="pointer-events-none absolute left-1/2 top-1/2 h-[820px] w-[820px] -translate-x-1/2 -translate-y-1/2 opacity-25"
        />

        <div className="shell relative">
          <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-20">
            <Reveal>
              <SectionLabel>08 / Start something</SectionLabel>
              <h2 className={styles.finaleTitle}>
                Have something <span className="editorial-emphasis">meaningful</span> in mind?
              </h2>
              <p className={styles.finaleLead}>Let&apos;s turn a clear ambition into something exceptional.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href="/contact">
                  Start a project <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Button>
                <Button href="/services" variant="secondary">
                  Explore services
                </Button>
              </div>
              <div className={`${styles.heroBottomMeta} mt-10 border-t border-[color:var(--line)] pt-5`}>
                <span>Website</span>
                <span className={styles.heroBottomDot} aria-hidden />
                <span>Application</span>
                <span className={styles.heroBottomDot} aria-hidden />
                <span>Intelligent system</span>
                <span className={styles.heroBottomDot} aria-hidden />
                <span>Digital product</span>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className={styles.briefingPanel}>
                <span className={`${styles.briefingCorner} ${styles.briefingCornerTopLeft}`} aria-hidden />
                <span className={`${styles.briefingCorner} ${styles.briefingCornerTopRight}`} aria-hidden />
                <span className={`${styles.briefingCorner} ${styles.briefingCornerBottomLeft}`} aria-hidden />
                <span className={`${styles.briefingCorner} ${styles.briefingCornerBottomRight}`} aria-hidden />

                <div className={styles.briefingTop}>
                  <span className={styles.briefingLabel}>Project briefing / 04 disciplines</span>
                  <span className={styles.briefingSignal} aria-hidden />
                </div>

                <div className={styles.briefingList}>
                  {CAPABILITIES.map((capability) => (
                    <div key={capability.title} className={styles.briefingRow}>
                      <span className={styles.briefingNumber}>{capability.number}</span>
                      <span className={styles.briefingName}>{capability.title}</span>
                    </div>
                  ))}
                </div>

                <p className={styles.briefingCopy}>
                  Tell us what needs to change, who it is for and what success looks like. We will respond with a clear
                  next step.
                </p>

                <div className={styles.briefingFooter}>
                  <span className={styles.briefingMeta}>{settings.studio_name} / Direct studio contact</span>
                  <Link href="/contact" className={styles.briefingLink}>
                    Open contact <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
                {settings.email && (
                  <a href={`mailto:${settings.email}`} className={styles.briefingMail}>
                    {settings.email}
                  </a>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
