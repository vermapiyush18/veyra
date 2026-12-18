import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Github } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { Media } from '@/components/hearth/Media';
import { Breadcrumbs, CtaBand, EmptyState } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectGallery } from '@/components/projects/ProjectGallery';
import { getProjectBySlug, getPublishedProjects, getSettings } from '@/lib/data/public';
import { articleSchema, breadcrumbList } from '@/lib/hearth-seo';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata } from '@/lib/seo';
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
    getSettings(),
    getProjectBySlug(slug),
    getPublishedProjects(),
  ]);
  if (!project) notFound();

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
  const videoLinks = [
    ...new Set(
      [
        project.video_url,
        ...(project.media ?? []).filter((item) => item.media_type === 'video').map((item) => item.url),
      ]
        .map((url) => safeExternalUrl(url))
        .filter((url): url is string => url !== null),
    ),
  ];
  const gallery = project.media ?? [];
  const hasGallery = gallery.some((item) => item.media_type === 'image' && publicMediaUrl(item.url, 'project-gallery'));
  const hasMeta = Boolean(project.client_name || project.completed_on || project.category);

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Work', path: '/projects' },
    { name: project.title, path: `/projects/${project.slug}` },
  ];

  const structuredData = [
    articleSchema({
      type: 'Article',
      headline: project.title,
      description: project.short_description ?? project.seo_description ?? settings.description,
      path: `/projects/${project.slug}`,
      image: cover,
      datePublished: project.published_at,
      dateModified: project.updated_at,
      authorName: settings.studio_name,
      section: project.category?.name,
    }),
    breadcrumbList(crumbs),
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <header className="border-b border-hearth-line">
        <div className="h-shell pb-14 pt-8 md:pb-20 md:pt-12">
          <Breadcrumbs items={crumbs} />
          <p className="h-label mt-8">{project.category?.name ?? 'Case study'}</p>
          <h1 className="h-display-lg mt-3 max-w-5xl break-words">{project.title}</h1>
          {project.short_description && (
            <p className="h-lede mt-6 max-w-2xl break-words">{project.short_description}</p>
          )}
          {(liveUrl || githubUrl) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {liveUrl && (
                <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="h-btn h-btn-primary">
                  View live website
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              {githubUrl && (
                <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="h-btn h-btn-secondary">
                  View on GitHub
                  <Github className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          )}
          {cover && (
            <Media
              src={cover}
              alt={`${project.title} project cover`}
              aspect="21 / 9"
              sizes="(min-width: 1240px) 1200px, 100vw"
              priority
              className="mt-12 md:mt-16"
            />
          )}
        </div>
      </header>

      <section className="border-b border-hearth-line bg-[#050808]" aria-hidden="true">
        <div className="h-shell py-4 md:py-6">
          <ChamberScene variant="compact" shapes={['diamond','icosa','ring','orb']} className="min-h-[180px] md:min-h-[240px]" />
        </div>
      </section>

      {hasMeta && (
        <section className="border-b border-hearth-line bg-hearth-surface">
          <div className="h-shell grid gap-8 py-10 sm:grid-cols-3">
            {project.client_name && (
              <div className="min-w-0">
                <p className="h-label">Client</p>
                <p className="mt-2 break-words text-base text-hearth-ink">{project.client_name}</p>
              </div>
            )}
            {project.completed_on && (
              <div className="min-w-0">
                <p className="h-label">Completed</p>
                <p className="mt-2 text-base text-hearth-ink">{formatDate(project.completed_on)}</p>
              </div>
            )}
            {project.category && (
              <div className="min-w-0">
                <p className="h-label">Category</p>
                <p className="mt-2 break-words text-base text-hearth-ink">{project.category.name}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="border-b border-hearth-line py-20 md:py-28">
        <div className="h-shell grid gap-8 lg:grid-cols-[0.42fr_1fr] lg:gap-20">
          <div>
            <h2 className="h-display-sm">The brief in context.</h2>
          </div>
          <div className="min-w-0">
            {overview ? (
              <div className="h-prose max-w-none">
                <p>{overview}</p>
              </div>
            ) : (
              <EmptyState
                title="Overview not published"
                description="A written overview for this case study has not been published yet."
              />
            )}
          </div>
        </div>
      </section>

      {(project.objectives || project.challenges) && (
        <section className="border-b border-hearth-line py-20 md:py-28">
          <div className="h-shell">
            <h2 className="h-display-md max-w-2xl">Objectives and the problem.</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {project.objectives && (
                <article className="h-card p-6 md:p-8">
                  <h3 className="h-label">Objectives</h3>
                  <div className="h-prose mt-4 max-w-none text-base">
                    <p>{project.objectives}</p>
                  </div>
                </article>
              )}
              {project.challenges && (
                <article className="h-card p-6 md:p-8">
                  <h3 className="h-label">Problem</h3>
                  <div className="h-prose mt-4 max-w-none text-base">
                    <p>{project.challenges}</p>
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>
      )}

      {project.solutions && (
        <section className="border-b border-hearth-line bg-hearth-surface py-20 md:py-28">
          <div className="h-shell grid gap-8 lg:grid-cols-[0.42fr_1fr] lg:gap-20">
            <h2 className="h-display-sm">Strategy and solution.</h2>
            <div className="h-prose max-w-none">
              <p>{project.solutions}</p>
            </div>
          </div>
        </section>
      )}

      {project.design_approach && (
        <section className="border-b border-hearth-line py-20 md:py-28">
          <div className="h-shell grid gap-8 lg:grid-cols-[0.42fr_1fr] lg:gap-20">
            <h2 className="h-display-sm">Design and development.</h2>
            <div className="h-prose max-w-none">
              <p>{project.design_approach}</p>
            </div>
          </div>
        </section>
      )}

      {project.key_features.length > 0 && (
        <section className="border-b border-hearth-line py-20 md:py-28">
          <div className="h-shell">
            <h2 className="h-display-md">Key features.</h2>
            <p className="h-body mt-4">The functionality recorded in this published case study.</p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.key_features.map((feature) => (
                <li key={feature} className="h-card flex items-start gap-3 p-5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
                  <p className="text-sm leading-relaxed text-hearth-ink-2">{feature}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(project.technologies?.length ?? 0) > 0 && (
        <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-20">
          <div className="h-shell grid gap-8 lg:grid-cols-[0.42fr_1fr] lg:gap-20">
            <h2 className="h-display-sm">Technologies used.</h2>
            <ul className="flex flex-wrap gap-2.5" aria-label={`Technologies used in ${project.title}`}>
              {(project.technologies ?? []).map((technology) => (
                <li key={technology.id} className="h-tag px-3.5 py-2 text-sm">
                  {technology.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {hasGallery && (
        <section className="border-b border-hearth-line py-20 md:py-28">
          <div className="h-shell">
            <h2 className="h-display-md">Project gallery.</h2>
            <p className="h-body mt-4">Select an image to open it in full view.</p>
            <div className="mt-10 min-w-0">
              <ProjectGallery media={gallery} />
            </div>
          </div>
        </section>
      )}

      {videoLinks.length > 0 && (
        <section className="border-b border-hearth-line bg-hearth-surface py-20 md:py-28">
          <div className="h-shell">
            <h2 className="h-display-md">Watch the project.</h2>
            <p className="h-body mt-4">Videos open on their hosted platform in a new tab.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {videoLinks.map((url) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="h-btn h-btn-secondary">
                  Watch video
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {project.results && (
        <section className="border-b border-hearth-line py-20 md:py-28">
          <div className="h-shell">
            <h2 className="h-display-md">The outcome.</h2>
            <div className="h-prose mt-8 max-w-none whitespace-pre-line">
              <p>{project.results}</p>
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-b border-hearth-line py-20 md:py-28">
          <div className="h-shell">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="h-display-md">Related projects.</h2>
                <p className="h-body mt-4">Other published work in the same category, or the most recent studies.</p>
              </div>
              <Link href="/projects" className="h-btn h-btn-ghost h-btn-sm shrink-0">
                All projects
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item, itemIndex) => (
                <ProjectCard key={item.id} project={item} index={itemIndex} />
              ))}
            </div>
          </div>
        </section>
      )}

      <nav aria-label="Project navigation" className="py-14 md:py-20">
        <div className="h-shell grid gap-4 sm:grid-cols-2">
          {previous ? (
            <Link
              href={`/projects/${previous.slug}`}
              className="group flex min-w-0 flex-col gap-2 rounded-hearth border border-hearth-line p-5 transition-colors duration-180 hover:border-hearth-line-strong"
            >
              <span className="inline-flex items-center gap-2 text-sm text-hearth-muted-2">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                Previous project
              </span>
              <span className="break-words font-hearth-display text-lg text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/projects/${next.slug}`}
              className="group flex min-w-0 flex-col gap-2 rounded-hearth border border-hearth-line p-5 text-right transition-colors duration-180 hover:border-hearth-line-strong"
            >
              <span className="inline-flex items-center justify-end gap-2 text-sm text-hearth-muted-2">
                Next project
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="break-words font-hearth-display text-lg text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                {next.title}
              </span>
            </Link>
          )}
        </div>
      </nav>

      <CtaBand
        settings={settings}
        title="Have a similar problem to solve?"
        primary={{ href: '/contact', label: 'Start a conversation' }}
      />
    </>
  );
}
