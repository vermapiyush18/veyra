import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { publicMediaUrl } from '@/lib/media';
import type { Project } from '@/lib/types';
import { Tag } from '@/components/ui/SectionHeading';

export function ProjectCard({ project, index = 0, featured = false }: { project: Project; index?: number; featured?: boolean }) {
  const image = publicMediaUrl(project.thumbnail || project.cover_image, 'project-covers');

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group surface-card block h-full transition-all duration-700 ease-velvet hover:-translate-y-1 hover:border-electric-400/30"
    >
      <div className={`relative overflow-hidden ${featured ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={`${project.title} preview`}
            loading={index < 2 ? 'eager' : 'lazy'}
            className="h-full w-full object-cover transition-transform duration-[1.2s] ease-velvet group-hover:scale-[1.06]"
          />
        ) : (
          <div className="grid-noise flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_70%_20%,rgba(77,163,255,0.16),transparent_60%),linear-gradient(135deg,#0b0e16,#151b29)]">
            <span className="font-display text-5xl text-white/[0.12]">{project.title.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent opacity-80" />
        <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-ink-950/60 px-3 py-1 text-[0.65rem] uppercase tracking-[0.16em] text-chrome-200 backdrop-blur">
          {project.category?.name ?? 'Project'}
        </span>
        <span className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white opacity-0 transition-all duration-500 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
        {project.featured && (
          <span className="absolute bottom-5 left-5 text-[0.65rem] uppercase tracking-[0.2em] text-electric-300">Featured</span>
        )}
      </div>
      <div className="p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-xl font-medium text-white transition-colors group-hover:text-electric-200">{project.title}</h3>
          <span className="mono-label mt-1 text-[0.65rem] text-chrome-500">0{index + 1}</span>
        </div>
        {project.short_description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-chrome-400">{project.short_description}</p>
        )}
        {project.technologies && project.technologies.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {project.technologies.slice(0, 4).map((tech) => <Tag key={tech.id}>{tech.name}</Tag>)}
          </div>
        )}
      </div>
    </Link>
  );
}
