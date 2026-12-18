import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Globe2, Linkedin } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { Media } from '@/components/hearth/Media';
import { Breadcrumbs, CtaBand, EmptyState } from '@/components/hearth/ui';
import { ChamberScene } from '@/components/visuals/ChamberScene';
import { TeamModelViewer } from '@/components/team/TeamModelViewer';
import { getPublishedProjects, getSettings, getTeamMemberBySlug, getTeamMembers } from '@/lib/data/public';
import { absoluteUrl, breadcrumbList } from '@/lib/hearth-seo';
import { isStoragePath, publicMediaUrl } from '@/lib/media';
import { createMetadata } from '@/lib/seo';
import type { TeamHistoryEntry } from '@/lib/types';
import { safeExternalUrl } from '@/lib/utils';

export const dynamicParams = false;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const members = await getTeamMembers();
  return members.map((member) => ({ slug: member.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, member] = await Promise.all([getSettings(), getTeamMemberBySlug(slug)]);
  if (!member) notFound();
  return createMetadata(settings, {
    title: `${member.full_name} — ${member.role}`,
    description: member.short_introduction ?? member.bio ?? undefined,
    path: `/team/${member.slug}`,
    image: publicMediaUrl(member.avatar_path, 'team-avatars'),
    type: 'website',
  });
}

function safeModelUrl(member: Awaited<ReturnType<typeof getTeamMemberBySlug>>): string | null {
  if (!member) return null;
  return (
    publicMediaUrl(member.model_path, 'team-3d-models') ??
    (isStoragePath(member.model_url) ? publicMediaUrl(member.model_url, 'site-assets') : safeExternalUrl(member.model_url))
  );
}

function HistoryList({ entries, empty }: { entries: TeamHistoryEntry[]; empty: string }) {
  if (!entries.length) return <p className="text-sm leading-relaxed text-hearth-muted">{empty}</p>;
  return (
    <ul className="space-y-5">
      {entries.map((entry, index) => (
        <li key={`${entry.title ?? 'entry'}-${index}`} className="border-t border-hearth-line pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h4 className="font-hearth-display text-base text-hearth-ink">{entry.title ?? entry.organization}</h4>
            {entry.period && <span className="text-[0.8rem] text-hearth-muted-2">{entry.period}</span>}
          </div>
          {entry.organization && entry.title && <p className="mt-1 text-sm text-hearth-clay-2">{entry.organization}</p>}
          {entry.description && <p className="mt-2 text-sm leading-relaxed text-hearth-muted">{entry.description}</p>}
        </li>
      ))}
    </ul>
  );
}

export default async function TeamMemberPage({ params }: PageProps) {
  const { slug } = await params;
  const [settings, member, projects] = await Promise.all([
    getSettings(),
    getTeamMemberBySlug(slug),
    getPublishedProjects(),
  ]);
  if (!member) notFound();

  const avatar = publicMediaUrl(member.avatar_path, 'team-avatars');
  const model = safeModelUrl(member);
  const socials = [
    { label: 'LinkedIn', url: member.social_links.linkedin ?? member.linkedin_url, Icon: Linkedin },
    { label: 'GitHub', url: member.social_links.github ?? member.github_url, Icon: Github },
    { label: 'Portfolio', url: member.social_links.portfolio ?? member.portfolio_url, Icon: Globe2 },
    { label: 'X', url: member.social_links.x, Icon: Globe2 },
    { label: 'Instagram', url: member.social_links.instagram, Icon: Globe2 },
    { label: 'Website', url: member.social_links.website, Icon: Globe2 },
  ].flatMap((item) => {
    const href = safeExternalUrl(item.url);
    return href ? [{ ...item, href }] : [];
  });
  const contributed = projects.filter((project) =>
    member.contributed_projects.some(
      (item) => item.slug === project.slug || item.title?.toLowerCase() === project.title.toLowerCase(),
    ),
  );

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Team', path: '/team' },
    { name: member.full_name, path: `/team/${member.slug}` },
  ];

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: member.full_name,
      jobTitle: member.role,
      url: absoluteUrl(`/team/${member.slug}`),
      mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(`/team/${member.slug}`) },
      ...(avatar ? { image: avatar } : {}),
      ...(member.short_introduction ? { description: member.short_introduction } : {}),
      ...(socials.length ? { sameAs: socials.map((item) => item.href) } : {}),
      worksFor: { '@type': 'Organization', name: settings.studio_name },
    },
    breadcrumbList(crumbs),
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <header className="border-b border-hearth-line">
        <div className="h-shell pb-14 pt-8 md:pb-20 md:pt-12">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-16">
            <Media
              src={avatar}
              alt={`${member.full_name} profile portrait`}
              aspect="4 / 5"
              sizes="(min-width: 1024px) 420px, 80vw"
              className="mx-auto w-full max-w-[420px]"
              fallbackLabel={member.full_name}
            />
            <div className="min-w-0">
              <p className="h-label">Published team profile</p>
              <h1 className="h-display-md mt-4 break-words">{member.full_name}</h1>
              <p className="mt-4 text-lg text-hearth-clay-2">{member.role}</p>
              {member.short_introduction && (
                <p className="h-lede mt-6 max-w-2xl break-words">{member.short_introduction}</p>
              )}
              {member.bio && <p className="h-body mt-5 max-w-2xl whitespace-pre-line">{member.bio}</p>}
              {socials.length > 0 && (
                <ul className="mt-7 flex flex-wrap gap-2.5" aria-label={`Links for ${member.full_name}`}>
                  {socials.map(({ label, href, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-chip"
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                        {label}
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="border-b border-hearth-line bg-[#050808]" aria-hidden="true">
        <div className="h-shell py-4 md:py-6">
          <ChamberScene variant="compact" shapes={['orb','diamond','icosa','ring']} className="min-h-[180px] md:min-h-[240px]" />
        </div>
      </section>

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell">
          <div className="max-w-2xl">
            <h2 className="h-display-md">{model ? 'A profile you can inspect.' : 'Profile detail.'}</h2>
            <p className="h-body mt-4">
              {model
                ? 'Drag to rotate and scroll to zoom. The model loads only on this profile page and can be reset or opened fullscreen.'
                : 'No interactive model has been approved for this profile. All published details remain available here.'}
            </p>
          </div>
          <div className="mt-10">
            <TeamModelViewer src={model} name={member.full_name} settings={member.model_settings} />
          </div>
        </div>
      </section>

      <section className="border-b border-hearth-line py-16 md:py-24">
        <div className="h-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="h-display-sm">Approved detail, without inventing history.</h2>
            <p className="h-body mt-5 max-w-md">
              This profile is published with the consent of the person shown. Only the information provided to the
              studio is displayed.
            </p>
          </div>
          <div className="min-w-0 space-y-9">
            {[
              { label: 'Skills', values: member.skills },
              { label: 'Expertise', values: member.expertise },
              { label: 'Specializations', values: member.specializations },
              { label: 'Technologies', values: member.technologies },
            ]
              .filter((group) => group.values.length > 0)
              .map((group) => (
                <div key={group.label}>
                  <h3 className="h-label mb-3">{group.label}</h3>
                  <ul className="flex flex-wrap gap-2" aria-label={`${group.label} for ${member.full_name}`}>
                    {group.values.map((value) => (
                      <li key={value} className="h-tag">
                        {value}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            <div className="grid gap-9 sm:grid-cols-2">
              <div>
                <h3 className="h-label mb-4">Experience</h3>
                <HistoryList
                  entries={member.professional_experience}
                  empty="No professional history has been published."
                />
              </div>
              <div>
                <h3 className="h-label mb-4">Education</h3>
                <HistoryList entries={member.education} empty="No education history has been published." />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-hearth-line bg-hearth-surface py-16 md:py-24">
        <div className="h-shell">
          <div className="max-w-2xl">
            <h2 className="h-display-md">Published work connected to this profile.</h2>
            <p className="h-body mt-4">Only live, published case studies are linked here.</p>
          </div>
          <div className="mt-10">
            {contributed.length ? (
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {contributed.map((project) => (
                  <li key={project.id} className="h-full">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="h-card h-card-hover group flex h-full min-h-[190px] flex-col p-6"
                    >
                      <span className="h-label">Case study</span>
                      <h3 className="mt-4 font-hearth-display text-xl text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                        {project.title}
                      </h3>
                      {project.short_description && (
                        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-hearth-muted">
                          {project.short_description}
                        </p>
                      )}
                      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm text-hearth-clay-2">
                        View project
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No linked case studies yet"
                description="This person has no published case studies attached to the profile."
              />
            )}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="h-shell">
          <Link href="/team" className="h-btn h-btn-secondary h-btn-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All team profiles
          </Link>
        </div>
      </section>

      <CtaBand
        settings={settings}
        title={`Work with ${settings.studio_name}.`}
        description={settings.tagline || 'Share the brief and the context. We will reply with an honest view of the scope and the next step.'}
        primary={{ href: '/contact', label: 'Start a project' }}
        secondary={{ href: '/team', label: 'Meet the team' }}
      />
    </>
  );
}
