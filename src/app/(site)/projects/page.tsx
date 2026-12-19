import type { Metadata } from 'next';
import { Reveal } from '@/components/motion/Reveal';
import { ProjectsMotion } from '@/components/site/SiteMotion';
import { ProjectFilters } from '@/components/projects/ProjectFilters';
import { PageIntro } from '@/components/ui/SectionHeading';
import { getProjectCategories, getPublishedProjects, getSettings, getTechnologies } from '@/lib/data/public';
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
    getSettings(), getPublishedProjects(), getProjectCategories(), getTechnologies(),
  ]);

  return (
    <div className="site-page" data-page="projects">
      <ProjectsMotion />
      <PageIntro
        eyebrow="02 / Selected work"
        title={<>Work built around <span className="editorial-emphasis">real problems.</span></>}
        description="Every published case study explains the brief, the decisions made and what happened after launch."
      >
        <Reveal delay={0.1}>
          <p className="mt-9 max-w-2xl text-sm leading-relaxed text-ash">{settings.tagline}</p>
        </Reveal>
      </PageIntro>

      <section className="py-section">
        <div className="shell">
          <h2 className="sr-only">Project index</h2>
          <div className="projects-index">
            <ProjectFilters projects={projects} categories={categories} technologies={technologies} />
          </div>
        </div>
      </section>
    </div>
  );
}
