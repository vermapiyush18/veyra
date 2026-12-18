import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MediaFrame } from '@/components/design/MediaFrame';
import { publicMediaUrl } from '@/lib/media';
import type { Project } from '@/lib/types';
import { Tag } from '@/components/ui/SectionHeading';

export function ProjectCard({ project, index = 0, featured = false }: { project: Project; index?: number; featured?: boolean }) {
  const image = publicMediaUrl(project.thumbnail || project.cover_image, 'project-covers');

  return (
    <Link href={`/projects/${project.slug}`} className="group block h-full">
      <MediaFrame
        src={image}
        alt={`${project.title} preview`}
        aspect={featured ? '16 / 10' : '4 / 3'}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        priority={index < 2}
        fallbackLabel={project.title}
        imageClassName="transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.03]"
      />
      <div className="border-b border-[color:var(--line)] pb-6 pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-mercury-500">
            {String(index + 1).padStart(2, '0')} / {project.category?.name ?? 'Project'}
            {project.featured && <span className="ml-2 text-ember-400">Featured</span>}
          </span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-mercury-500 transition-[color,transform] duration-180 ease-instrument group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-300"
            aria-hidden
          />
        </div>
        <h3 className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-bone transition-colors duration-180 ease-instrument group-hover:text-ember-200 md:text-2xl">
          {project.title}
        </h3>
        {project.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ash">{project.short_description}</p>
        )}
        {project.technologies && project.technologies.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.slice(0, 4).map((tech) => (
              <Tag key={tech.id}>{tech.name}</Tag>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
