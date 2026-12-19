import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { InsightsMotion } from '@/components/site/SiteMotion';
import { Button } from '@/components/ui/Button';
import { EmptyState, PageIntro } from '@/components/ui/SectionHeading';
import { getBlogCategories, getPublishedPosts, getSettings } from '@/lib/data/public';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata } from '@/lib/seo';
import { cn, formatDate, readingTime } from '@/lib/utils';

type PageProps = { searchParams?: Promise<{ category?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Veyra Insights',
    description: 'Insights and articles from Veyra Studio (Veyra) by Jashan and Piyush on design, engineering and digital products.',
    path: '/blog',
    type: 'website',
  });
}

export default async function InsightsPage({ searchParams }: PageProps) {
  const [settings, posts, blogCategories, resolvedSearchParams] = await Promise.all([
    getSettings(), getPublishedPosts(), getBlogCategories(), searchParams,
  ]);
  const enabled = settings.insights_enabled;
  const activeCategory = typeof resolvedSearchParams?.category === 'string' ? resolvedSearchParams.category : '';

  const categoryMap = new Map<string, string>();
  for (const item of blogCategories) categoryMap.set(item.slug, item.name);
  for (const post of posts) {
    if (post.category) categoryMap.set(post.category.slug, post.category.name);
  }
  const categoryOptions = [...categoryMap.entries()]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const shown = activeCategory ? posts.filter((post) => post.category?.slug === activeCategory) : posts;

  return (
    <div className="site-page" data-page="insights">
      <InsightsMotion />
      <PageIntro
        eyebrow="03 / Insights"
        title={<>Notes from <span className="editorial-emphasis">the workbench.</span></>}
        description="Published thinking on design decisions, engineering choices and the products we build."
      >
        <Reveal delay={0.1}>
          <p className="mt-9 max-w-2xl text-sm leading-relaxed text-ash">
            {enabled
              ? 'Articles appear here only after they are published. No draft or unpublished posts are listed.'
              : 'Insights are currently turned off, so no articles are published.'}
          </p>
        </Reveal>
      </PageIntro>

      <section className="py-section">
        <div className="shell">
          <h2 className="sr-only">Article archive</h2>
          {!enabled ? (
            <Reveal>
              <EmptyState
                title="No articles are published"
                description="Insights are turned off at the moment. Published articles will appear here when the section is enabled again."
                action={<Button href="/contact">Talk to the studio</Button>}
              />
            </Reveal>
          ) : posts.length === 0 ? (
            <Reveal>
              <EmptyState
                title="No articles are published yet"
                description="There are no published insights right now. Articles will appear here once the studio publishes them."
                action={<Button href="/contact">Talk to the studio</Button>}
              />
            </Reveal>
          ) : shown.length === 0 ? (
            <Reveal>
              <EmptyState
                title="No articles in this category"
                description="No published articles are currently assigned to this category."
                action={<Link href="/blog" className="btn-secondary">View all articles</Link>}
              />
            </Reveal>
          ) : (
            <>
              {categoryOptions.length > 0 && (
                <Reveal>
                  <nav aria-label="Filter articles by category" className="flex flex-wrap gap-2">
                    <Link
                      href="/blog"
                      aria-current={!activeCategory ? 'page' : undefined}
                      className={cn(
                        'border-b px-0 py-2 text-sm transition-colors duration-180',
                        !activeCategory
                          ? 'border-ember-400 text-bone'
                          : 'border-transparent text-ash hover:border-[color:var(--line)] hover:text-bone',
                      )}
                    >
                      All articles
                    </Link>
                    {categoryOptions.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/blog?category=${encodeURIComponent(item.slug)}`}
                        aria-current={activeCategory === item.slug ? 'page' : undefined}
                        className={cn(
                          'border-b px-0 py-2 text-sm transition-colors duration-180',
                          activeCategory === item.slug
                            ? 'border-ember-400 text-bone'
                            : 'border-transparent text-ash hover:border-[color:var(--line)] hover:text-bone',
                        )}
                      >
                        {item.name}
                      </Link>
                    ))}
                  </nav>
                </Reveal>
              )}

              <StaggerGroup className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((post) => {
                  const cover = publicMediaUrl(post.cover_image, 'blog-media');
                  const date = formatDate(post.published_at);
                  const minutes = post.reading_minutes || readingTime(post.content);
                  return (
                    <StaggerItem key={post.id} className="insights-card h-full">
                      <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col border-t border-[color:var(--line)] pt-5">
                        <div className="relative mb-6 aspect-[4/3] min-w-0 overflow-hidden border border-[color:var(--line)] bg-graphite">
                          {cover && (
                            <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.03]" />
                          )}
                        </div>
                        <span className="text-[0.68rem] uppercase tracking-[0.18em] text-ember-300">
                          {post.category?.name ?? 'Insight'}
                        </span>
                        <h2 className="mt-4 font-display text-xl font-medium text-bone transition-colors group-hover:text-ember-200">
                          {post.title}
                        </h2>
                        {post.excerpt && (
                          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ash">{post.excerpt}</p>
                        )}
                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-8 text-xs text-ash">
                          <span>{date || 'Date not published'}</span>
                          <span className="inline-flex items-center gap-2">
                            {minutes} min read <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </span>
                        </div>
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
