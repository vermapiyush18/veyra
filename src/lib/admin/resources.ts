import type { z } from 'zod';
import {
  blogPostSchema, categorySchema, dataRequestUpdateSchema, serviceSchema, serviceCategorySchema,
  settingsSchema, teamMemberSchema, technologySchema, testimonialSchema, projectSchema,
} from '@/lib/validation';

export const CONTENT_RESOURCES = [
  'projects', 'services', 'team', 'testimonials', 'posts', 'categories', 'service-categories', 'technologies',
] as const;

export type ContentResource = (typeof CONTENT_RESOURCES)[number];

export const RESOURCE_TABLE: Record<ContentResource | 'blog-categories' | 'inquiries' | 'media' | 'settings' | 'notes' | 'data-requests', string> = {
  projects: 'projects',
  services: 'services',
  team: 'team_members',
  testimonials: 'testimonials',
  posts: 'blog_posts',
  categories: 'project_categories',
  'blog-categories': 'blog_categories',
  'service-categories': 'service_categories',
  technologies: 'technologies',
  inquiries: 'inquiries',
  media: 'media_assets',
  settings: 'site_settings',
  notes: 'inquiry_notes',
  'data-requests': 'data_requests',
};

export const RESOURCE_SCHEMA: Partial<Record<ContentResource | 'blog-categories' | 'data-requests', z.ZodTypeAny>> = {
  projects: projectSchema,
  services: serviceSchema,
  team: teamMemberSchema,
  testimonials: testimonialSchema,
  posts: blogPostSchema,
  categories: categorySchema,
  technologies: technologySchema,
  'blog-categories': categorySchema,
  'service-categories': serviceCategorySchema,
  'data-requests': dataRequestUpdateSchema,
};

export function isContentResource(value: string): value is ContentResource | 'blog-categories' {
  return (CONTENT_RESOURCES as readonly string[]).includes(value) || value === 'blog-categories';
}

export function isManageableResource(value: string): value is ContentResource | 'blog-categories' | 'inquiries' | 'media' | 'settings' | 'notes' | 'data-requests' {
  return Object.prototype.hasOwnProperty.call(RESOURCE_TABLE, value);
}

export function cleanPayload<T extends Record<string, unknown>>(payload: T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
}

export function parseJsonb<T = unknown>(value: unknown): T | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}
