import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Github, Globe2, Linkedin } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { TeamProfileMotion } from '@/components/site/SiteMotion';
import { TeamModelViewer } from '@/components/team/TeamModelViewer';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading, Tag } from '@/components/ui/SectionHeading';
import { getPublishedProjects, getSettings, getTeamMemberBySlug, getTeamMembers } from '@/lib/data/public';
import { SITE_URL } from '@/lib/env';
import { isStoragePath, publicMediaUrl } from '@/lib/media';
import { createMetadata, jsonLd } from '@/lib/seo';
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
  return publicMediaUrl(member.model_path, 'team-3d-models')
    ?? (isStoragePath(member.model_url) ? publicMediaUrl(member.model_url, 'site-assets') : safeExternalUrl(member.model_url));
}

function HistoryList({ entries, empty }: { entries: TeamHistoryEntry[]; empty: string }) {
  if (!entries.length) return <p className="text-sm leading-relaxed text-mercury-500">{empty}</p>;
  return (
    <ul className="space-y-5">
      {entries.map((entry, index) => (
        <li key={`${entry.title ?? 'entry'}-${index}`} className="border-t border-[color:var(--line)] pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h4 className="font-display text-base text-bone">{entry.title ?? entry.organization}</h4>
            {entry.period && <span className="mono-label text-[0.65rem] text-ember-300">{entry.period}</span>}
          </div>
          {entry.organization && entry.title && <p className="mt-1 text-sm text-mercury-300">{entry.organization}</p>}
          {entry.description && <p className="mt-3 text-sm leading-relaxed text-ash">{entry.description}</p>}
        </li>
      ))}
    </ul>
  );
}

export default async function TeamMemberPage({ params }: PageProps) {
  const { slug } = await params;
  const [settings, member, projects] = await Promise.all([
    getSettings(), getTeamMemberBySlug(slug), getPublishedProjects(),
  ]);
  if (!member) notFound();

  const canonical = `${SITE_URL}/team/${member.slug}`;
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
  const contributed = projects.filter((project) => member.contributed_projects.some(
    (item) => item.slug === project.slug || item.title?.toLowerCase() === project.title.toLowerCase(),
  ));
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: member.full_name,
    jobTitle: member.role,
    url: canonical,
    ...(avatar ? { image: avatar } : {}),
    ...(member.short_introduction ? { description: member.short_introduction } : {}),
    ...(socials.length ? { sameAs: socials.map((item) => item.href) } : {}),
  };

  return (
    <div className="site-page" data-page="team-profile">
      <TeamProfileMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      <section className="border-b border-[color:var(--line)] pt-32">
        <div className="shell">
          <Reveal>
            <Link href="/team" className="inline-flex items-center gap-2 text-sm text-ash transition-colors hover:text-bone">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              All team profiles
            </Link>
          </Reveal>
          <div className="grid gap-12 py-16 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20 lg:py-24">
            <Reveal>
              <div className="profile-portrait mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden border border-[color:var(--line)] bg-gradient-to-br from-graphite via-obsidian to-void">
                {avatar ? (
                  <img src={avatar} alt={`${member.full_name} profile portrait`} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid-noise flex h-full w-full items-center justify-center">
                    <span className="font-display text-8xl text-bone/[0.14]" aria-hidden>{member.full_name.charAt(0)}</span>
                  </div>
                )}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="eyebrow text-ember-300">Published team profile</p>
              <h1 className="mt-7 font-display text-display-md font-medium leading-[0.98] tracking-[-0.04em] text-bone">
                {member.full_name}
              </h1>
              <p className="mt-5 text-lg text-ember-300">{member.role}</p>
              {member.short_introduction && (
                <p className="mt-8 max-w-2xl text-lg leading-relaxed text-mercury-200">{member.short_introduction}</p>
              )}
              {member.bio && <p className="mt-6 max-w-2xl text-sm leading-[1.9] text-ash">{member.bio}</p>}
              {socials.length > 0 && (
                <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3" aria-label={`Links for ${member.full_name}`}>
                  {socials.map(({ label, href, Icon }) => (
                    <li key={label}>
                      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs text-mercury-300 transition-colors hover:text-bone">
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-b border-[color:var(--line)] py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="01 / Interactive 3D"
              title={model ? <>A profile you can <span className="editorial-emphasis">inspect.</span></> : 'Profile detail.'}
              description={model
                ? 'Drag to rotate and scroll to zoom. The model loads only on this profile page and can be reset or opened fullscreen.'
                : 'No interactive model has been approved for this profile. All published details remain available here.'}
            />
          </Reveal>
          <Reveal className="mt-12">
            <TeamModelViewer src={model} name={member.full_name} settings={member.model_settings} />
          </Reveal>
        </div>
      </section>

      <section className="py-section">
        <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow mb-7">02 / Practice</p>
            <h2 className="font-display text-display-sm font-medium leading-tight text-bone">Approved detail, <span className="editorial-emphasis">without inventing history.</span></h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ash">
              This profile is published with the consent of the person shown. Only the information provided to the studio
              is displayed.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="space-y-10">
              {[
                { label: 'Skills', values: member.skills },
                { label: 'Expertise', values: member.expertise },
                { label: 'Specializations', values: member.specializations },
                { label: 'Technologies', values: member.technologies },
              ].filter((group) => group.values.length > 0).map((group) => (
                <div key={group.label}>
                  <p className="mono-label mb-3 text-[0.65rem] uppercase tracking-[0.18em] text-mercury-500">{group.label}</p>
                  <ul className="flex flex-wrap gap-2" aria-label={`${group.label} for ${member.full_name}`}>
                    {group.values.map((value) => <li key={value}><Tag>{value}</Tag></li>)}
                  </ul>
                </div>
              ))}
              <div className="grid gap-10 sm:grid-cols-2">
                <div>
                  <p className="mono-label mb-5 text-[0.65rem] uppercase tracking-[0.18em] text-mercury-500">Experience</p>
                  <HistoryList entries={member.professional_experience} empty="No professional history has been published." />
                </div>
                <div>
                  <p className="mono-label mb-5 text-[0.65rem] uppercase tracking-[0.18em] text-mercury-500">Education</p>
                  <HistoryList entries={member.education} empty="No education history has been published." />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[color:var(--line)] bg-obsidian/40 py-section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="03 / Contributions"
              title={<>Published work connected <span className="editorial-emphasis">to this profile.</span></>}
              description="Only live, published case studies are linked here."
            />
          </Reveal>
          <Reveal className="mt-12">
            {contributed.length ? (
              <ul className="grid gap-px bg-[color:var(--line)] md:grid-cols-2 lg:grid-cols-3">
                {contributed.map((project) => (
                  <li key={project.id}>
                    <Link href={`/projects/${project.slug}`} className="group flex h-full min-h-[180px] flex-col bg-obsidian p-7 transition-colors duration-180 hover:bg-graphite">
                      <span className="mono-label text-[0.65rem] uppercase tracking-[0.18em] text-ember-300">Case study</span>
                      <h3 className="mt-6 font-display text-xl text-bone">{project.title}</h3>
                      {project.short_description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ash">{project.short_description}</p>}
                      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-xs text-mercury-300">
                        View project <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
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
          </Reveal>
        </div>
      </section>

      <section className="py-section">
        <div className="shell flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <Reveal>
            <p className="font-display text-xl text-bone">{settings.studio_name}</p>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ash">{settings.tagline}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <Button href="/contact">Start a project <ArrowRight className="h-4 w-4" aria-hidden /></Button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
