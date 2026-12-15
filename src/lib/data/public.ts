import { cache } from 'react';
import { DEFAULT_SETTINGS, DEFAULT_SERVICES } from '@/lib/defaults';
import { isSupabaseConfigured } from '@/lib/env';
import { getPublicSupabase } from '@/lib/supabase/public';
import type {
  BlogPost,
  Category,
  Project,
  Service,
  SiteSettings,
  TeamContributedProject,
  TeamHistoryEntry,
  TeamMember,
  TeamModelSettings,
  TeamSocialLinks,
  Technology,
  Testimonial,
} from '@/lib/types';
import { jsonObject, jsonObjectArray, slugify, stringArray } from '@/lib/utils';

function logDataError(scope: string, error: { message?: string } | null) {
  if (error?.message && process.env.NODE_ENV === 'development') {
    console.warn(`[data:${scope}]`, error.message);
  }
}

const NARRATIVE_SETTINGS = ['studio_name', 'tagline', 'description', 'footer_text', 'seo_title', 'seo_description'] as const;

/**
 * Hosted settings currently store empty strings for unpublished fields. Empty
 * strings must not erase safe studio copy: contact/social fields stay blank so
 * the owner cannot be misrepresented, while narrative and SEO fields fall back
 * to the reviewed defaults instead of rendering empty headings or metadata.
 */
function mergePublicSettings(row: Partial<SiteSettings>): SiteSettings {
  const merged: SiteSettings = { ...DEFAULT_SETTINGS, ...row, id: 1 };
  for (const key of NARRATIVE_SETTINGS) {
    if (!merged[key]?.trim()) merged[key] = DEFAULT_SETTINGS[key];
  }
  if (!merged.theme_accent?.trim()) merged.theme_accent = DEFAULT_SETTINGS.theme_accent;
  return merged;
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  const supabase = getPublicSupabase();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase.rpc('get_public_site_settings');
  if (error || !data || typeof data !== 'object') {
    logDataError('settings', error);
    return DEFAULT_SETTINGS;
  }
  const row = Object.fromEntries(
    Object.entries(data as Record<string, unknown>).filter(([, value]) => value !== null && value !== undefined),
  ) as Partial<SiteSettings>;
  return mergePublicSettings(row);
});

export const getPublishedServices = cache(async (): Promise<Service[]> => {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SERVICES.map((service) => ({ ...service, status: 'published' as const, id: service.slug }));
  }
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('status', 'published')
    .order('display_order', { ascending: true });
  if (error) {
    logDataError('services', error);
    return [];
  }
  return (data ?? []).map((row) => ({
    ...(row as Omit<Service, 'features' | 'technologies'>),
    features: stringArray(row.features),
    technologies: stringArray(row.technologies),
  }));
});

export const getProjectCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('project_categories').select('*').order('display_order');
  if (error) {
    logDataError('project-categories', error);
    return [];
  }
  return (data ?? []) as Category[];
});

export const getTechnologies = cache(async (): Promise<Technology[]> => {
  if (!isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('technologies').select('*').order('display_order');
  if (error) {
    logDataError('technologies', error);
    return [];
  }
  return (data ?? []) as Technology[];
});

const PROJECT_SELECT = `
  *,
  category:project_categories(id, name, slug),
  technologies:project_technologies(technology_id, technologies(id, name, slug)),
  media:project_media(*)
`;

type ProjectRow = Omit<Project, 'technologies' | 'media'> & {
  technologies?: Array<{ technologies: { id: string; name: string; slug: string } | null }> | null;
  media?: Project['media'] | null;
};

function normalizeProject(row: ProjectRow): Project {
  const technologies = (row.technologies ?? [])
    .map((link) => link.technologies)
    .filter((item): item is { id: string; name: string; slug: string } => Boolean(item));
  return {
    ...row,
    key_features: stringArray(row.key_features),
    technologies,
    media: (row.media ?? []).slice().sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
  };
}

export const getPublishedProjects = cache(async (): Promise<Project[]> => {
  if (!isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) {
    logDataError('projects', error);
    return [];
  }
  return (data ?? []).map((row) => normalizeProject(row as ProjectRow));
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = getPublicSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) {
    logDataError('project-detail', error);
    return null;
  }
  return data ? normalizeProject(data as ProjectRow) : null;
});

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function teamHistoryEntries(value: unknown): TeamHistoryEntry[] {
  return jsonObjectArray(value)
    .map((item) => ({
      title: textOrNull(item.title) ?? undefined,
      organization: textOrNull(item.organization) ?? undefined,
      period: textOrNull(item.period) ?? undefined,
      description: textOrNull(item.description) ?? undefined,
    }))
    .filter((item) => item.title || item.organization || item.description);
}

function teamContributedProjects(value: unknown): TeamContributedProject[] {
  return jsonObjectArray(value)
    .map((item) => ({
      title: textOrNull(item.title) ?? undefined,
      slug: textOrNull(item.slug) ?? undefined,
      role: textOrNull(item.role) ?? undefined,
      year: textOrNull(item.year) ?? undefined,
    }))
    .filter((item) => item.title || item.slug);
}

function teamSocialLinks(value: unknown): TeamSocialLinks {
  const raw = jsonObject(value);
  return {
    linkedin: textOrNull(raw.linkedin),
    github: textOrNull(raw.github),
    portfolio: textOrNull(raw.portfolio),
    x: textOrNull(raw.x),
    instagram: textOrNull(raw.instagram),
    website: textOrNull(raw.website),
  };
}

function teamModelSettings(value: unknown): TeamModelSettings {
  const raw = jsonObject(value);
  return {
    autoRotate: booleanOr(raw.autoRotate, true),
    autoRotateSpeed: numberOr(raw.autoRotateSpeed, 0.6),
    scale: numberOr(raw.scale, 1),
    cameraDistance: numberOr(raw.cameraDistance, 4.2),
    background: booleanOr(raw.background, false),
  };
}

function normalizeTeamMember(row: Record<string, unknown>): TeamMember {
  const id = String(row.id ?? '');
  const fullName = String(row.full_name ?? 'Unpublished profile');
  const socialLinks = teamSocialLinks(row.social_links);
  return {
    id,
    slug: textOrNull(row.slug) ?? slugify(fullName) ?? id,
    full_name: fullName,
    role: String(row.role ?? 'Team member'),
    short_introduction: textOrNull(row.short_introduction),
    bio: textOrNull(row.bio),
    avatar_path: textOrNull(row.avatar_path),
    original_photo_path: null,
    skills: stringArray(row.skills),
    expertise: stringArray(row.expertise),
    specializations: stringArray(row.specializations),
    technologies: stringArray(row.technologies),
    contributed_projects: teamContributedProjects(row.contributed_projects),
    professional_experience: teamHistoryEntries(row.professional_experience),
    education: teamHistoryEntries(row.education),
    social_links: {
      ...socialLinks,
      linkedin: socialLinks.linkedin ?? textOrNull(row.linkedin_url),
      github: socialLinks.github ?? textOrNull(row.github_url),
      portfolio: socialLinks.portfolio ?? textOrNull(row.portfolio_url),
    },
    linkedin_url: textOrNull(row.linkedin_url),
    github_url: textOrNull(row.github_url),
    portfolio_url: textOrNull(row.portfolio_url),
    model_url: textOrNull(row.model_url),
    model_path: textOrNull(row.model_path),
    original_model_path: null,
    model_settings: teamModelSettings(row.model_settings),
    display_order: numberOr(row.display_order, 0),
    visibility: row.visibility === 'published' ? 'published' : 'hidden',
    consent_confirmed: booleanOr(row.consent_confirmed, false),
  };
}

export const getTeamMembers = cache(async (): Promise<TeamMember[]> => {
  if (!isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('visibility', 'published')
    .eq('consent_confirmed', true)
    .order('display_order', { ascending: true });
  if (error) {
    logDataError('team', error);
    return [];
  }
  return (data ?? []).map((row) => normalizeTeamMember(row as Record<string, unknown>));
});

export const getTeamMemberBySlug = cache(async (slug: string): Promise<TeamMember | null> => {
  const members = await getTeamMembers();
  return members.find((member) => member.slug === slug) ?? null;
});

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const settings = await getSettings();
  if (!settings.testimonials_enabled || !isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('published', true)
    .eq('approved', true)
    .order('display_order', { ascending: true });
  if (error) {
    logDataError('testimonials', error);
    return [];
  }
  return (data ?? []) as Testimonial[];
});

export const getBlogCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('blog_categories').select('*').order('display_order').order('name');
  if (error) {
    logDataError('blog-categories', error);
    return [];
  }
  return (data ?? []) as Category[];
});

type BlogRow = Omit<BlogPost, 'tags' | 'category'> & {
  tags?: unknown;
  category?: { id: string; name: string; slug: string } | null;
};

export const getPublishedPosts = cache(async (): Promise<BlogPost[]> => {
  const settings = await getSettings();
  if (!settings.insights_enabled || !isSupabaseConfigured()) return [];
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(id, name, slug)')
    .eq('status', 'published')
    .order('display_order', { ascending: true })
    .order('published_at', { ascending: false });
  if (error) {
    logDataError('blog-posts', error);
    return [];
  }
  return (data ?? []).map((row) => ({
    ...(row as BlogRow),
    tags: stringArray(row.tags),
  }));
});

export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const settings = await getSettings();
  if (!settings.insights_enabled || !isSupabaseConfigured()) return null;
  const supabase = getPublicSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(id, name, slug)')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) {
    logDataError('blog-detail', error);
    return null;
  }
  if (!data) return null;
  return { ...(data as BlogRow), tags: stringArray(data.tags) };
});
