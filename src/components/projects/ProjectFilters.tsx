'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { EmptyState } from '@/components/hearth/ui';
import { ProjectCard } from '@/components/projects/ProjectCard';
import type { Category, Project, Technology } from '@/lib/types';

type ProjectFiltersProps = {
  projects: Project[];
  categories: Category[];
  technologies: Technology[];
};

export function ProjectFilters({ projects, categories, technologies }: ProjectFiltersProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [technology, setTechnology] = useState('');

  const categoryOptions = useMemo(() => {
    const options = new Map<string, string>();
    for (const item of categories) options.set(item.id, item.name);
    for (const project of projects) {
      if (project.category) options.set(project.category.id, project.category.name);
    }
    return [...options.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, projects]);

  const technologyOptions = useMemo(() => {
    const options = new Map<string, string>();
    for (const item of technologies) options.set(item.id, item.name);
    for (const project of projects) {
      for (const item of project.technologies ?? []) options.set(item.id, item.name);
    }
    return [...options.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [technologies, projects]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (category && (project.category?.id ?? project.category_id) !== category) return false;
      if (technology && !(project.technologies ?? []).some((item) => item.id === technology)) return false;
      if (!term) return true;
      const searchable = [
        project.title,
        project.short_description,
        project.full_description,
        project.category?.name ?? '',
        ...(project.technologies ?? []).map((item) => item.name),
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(term);
    });
  }, [projects, query, category, technology]);

  const hasFilters = query.trim() !== '' || category !== '' || technology !== '';

  function clearFilters() {
    setQuery('');
    setCategory('');
    setTechnology('');
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        title="No published projects yet"
        description="Case studies will appear here once the studio publishes them. You can discuss a project directly in the meantime."
        action={
          <a href="/contact" className="h-btn h-btn-primary">
            Discuss a project
          </a>
        }
      />
    );
  }

  return (
    <>
      <div className="h-card h-grain mb-10 p-5 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <label htmlFor="project-search" className="h-label mb-2 block">
              Search projects
            </label>
            <div className="relative min-w-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-hearth-muted-2"
                aria-hidden
              />
              <input
                id="project-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, description, category or technology"
                className="h-field min-w-0 pl-10"
              />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="project-category" className="h-label mb-2 block">
              Category
            </label>
            <select
              id="project-category"
              className="h-field min-w-0"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {categoryOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="project-technology" className="h-label mb-2 block">
              Technology
            </label>
            <select
              id="project-technology"
              className="h-field min-w-0"
              value={technology}
              onChange={(event) => setTechnology(event.target.value)}
            >
              <option value="">All technologies</option>
              {technologyOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="h-btn h-btn-secondary h-btn-sm whitespace-nowrap"
          >
            Clear filters
          </button>
        </div>
        <p className="mt-5 text-sm text-hearth-muted" aria-live="polite" aria-atomic="true">
          Showing <span className="font-medium text-hearth-ink">{filtered.length}</span> of {projects.length} published
          projects
        </p>
      </div>

      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No projects match these filters"
            description="Try a different search term, category or technology, or clear the filters to see every published project."
            action={
              <button type="button" onClick={clearFilters} className="h-btn h-btn-primary">
                Clear filters
              </button>
            }
          />
        </div>
      )}
    </>
  );
}
