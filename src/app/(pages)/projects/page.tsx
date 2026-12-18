import type { Metadata } from 'next';
import { CtaBand, PageHeader } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { JsonLd } from '@/components/hearth/JsonLd';
import { ProjectFilters } from '@/components/projects/ProjectFilters';
import { getProjectCategories, getPublishedProjects, getSettings, getTechnologies } from '@/lib/data/public';
import { itemListSchema } from '@/lib/hearth-seo';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Selected projects',
    description: 'Published case studies from VEYRA STUDIO, with the brief, the decisions and the outcome.',
    path: '/projects',
    type: 'website',
  });
}

export default async function ProjectsPage() {
  const [settings, projects, categories, technologies] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getProjectCategories(),
    getTechnologies(),
  ]);

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Work', path: '/projects' },
  ];

  return (
    <>
      <JsonLd
        data={itemListSchema({
          name: 'Selected projects',
          description: 'Published case studies from VEYRA STUDIO.',
          items: projects.map((project) => ({
            name: project.title,
            path: `/projects/${project.slug}`,
            description: project.short_description,
          })),
        })}
      />
      <PageHeader
        crumbs={crumbs}
        title="Work built around real problems."
        lede="Every published case study explains the brief, the decisions made and what happened after launch."
        visual={<ChamberScene variant="hero" shapes={['icosa','diamond','ring','shard','orb']} className="min-h-[300px] md:min-h-[420px]" />}
      >
        <p className="h-small mt-5 max-w-2xl">{settings.tagline}</p>
      </PageHeader>

      <section className="py-16 md:py-24">
        <div className="h-shell">
          <h2 className="sr-only">Project index</h2>
          <ProjectFilters projects={projects} categories={categories} technologies={technologies} />
        </div>
      </section>

      <CtaBand
        settings={settings}
        title="Have a project in mind?"
        primary={{ href: '/contact', label: 'Start a project' }}
        secondary={{ href: '/services', label: 'See services' }}
      />
    </>
  );
}
