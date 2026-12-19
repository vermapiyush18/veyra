import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { ArticleMotion } from '@/components/site/SiteMotion';
import { Button } from '@/components/ui/Button';
import { MediaFrame } from '@/components/design/MediaFrame';
import { EmptyState, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { getPostBySlug, getPublishedPosts, getSettings } from '@/lib/data/public';
import { publicMediaUrl } from '@/lib/media';
import { sanitizeRichText } from '@/lib/sanitize';
import { createMetadata, jsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/env';
import { formatDate, readingTime } from '@/lib/utils';

export const dynamicParams = false;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, post] = await Promise.all([getSettings(), getPostBySlug(slug)]);
  if (!post) notFound();
  return createMetadata(settings, {
    title: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt ?? undefined,
    path: `/blog/${post.slug}`,
    image: publicMediaUrl(post.cover_image, 'blog-media'),
    type: 'article',
  });
}

export default async function InsightDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [post, posts, settings] = await Promise.all([
    getPostBySlug(slug), getPublishedPosts(), getSettings(),
  ]);
  if (!post) notFound();

  const cover = publicMediaUrl(post.cover_image, 'blog-media');
  const date = formatDate(post.published_at);
  const minutes = post.reading_minutes || readingTime(post.content);
  const safeContent = post.content ? sanitizeRichText(post.content) : '';
  const sameCategory = post.category_id
    ? posts.filter((item) => item.id !== post.id && item.category_id === post.category_id)
    : [];
  const related = [
    ...sameCategory,
    ...posts.filter((item) => item.id !== post.id && !sameCategory.some((entry) => entry.id === item.id)),
  ].slice(0, 3);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || post.seo_description || undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || undefined,
    image: cover || undefined,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    author: { '@type': 'Organization', name: settings.studio_name },
    publisher: { '@type': 'Organization', name: settings.studio_name },
  };

  return (
    <div className="site-page" data-page="article">
      <ArticleMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <section className="relative overflow-hidden border-b border-[color:var(--line)] pb-16 pt-36 md:pb-20 md:pt-44">
        <div className="shell relative min-w-0">
          <Reveal>
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-mercury-300 transition-colors hover:text-bone">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              All insights
            </Link>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="eyebrow mb-7 mt-10">{post.category?.name ?? 'Insight'}</p>
            <h1 className="max-w-5xl font-display text-display-lg font-medium text-bone">{post.title}</h1>
            {post.excerpt && (
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-ash">{post.excerpt}</p>
            )}
          </Reveal>
          <Reveal delay={0.12}>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ash">
              <span>{date || 'Date not published'}</span>
              <span aria-hidden>·</span>
              <span>{minutes} min read</span>
              {post.category && <><span aria-hidden>·</span><span>{post.category.name}</span></>}
            </div>
          </Reveal>
        </div>
      </section>

      {cover && (
        <section className="border-b border-[color:var(--line)] pb-16 pt-12 md:pb-20">
          <div className="shell">
            <Reveal>
              <MediaFrame src={cover} alt={`${post.title} cover`} aspect="16 / 9" sizes="100vw" priority />
            </Reveal>
          </div>
        </section>
      )}

      <section className="py-section">
        <div className="shell grid gap-12 lg:grid-cols-[0.35fr_0.65fr] lg:gap-20">
          <Reveal>
            <div className="space-y-8">
              <div>
                <p className="eyebrow mb-5">Article details</p>
                <dl className="space-y-5 text-sm">
                  <div>
                    <dt className="mono-label text-[0.68rem] uppercase tracking-[0.2em] text-mercury-500">Published</dt>
                    <dd className="mt-1 text-mercury-200">{date || 'Not published with a date'}</dd>
                  </div>
                  <div>
                    <dt className="mono-label text-[0.68rem] uppercase tracking-[0.2em] text-mercury-500">Reading time</dt>
                    <dd className="mt-1 text-mercury-200">{minutes} min read</dd>
                  </div>
                  <div>
                    <dt className="mono-label text-[0.68rem] uppercase tracking-[0.2em] text-mercury-500">Category</dt>
                    <dd className="mt-1 text-mercury-200">{post.category?.name ?? 'Uncategorised'}</dd>
                  </div>
                </dl>
              </div>
              {post.tags.length > 0 && (
                <div>
                  <p className="field-label">Tags</p>
                  <ul className="flex flex-wrap gap-2" aria-label="Article tags">
                    {post.tags.map((tag) => <li key={tag}><Tag>{tag}</Tag></li>)}
                  </ul>
                </div>
              )}
              <Button href="/blog" variant="secondary"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to insights</Button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="min-w-0">
            {safeContent ? (
              <div className="prose-veya max-w-none" data-article-body dangerouslySetInnerHTML={{ __html: safeContent }} />
            ) : (
              <EmptyState
                title="Article text is not available"
                description="This published entry does not include article content yet."
                action={<Button href="/blog" variant="secondary">Back to insights</Button>}
              />
            )}
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-[color:var(--line)] bg-obsidian/40 py-section">
          <div className="shell">
            <Reveal>
              <SectionHeading eyebrow="Continue reading" title={<>Related <span className="editorial-emphasis">articles.</span></>} />
            </Reveal>
            <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const relatedCover = publicMediaUrl(item.cover_image, 'blog-media');
                const relatedMinutes = item.reading_minutes || readingTime(item.content);
                return (
                  <StaggerItem key={item.id} className="h-full">
                    <Link href={`/blog/${item.slug}`} className="group flex h-full flex-col border-t border-[color:var(--line)] pt-5">
                      <div className="relative mb-6 aspect-[4/3] min-w-0 overflow-hidden border border-[color:var(--line)] bg-graphite">
                        {relatedCover && (
                          <img src={relatedCover} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.03]" />
                        )}
                      </div>
                      <span className="text-[0.68rem] uppercase tracking-[0.18em] text-ember-300">
                        {item.category?.name ?? 'Insight'}
                      </span>
                      <h3 className="mt-4 font-display text-xl font-medium text-bone transition-colors group-hover:text-ember-200">
                        {item.title}
                      </h3>
                      {item.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ash">{item.excerpt}</p>}
                      <span className="mt-auto inline-flex items-center gap-2 pt-8 text-xs text-ash">
                        {formatDate(item.published_at) || 'Date not published'} · {relatedMinutes} min read
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </span>
                    </Link>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </section>
      )}
    </div>
  );
}
