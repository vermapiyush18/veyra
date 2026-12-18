import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { Media } from '@/components/hearth/Media';
import { Breadcrumbs, CtaBand, EmptyState } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { getPostBySlug, getPublishedPosts, getSettings } from '@/lib/data/public';
import { articleSchema, breadcrumbList } from '@/lib/hearth-seo';
import { publicMediaUrl } from '@/lib/media';
import { sanitizeRichText } from '@/lib/sanitize';
import { createMetadata } from '@/lib/seo';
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
    getPostBySlug(slug),
    getPublishedPosts(),
    getSettings(),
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

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  const structuredData = [
    articleSchema({
      type: 'BlogPosting',
      headline: post.title,
      description: post.excerpt || post.seo_description || settings.description,
      path: `/blog/${post.slug}`,
      image: cover,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      authorName: settings.studio_name,
      section: post.category?.name,
    }),
    breadcrumbList(crumbs),
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <header className="border-b border-hearth-line">
        <div className="h-shell pb-14 pt-8 md:pb-20 md:pt-12">
          <Breadcrumbs items={crumbs} />
          <p className="h-label mt-8">{post.category?.name ?? 'Insight'}</p>
          <h1 className="h-display-lg mt-3 max-w-5xl break-words">{post.title}</h1>
          {post.excerpt && <p className="h-lede mt-6 max-w-2xl break-words">{post.excerpt}</p>}
          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-hearth-muted">
            <span>{date || 'Date not published'}</span>
            <span aria-hidden className="text-hearth-muted-2">
              /
            </span>
            <span>{minutes} min read</span>
            {post.category && (
              <>
                <span aria-hidden className="text-hearth-muted-2">
                  /
                </span>
                <span>{post.category.name}</span>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="border-b border-hearth-line bg-[#050808]" aria-hidden="true">
        <div className="h-shell py-4 md:py-6">
          <ChamberScene variant="compact" shapes={['diamond','ring','octa']} className="min-h-[180px] md:min-h-[240px]" />
        </div>
      </section>

      {cover && (
        <section className="border-b border-hearth-line py-10 md:py-14">
          <div className="h-shell">
            <Media
              src={cover}
              alt={`${post.title} cover`}
              aspect="16 / 9"
              sizes="(min-width: 1240px) 1200px, 100vw"
              priority
            />
          </div>
        </section>
      )}

      <section className="py-16 md:py-24">
        <div className="h-shell grid gap-12 lg:grid-cols-[0.32fr_0.68fr] lg:gap-20">
          <aside>
            <div className="h-card sticky top-24 p-6">
              <h2 className="h-label">Article details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="text-[0.8rem] text-hearth-muted-2">Published</dt>
                  <dd className="mt-1 text-hearth-ink-2">{date || 'Not published with a date'}</dd>
                </div>
                <div>
                  <dt className="text-[0.8rem] text-hearth-muted-2">Reading time</dt>
                  <dd className="mt-1 text-hearth-ink-2">{minutes} min read</dd>
                </div>
                <div>
                  <dt className="text-[0.8rem] text-hearth-muted-2">Category</dt>
                  <dd className="mt-1 text-hearth-ink-2">{post.category?.name ?? 'Uncategorised'}</dd>
                </div>
              </dl>
              {post.tags.length > 0 && (
                <div className="mt-6 border-t border-hearth-line pt-5">
                  <h3 className="h-label">Tags</h3>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Article tags">
                    {post.tags.map((tag) => (
                      <li key={tag} className="h-tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Link href="/blog" className="h-btn h-btn-secondary h-btn-sm mt-6 w-full">
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Back to insights
              </Link>
            </div>
          </aside>

          <article className="min-w-0">
            {safeContent ? (
              <div className="h-prose max-w-none" dangerouslySetInnerHTML={{ __html: safeContent }} />
            ) : (
              <EmptyState
                title="Article text is not available"
                description="This published entry does not include article content yet."
                action={
                  <Link href="/blog" className="h-btn h-btn-secondary">
                    Back to insights
                  </Link>
                }
              />
            )}
          </article>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-hearth-line bg-hearth-surface py-16 md:py-24">
          <div className="h-shell">
            <h2 className="h-display-md">Related articles.</h2>
            <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
              {related.map((item) => {
                const relatedCover = publicMediaUrl(item.cover_image, 'blog-media');
                const relatedMinutes = item.reading_minutes || readingTime(item.content);
                return (
                  <Link key={item.id} href={`/blog/${item.slug}`} className="group flex h-full flex-col">
                    <Media
                      src={relatedCover}
                      alt={`${item.title} cover`}
                      aspect="4 / 3"
                      sizes="(min-width: 768px) 33vw, 100vw"
                      fallbackLabel={item.title}
                      imageClassName="transition-transform duration-300 ease-hearth group-hover:scale-[1.025]"
                    />
                    <div className="flex flex-1 flex-col pt-4">
                      <span className="text-[0.82rem] text-hearth-clay-2">{item.category?.name ?? 'Insight'}</span>
                      <h3 className="mt-2 font-hearth-display text-xl leading-snug text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                        {item.title}
                      </h3>
                      {item.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-hearth-muted">{item.excerpt}</p>
                      )}
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[0.82rem] text-hearth-muted-2">
                        {formatDate(item.published_at) || 'Date not published'} / {relatedMinutes} min read
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        settings={settings}
        title="Have a question about the work?"
        description="If an article raised something specific, send it over. We answer real questions from the people building products."
        primary={{ href: '/contact', label: 'Ask the studio' }}
      />
    </>
  );
}
