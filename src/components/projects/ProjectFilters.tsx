'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/SectionHeading';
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
  const reduced = useReducedMotion();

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
      ].join(' ').toLowerCase();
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
        action={<Button href="/contact">Discuss a project</Button>}
      />
    );
  }

  return (
    <>
      <div className="mb-10 border-y border-[color:var(--line)] py-6 md:py-7">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <label htmlFor="project-search" className="field-label">Search projects</label>
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mercury-500" aria-hidden />
              <input
                id="project-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, description, category or technology"
                className="field min-w-0 pl-11"
              />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="project-category" className="field-label">Category</label>
            <select
              id="project-category"
              className="field min-w-0"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {categoryOptions.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="project-technology" className="field-label">Technology</label>
            <select
              id="project-technology"
              className="field min-w-0"
              value={technology}
              onChange={(event) => setTechnology(event.target.value)}
            >
              <option value="">All technologies</option>
              {technologyOptions.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>
          <Button type="button" variant="secondary" onClick={clearFilters} disabled={!hasFilters} className="whitespace-nowrap">
            Clear filters
          </Button>
        </div>
        <p className="mt-6 text-sm text-ash" aria-live="polite" aria-atomic="true">
          Showing <span className="text-bone">{filtered.length}</span> of {projects.length} published projects
        </p>
      </div>

      <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, index) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: reduced ? 0 : 18, scale: reduced ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduced ? 0 : -12, scale: reduced ? 1 : 0.98 }}
              transition={{ duration: reduced ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0"
            >
              <ProjectCard project={project} index={index} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No projects match these filters"
            description="Try a different search term, category or technology, or clear the filters to see every published project."
            action={<Button type="button" onClick={clearFilters}>Clear filters</Button>}
          />
        </div>
      )}
    </>
  );
}
