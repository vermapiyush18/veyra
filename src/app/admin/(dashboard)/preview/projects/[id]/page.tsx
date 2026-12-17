import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Eye } from 'lucide-react';
import { Media } from '@/components/hearth/Media';
import { isStoragePath, publicMediaUrl } from '@/lib/media';
import { getServerSupabase } from '@/lib/supabase/server';
import { cn, safeExternalUrl, stringArray } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function safeMediaHref(value: string): string | null {
  const external = safeExternalUrl(value);
  if (external) return external;
  return isStoragePath(value) ? publicMediaUrl(value, 'project-gallery') : null;
}

export default async function ProjectPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await getServerSupabase();
  if (!supabase) notFound();

  const { data: project } = await supabase.from('projects')
    .select('*, media:project_media(*)')
    .eq('id', id)
    .maybeSingle();
  if (!project) notFound();

  const cover = publicMediaUrl(project.cover_image, 'project-covers');
  const media = (project.media ?? []).slice().sort((a: { display_order: number | null }, b: { display_order: number | null }) => (a.display_order ?? 0) - (b.display_order ?? 0));

  const sections = [
    { label: 'Overview', value: project.full_description || project.short_description },
    { label: 'Objectives', value: project.objectives },
    { label: 'Problem & challenges', value: project.challenges },
    { label: 'Solution', value: project.solutions },
    { label: 'Design approach', value: project.design_approach },
    { label: 'Verified outcomes', value: project.results },
  ].filter((section) => Boolean(section.value));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/projects" className="h-link inline-flex items-center gap-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to projects
        </Link>
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs',
            project.status === 'published'
              ? 'border-hearth-ok/30 bg-hearth-ok/10 text-hearth-ok'
              : 'border-hearth-warn/30 bg-hearth-warn/10 text-hearth-warn',
          )}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden />
          {project.status === 'published' ? 'Published preview' : 'Draft preview — not publicly visible'}
        </span>
      </div>

      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-hearth-line pb-7">
        <div>
          <p className="h-label">Project preview</p>
          <h1 className="mt-2 font-hearth-display text-3xl leading-tight text-hearth-ink md:text-4xl">{project.title}</h1>
          <p className="mt-2 text-sm text-hearth-muted">/{project.slug} · {project.status}</p>
        </div>
        {project.status === 'published' && (
          <Link href={`/projects/${project.slug}`} target="_blank" className="h-btn h-btn-secondary h-btn-sm">
            View public page
          </Link>
        )}
      </header>

      {cover && <div className="mb-10 max-w-4xl"><Media src={cover} alt={`${project.title} cover`} aspect="16 / 9" priority /></div>}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.label} className="h-card p-6 md:p-7">
              <h2 className="font-hearth-display text-xl text-hearth-ink">{section.label}</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-hearth-muted">{section.value}</p>
            </section>
          ))}
          {stringArray(project.key_features).length > 0 && (
            <section className="h-card p-6 md:p-7">
              <h2 className="font-hearth-display text-xl text-hearth-ink">Key features</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-hearth-muted marker:text-hearth-clay">
                {stringArray(project.key_features).map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </section>
          )}
        </div>
        <aside className="h-card space-y-5 p-5 text-sm lg:sticky lg:top-24 lg:h-fit">
          <div><p className="h-label">Client</p><p className="mt-1 text-hearth-ink-2">{project.client_name || '—'}</p></div>
          <div><p className="h-label">Completed</p><p className="mt-1 text-hearth-ink-2">{project.completed_on || '—'}</p></div>
          <div><p className="h-label">Live URL</p><p className="mt-1 break-all text-hearth-ink-2">{project.live_url || '—'}</p></div>
          <div><p className="h-label">SEO title</p><p className="mt-1 text-hearth-ink-2">{project.seo_title || '—'}</p></div>
          <div><p className="h-label">SEO description</p><p className="mt-1 text-hearth-ink-2">{project.seo_description || '—'}</p></div>
        </aside>
      </div>

      {media.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-hearth-display text-xl text-hearth-ink">Gallery</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((item: { id: string; media_type: string; url: string; alt_text: string | null }) => {
              const href = safeMediaHref(item.url);
              return (
                <div key={item.id} className="overflow-hidden rounded-hearth border border-hearth-line bg-hearth-surface">
                  {href ? (
                    item.media_type === 'image'
                      ? <img src={href} alt={item.alt_text ?? ''} className="aspect-[4/3] w-full object-cover" />
                      : <a href={href} target="_blank" rel="noopener noreferrer" className="flex aspect-[4/3] items-center justify-center bg-hearth-deep text-xs text-hearth-clay-2">Open video</a>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-hearth-deep text-xs text-hearth-muted-2">Media unavailable</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
