import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { Media } from '@/components/hearth/Media';
import { EmptyState, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { getBlogCategories, getPublishedPosts, getSettings } from '@/lib/data/public';
import { itemListSchema } from '@/lib/hearth-seo';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata } from '@/lib/seo';
import { formatDate, readingTime } from '@/lib/utils';

type PageProps = { searchParams?: Promise<{ category?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Insights',
    description: 'Published articles and notes from VEYRA STUDIO on design, engineering and digital products.',
    path: '/blog',
    type: 'website',
  });
}

export default async function InsightsPage({ searchParams }: PageProps) {
  const [settings, posts, blogCategories, resolvedSearchParams] = await Promise.all([
    getSettings(),
    getPublishedPosts(),
    getBlogCategories(),
    searchParams,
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
    <>
      <JsonLd
        data={itemListSchema({
          name: 'Insights',
          description: 'Published articles and notes from VEYRA STUDIO.',
          items: shown.map((post) => ({
            name: post.title,
            path: `/blog/${post.slug}`,
            description: post.excerpt,
          })),
        })}
      />

      <PageHeader
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]}
        title="Notes from the workbench."
        lede="Published thinking on design decisions, engineering choices and the products we build."
        visual={<ChamberScene variant="hero" shapes={['diamond','ring','orb','icosa']} className="min-h-[280px] md:min-h-[400px]" />}
      >
        <p className="h-small mt-5 max-w-2xl">
          {enabled
            ? 'Articles appear here only after they are published. No draft or unpublished posts are listed.'
            : 'Insights are currently turned off, so no articles are published.'}
        </p>
      </PageHeader>

      <section className="py-16 md:py-24">
        <div className="h-shell">
          <h2 className="sr-only">Article archive</h2>
          {!enabled ? (
            <EmptyState
              title="No articles are published"
              description="Insights are turned off at the moment. Published articles will appear here when the section is enabled again."
              action={
                <Link href="/contact" className="h-btn h-btn-primary">
                  Talk to the studio
                </Link>
              }
            />
          ) : posts.length === 0 ? (
            <EmptyState
              title="No articles are published yet"
              description="There are no published insights right now. Articles will appear here once the studio publishes them."
              action={
                <Link href="/contact" className="h-btn h-btn-primary">
                  Talk to the studio
                </Link>
              }
            />
          ) : shown.length === 0 ? (
            <EmptyState
              title="No articles in this category"
              description="No published articles are currently assigned to this category."
              action={
                <Link href="/blog" className="h-btn h-btn-secondary">
                  View all articles
                </Link>
              }
            />
          ) : (
            <>
              {categoryOptions.length > 0 && (
                <nav aria-label="Filter articles by category" className="flex flex-wrap gap-2">
                  <Link
                    href="/blog"
                    aria-current={!activeCategory ? 'page' : undefined}
                    className="h-chip"
                  >
                    All articles
                  </Link>
                  {categoryOptions.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/blog?category=${encodeURIComponent(item.slug)}`}
                      aria-current={activeCategory === item.slug ? 'page' : undefined}
                      className="h-chip"
                    >
                      {item.name}
                    </Link>
                  ))}
                </nav>
              )}

              <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((post, index) => {
                  const cover = publicMediaUrl(post.cover_image, 'blog-media');
                  const date = formatDate(post.published_at);
                  const minutes = post.reading_minutes || readingTime(post.content);
                  return (
                    <Link key={post.id} href={`/blog/${post.slug}`} className="group flex h-full flex-col">
                      <Media
                        src={cover}
                        alt={`${post.title} cover`}
                        aspect="4 / 3"
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        priority={index < 2}
                        fallbackLabel={post.title}
                        imageClassName="transition-transform duration-300 ease-hearth group-hover:scale-[1.025]"
                      />
                      <div className="flex flex-1 flex-col pt-4">
                        <span className="text-[0.82rem] text-hearth-clay-2">{post.category?.name ?? 'Insight'}</span>
                        <h3 className="mt-2 font-hearth-display text-xl leading-snug text-hearth-ink transition-colors duration-180 group-hover:text-hearth-clay-2">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-hearth-muted">{post.excerpt}</p>
                        )}
                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5 text-[0.82rem] text-hearth-muted-2">
                          <span>{date || 'Date not published'}</span>
                          <span className="inline-flex items-center gap-1.5">
                            {minutes} min read
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-180 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
