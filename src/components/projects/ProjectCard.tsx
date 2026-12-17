import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Media } from '@/components/hearth/Media';
import { publicMediaUrl } from '@/lib/media';
import type { Project } from '@/lib/types';

export function ProjectCard({
  project,
  index = 0,
  featured = false,
}: {
  project: Project;
  index?: number;
  featured?: boolean;
}) {
  const image = publicMediaUrl(project.thumbnail || project.cover_image, 'project-covers');

  return (
    <Link href={`/projects/${project.slug}`} className="group flex h-full flex-col">
      <Media
        src={image}
        alt={`${project.title} preview`}
        aspect={featured ? '16 / 10' : '4 / 3'}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        priority={index < 2}
        fallbackLabel={project.title}
        imageClassName="transition-transform duration-300 ease-hearth group-hover:scale-[1.025]"
      />
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-4 text-[0.82rem] text-hearth-muted-2">
          <span>
            {project.category?.name ?? 'Project'}
            {project.featured ? ' · Featured' : ''}
          </span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 transition-transform duration-180 ease-hearth group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        </div>
        <h3 className="mt-2 font-hearth-display text-xl leading-snug text-hearth-ink transition-colors duration-180 group-hover:text-hearth-clay-2 md:text-2xl">
          {project.title}
        </h3>
        {project.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-hearth-muted">{project.short_description}</p>
        )}
        {project.technologies && project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.technologies.slice(0, 4).map((tech) => (
              <li key={tech.id} className="h-tag">
                {tech.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
