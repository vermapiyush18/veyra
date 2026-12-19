export const SITE_ENVIRONMENT_SCENES = [
  'services',
  'projects',
  'team',
  'process',
  'about',
  'insights',
  'contact',
  'privacy',
  'terms',
  'cookies',
  'data-requests',
  'service-detail',
  'project-detail',
  'team-profile',
  'article',
  'profile',
  'not-found',
] as const;

export type SiteEnvironmentScene = (typeof SITE_ENVIRONMENT_SCENES)[number];

export type SiteEnvironmentMotion = {
  scroll: number;
  pointerX: number;
  pointerY: number;
};

export const SITE_ENVIRONMENT_META: Record<
  SiteEnvironmentScene,
  { label: string; accent: string; accent2: string; anchor: 'right' | 'left' }
> = {
  services: { label: 'Capability architecture', accent: '#36d8be', accent2: '#72d9f2', anchor: 'right' },
  projects: { label: 'Exhibition vault', accent: '#72d9f2', accent2: '#4f7fe0', anchor: 'right' },
  team: { label: 'Intelligence observatory', accent: '#cf7da3', accent2: '#9078c5', anchor: 'right' },
  process: { label: 'Engineering sequence', accent: '#20b89a', accent2: '#72d9f2', anchor: 'right' },
  about: { label: 'Prism archive', accent: '#d8c7a2', accent2: '#cf7da3', anchor: 'right' },
  insights: { label: 'Knowledge observatory', accent: '#9078c5', accent2: '#72d9f2', anchor: 'right' },
  contact: { label: 'Connection portal', accent: '#36d8be', accent2: '#4f7fe0', anchor: 'right' },
  privacy: { label: 'Sealed archive', accent: '#72d9f2', accent2: '#9078c5', anchor: 'right' },
  terms: { label: 'Balanced codex', accent: '#4f7fe0', accent2: '#36d8be', anchor: 'right' },
  cookies: { label: 'Token constellation', accent: '#cf7da3', accent2: '#d8c7a2', anchor: 'right' },
  'data-requests': { label: 'Data relay', accent: '#9078c5', accent2: '#cf7da3', anchor: 'right' },
  'service-detail': { label: 'Capability blueprint', accent: '#36d8be', accent2: '#72d9f2', anchor: 'right' },
  'project-detail': { label: 'Exhibition chamber', accent: '#72d9f2', accent2: '#4f7fe0', anchor: 'right' },
  'team-profile': { label: 'Human constellation', accent: '#cf7da3', accent2: '#d8c7a2', anchor: 'left' },
  article: { label: 'Reading lens', accent: '#9078c5', accent2: '#72d9f2', anchor: 'right' },
  profile: { label: 'Identity matrix', accent: '#d8c7a2', accent2: '#9078c5', anchor: 'right' },
  'not-found': { label: 'Off-axis beacon', accent: '#72d9f2', accent2: '#9078c5', anchor: 'right' },
};

/**
 * Resolve the single environment scene that belongs to a public-site pathname.
 * The homepage keeps its own approved instrument stage and returns `null`.
 */
export function resolveSiteScene(pathname: string | null): SiteEnvironmentScene | null {
  if (!pathname) return null;
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return null;
  if (path === '/services') return 'services';
  if (path.startsWith('/services/')) return 'service-detail';
  if (path === '/projects') return 'projects';
  if (path.startsWith('/projects/')) return 'project-detail';
  if (path === '/team') return 'team';
  if (path.startsWith('/team/')) return 'team-profile';
  if (path === '/process') return 'process';
  if (path === '/about') return 'about';
  if (path === '/blog' || path === '/insights') return 'insights';
  if (path.startsWith('/blog/') || path.startsWith('/insights/')) return 'article';
  if (path === '/contact') return 'contact';
  if (path === '/privacy') return 'privacy';
  if (path === '/terms') return 'terms';
  if (path === '/cookies') return 'cookies';
  if (path === '/data-requests') return 'data-requests';
  if (path === '/profile') return 'profile';
  return 'not-found';
}
