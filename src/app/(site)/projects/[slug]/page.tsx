import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Github } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { CaseStudyMotion } from '@/components/site/SiteMotion';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectGallery } from '@/components/projects/ProjectGallery';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { getProjectBySlug, getPublishedProjects, getSettings } from '@/lib/data/public';
import { SITE_URL } from '@/lib/env';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata, jsonLd } from '@/lib/seo';
import { formatDate, safeExternalUrl } from '@/lib/utils';

// Only slugs known at build time are valid. This lets the router return the
// prerendered branded 404 with a real 404 status instead of a streamed error
// shell for unknown slugs. New published records require a redeploy/revalidate
// (Tracked as a Phase 2 publishing-automation item.)
export const dynamicParams = false;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

function timestamp(value: string | null | undefined): number {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, project] = await Promise.all([getSettings(), getProjectBySlug(slug)]);
  if (!project) notFound();
  return createMetadata(settings, {
    title: project.seo_title ?? project.title,
    description: project.seo_description ?? project.short_description ?? undefined,
    path: `/projects/${project.slug}`,
    image: publicMediaUrl(project.cover_image, 'project-covers'),
    type: 'article',
  });
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [settings, project, projects] = await Promise.all([
    getSettings(), getProjectBySlug(slug), getPublishedProjects(),
  ]);
  if (!project) notFound();

  const canonical = `${SITE_URL}/projects/${project.slug}`;
  const index = projects.findIndex((item) => item.id === project.id);
  const previous = index > 0 ? projects[index - 1] : null;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : null;
  const categoryId = project.category?.id ?? project.category_id;
  const sameCategory = categoryId
    ? projects.filter((item) => item.id !== project.id && (item.category?.id ?? item.category_id) === categoryId)
    : [];
  const recent = projects
    .filter((item) => item.id !== project.id)
    .slice()
    .sort((a, b) => timestamp(b.published_at ?? b.created_at) - timestamp(a.published_at ?? a.created_at));
  const related = [
    ...sameCategory,
    ...recent.filter((item) => !sameCategory.some((entry) => entry.id === item.id)),
  ].slice(0, 3);

  const cover = publicMediaUrl(project.cover_image, 'project-covers');
  const overview = project.full_description ?? project.short_description;
  const liveUrl = safeExternalUrl(project.live_url);
  const githubUrl = safeExternalUrl(project.github_url);
  const videoLinks = [...new Set([
    project.video_url,
    ...(project.media ?? []).filter((item) => item.media_type === 'video').map((item) => item.url),
  ].map((url) => safeExternalUrl(url)).filter((url): url is string => url !== null))];
  const gallery = project.media ?? [];
  const hasGallery = gallery.some((item) => item.media_type === 'image' && publicMediaUrl(item.url, 'project-gallery'));
  const hasMeta = Boolean(project.client_name || project.completed_on || project.category);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: project.title,
    url: canonical,
    mainEntityOfPage: canonical,
    publisher: { '@type': 'Organization', name: settings.studio_name },
    ...(project.short_description ? { description: project.short_description } : {}),
    ...(cover ? { image: [cover] } : {}),
    ...(project.published_at ? { datePublished: project.published_at } : {}),
    ...(project.updated_at ? { dateModified: project.updated_at } : {}),
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/projects` },
      { '@type': 'ListItem', position: 3, name: project.title, item: canonical },
    ],
  };

  return (
    <div className="site-page" data-page="project-detail">
      <CaseStudyMotion />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd([articleSchema, breadcrumbSchema]) }}
      />

      <section className="relative overflow-hidden border-b border-[color:var(--line)] pb-16 pt-36 md:pb-24 md:pt-44">
        <ApertureField muted className="pointer-events-none absolute -right-[18%] top-24 h-[720px] w-[720px] opacity-40" />
        <div className="shell relative min-w-0">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-9 flex flex-wrap items-center gap-2 text-xs text-ash">
              <Link href="/welcome" className="transition-colors hover:text-bone">Home</Link>
              <span aria-hidden>/</span>
              <Link href="/projects" className="transition-colors hover:text-bone">Projects</Link>
              <span aria-hidden>/</span>
              <span aria-current="page" className="max-w-[16rem] truncate text-mercury-200">{project.title}</span>
            </nav>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="eyebrow mb-7">{project.category?.name ?? 'Case study'}</p>
            <h1 className="max-w-5xl font-display text-display-lg font-medium text-bone">{project.title}</h1>
            {project.short_description && (
              <p className="mt-7 max-w-2xl break-words text-lg leading-relaxed text-mercury-200">{project.short_description}</p>
            )}
          </Reveal>
          {(liveUrl || githubUrl) && (
            <Reveal delay={0.12}>
              <div className="mt-10 flex flex-wrap gap-4">
                {liveUrl && (
                  <Button href={liveUrl} external>
                    View live website <span className="text-xs opacity-70">(external)</span>
                    <span className="sr-only">opens in a new tab</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Button>
                )}
                {githubUrl && (
                  <Button href={githubUrl} external variant="secondary">
                    View on GitHub <span className="text-xs opacity-70">(external)</span>
                    <span className="sr-only">opens in a new tab</span>
                    <Github className="h-4 w-4" aria-hidden />
                  </Button>
                )}
              </div>
            </Reveal>
          )}
          {cover && (
            <Reveal delay={0.18}>
              <div className="relative mt-14 aspect-[16/9] overflow-hidden border border-[color:var(--line)] bg-graphite md:mt-20 md:aspect-[21/9]">
                <img
                  src={cover}
                  alt={`${project.title} project cover`}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {hasMeta && (
        <section className="border-b border-[color:var(--line)] bg-obsidian/40">
          <div className="shell grid gap-8 py-10 sm:grid-cols-3">
            {project.client_name && (
              <div className="min-w-0">
                <p className="mono-label text-[0.68rem] uppercase tracking-[0.2em] text-mercury-500">Client</p>
                <p className="mt-2 break-words text-base text-bone">{project.client_name}</p>
              </div>
            )}
            {project.completed_on && (
              <div className="min-w-0">
                <p className="mono-label text-[0.68rem] uppercase tracking-[0.2em] text-mercury-500">Completed</p>
                <p className="mt-2 text-base text-bone">{formatDate(project.completed_on)}</p>
              </div>
            )}
            {project.category && (
              <div className="min-w-0">
                <p className="mono-label text-[0.68rem] uppercase tracking-[0.2em] text-mercury-500">Category</p>
                <p className="mt-2 break-words text-base text-bone">{project.category.name}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section data-case-chapter="overview" className="border-b border-[color:var(--line)] py-section">
        <div className="shell grid gap-10 lg:grid-cols-[0.45fr_1fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow mb-7">01 / Overview</p>
            <h2 className="font-display text-display-md font-medium text-bone">The brief in context.</h2>
          </Reveal>
          <Reveal delay={0.1} className="min-w-0">
            {overview ? (
              <div className="prose-veya max-w-none"><p>{overview}</p></div>
            ) : (
              <EmptyState
                title="Overview not published"
                description="A written overview for this case study has not been published yet."
              />
            )}
          </Reveal>
        </div>
      </section>

      {(project.objectives || project.challenges) && (
        <section data-case-chapter="discovery" className="border-b border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading eyebrow="02 / Discovery" title={<>Objectives and the <span className="editorial-emphasis">problem.</span></>} />
            </Reveal>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {project.objectives && (
                <Reveal>
                  <article className="h-full border-t border-[color:var(--line)] pt-8">
                    <span className="mono-label text-xs uppercase tracking-[0.2em] text-ember-400">Objectives</span>
                    <div className="prose-veya mt-6 max-w-none"><p>{project.objectives}</p></div>
                  </article>
                </Reveal>
              )}
              {project.challenges && (
                <Reveal delay={0.1}>
                  <article className="h-full border-t border-[color:var(--line)] pt-8">
                    <span className="mono-label text-xs uppercase tracking-[0.2em] text-ember-400">Problem</span>
                    <div className="prose-veya mt-6 max-w-none"><p>{project.challenges}</p></div>
                  </article>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {project.solutions && (
        <section data-case-chapter="approach" className="border-b border-[color:var(--line)] bg-obsidian/40 py-section">
          <div className="shell grid gap-10 lg:grid-cols-[0.45fr_1fr] lg:gap-24">
            <Reveal>
              <p className="eyebrow mb-7">03 / Approach</p>
              <h2 className="font-display text-display-md font-medium text-bone">Strategy and solution.</h2>
            </Reveal>
            <Reveal delay={0.1} className="min-w-0">
              <div className="prose-veya max-w-none"><p>{project.solutions}</p></div>
            </Reveal>
          </div>
        </section>
      )}

      {project.design_approach && (
        <section data-case-chapter="craft" className="border-b border-[color:var(--line)] py-section">
          <div className="shell grid gap-10 lg:grid-cols-[0.45fr_1fr] lg:gap-24">
            <Reveal>
              <p className="eyebrow mb-7">04 / Craft</p>
              <h2 className="font-display text-display-md font-medium text-bone">Design and development.</h2>
            </Reveal>
            <Reveal delay={0.1} className="min-w-0">
              <div className="prose-veya max-w-none"><p>{project.design_approach}</p></div>
            </Reveal>
          </div>
        </section>
      )}

      {project.key_features.length > 0 && (
        <section className="border-b border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="05 / Delivered"
                title={<>Key <span className="editorial-emphasis">features.</span></>}
                description="The functionality recorded in this published case study."
              />
            </Reveal>
            <StaggerGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.key_features.map((feature) => (
                <StaggerItem key={feature} className="h-full">
                  <div className="flex h-full items-start gap-3 border-t border-[color:var(--line)] pt-5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" aria-hidden />
                    <p className="text-sm leading-relaxed text-mercury-200">{feature}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {(project.technologies?.length ?? 0) > 0 && (
        <section data-case-chapter="stack" className="border-b border-[color:var(--line)] bg-obsidian/40 py-section">
          <div className="shell grid gap-8 lg:grid-cols-[0.45fr_1fr] lg:gap-24">
            <Reveal>
              <p className="eyebrow mb-7">06 / Stack</p>
              <h2 className="font-display text-2xl font-medium text-bone">Technologies used.</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="flex flex-wrap gap-3" aria-label={`Technologies used in ${project.title}`}>
                {(project.technologies ?? []).map((technology) => (
                  <li key={technology.id}><Tag className="px-4 py-2 text-sm">{technology.name}</Tag></li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      )}

      {hasGallery && (
        <section className="border-b border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading eyebrow="07 / Visuals" title={<>Project <span className="editorial-emphasis">gallery.</span></>} description="Select an image to open it in full view." />
            </Reveal>
            <Reveal delay={0.1} className="mt-12 min-w-0">
              <ProjectGallery media={gallery} />
            </Reveal>
          </div>
        </section>
      )}

      {videoLinks.length > 0 && (
        <section className="border-b border-[color:var(--line)] bg-obsidian/40 py-section">
          <div className="shell">
            <Reveal>
              <p className="eyebrow mb-7">Video</p>
              <h2 className="font-display text-2xl font-medium text-bone">Watch the project.</h2>
              <p className="mt-5 text-sm text-ash">Videos open on their hosted platform in a new tab.</p>
              <div className="mt-8 flex flex-wrap gap-4">
                {videoLinks.map((url) => (
                  <Button key={url} href={url} external variant="secondary">
                    Watch video <span className="text-xs opacity-70">(external)</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Button>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {project.results && (
        <section data-case-chapter="outcome" className="border-b border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="08 / Results"
                title={<>The <span className="editorial-emphasis">outcome.</span></>}
                description="Reproduced as recorded in the published case study."
              />
              <div className="prose-veya mt-10 max-w-none whitespace-pre-line"><p>{project.results}</p></div>
            </Reveal>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-b border-[color:var(--line)] py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="09 / More work"
                title={<>Related <span className="editorial-emphasis">projects.</span></>}
                description="Other published work in the same category, or the most recent studies."
                action={<Button href="/projects" variant="ghost">All projects <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>}
              />
            </Reveal>
            <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item, itemIndex) => (
                <StaggerItem key={item.id} className="h-full">
                  <ProjectCard project={item} index={itemIndex} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      <nav aria-label="Project navigation" className="py-section">
        <div className="shell grid gap-4 sm:grid-cols-2">
          {previous ? (
            <Link
              href={`/projects/${previous.slug}`}
              className="group flex min-w-0 flex-col gap-3 border-t border-[color:var(--line)] py-6 transition-colors duration-180 hover:border-[color:var(--line-strong)]"
            >
              <span className="mono-label inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-mercury-500">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                Previous project
              </span>
              <span className="break-words font-display text-lg text-bone group-hover:text-ember-200">{previous.title}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link
              href={`/projects/${next.slug}`}
              className="group flex min-w-0 flex-col gap-3 border-t border-[color:var(--line)] py-6 text-right transition-colors duration-180 hover:border-[color:var(--line-strong)]"
            >
              <span className="mono-label inline-flex items-center justify-end gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-mercury-500">
                Next project
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="break-words font-display text-lg text-bone group-hover:text-ember-200">{next.title}</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
