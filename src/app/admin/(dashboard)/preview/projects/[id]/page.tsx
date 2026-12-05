import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Eye } from 'lucide-react';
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
        <Link href="/admin/projects" className="inline-flex items-center gap-2 text-xs text-chrome-400 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to projects</Link>
        <span className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs', project.status === 'published' ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200' : 'border-amber-400/25 bg-amber-400/10 text-amber-200')}><Eye className="h-3.5 w-3.5" aria-hidden /> {project.status === 'published' ? 'Published preview' : 'Draft preview — not publicly visible'}</span>
      </div>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-electric-300">Project preview</p>
          <h1 className="mt-3 font-display text-4xl text-white">{project.title}</h1>
          <p className="mt-2 text-sm text-chrome-400">/{project.slug} · {project.status}</p>
        </div>
        {project.status === 'published' && <Link href={`/projects/${project.slug}`} target="_blank" className="btn-secondary !py-2.5 text-xs">View public page</Link>}
      </div>

      {cover && <div className="mb-10 overflow-hidden rounded-xl border border-white/10"><img src={cover} alt={`${project.title} cover`} className="w-full object-cover" /></div>}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.label} className="border-t border-white/[0.08] pt-6">
              <h2 className="font-display text-xl text-white">{section.label}</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-chrome-300">{section.value}</p>
            </section>
          ))}
          {stringArray(project.key_features).length > 0 && (
            <section className="border-t border-white/[0.08] pt-6">
              <h2 className="font-display text-xl text-white">Key features</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-chrome-300">
                {stringArray(project.key_features).map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </section>
          )}
        </div>
        <aside className="space-y-5 rounded-xl border border-white/[0.08] bg-ink-850 p-5 text-sm">
          <div><p className="field-label">Client</p><p className="text-chrome-200">{project.client_name || '—'}</p></div>
          <div><p className="field-label">Completed</p><p className="text-chrome-200">{project.completed_on || '—'}</p></div>
          <div><p className="field-label">Live URL</p><p className="break-all text-chrome-200">{project.live_url || '—'}</p></div>
          <div><p className="field-label">SEO title</p><p className="text-chrome-200">{project.seo_title || '—'}</p></div>
          <div><p className="field-label">SEO description</p><p className="text-chrome-200">{project.seo_description || '—'}</p></div>
        </aside>
      </div>

      {media.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-xl text-white">Gallery</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((item: { id: string; media_type: string; url: string; alt_text: string | null }) => (
              <div key={item.id} className="overflow-hidden rounded-lg border border-white/[0.08]">
                {safeMediaHref(item.url) ? (
                  item.media_type === 'image'
                    ? <img src={safeMediaHref(item.url) ?? undefined} alt={item.alt_text ?? ''} className="aspect-[4/3] w-full object-cover" />
                    : <a href={safeMediaHref(item.url) ?? undefined} target="_blank" rel="noopener noreferrer" className="flex aspect-[4/3] items-center justify-center bg-ink-950 text-xs text-electric-300">Open video</a>
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-ink-950 text-xs text-chrome-500">Media unavailable</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
