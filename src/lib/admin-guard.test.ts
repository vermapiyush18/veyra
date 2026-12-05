import { describe, expect, it } from 'vitest';
import { canAccessResource, canDeleteContent } from '@/lib/admin-guard';

describe('admin authorization policy', () => {
  it('rejects unknown and viewer roles everywhere', () => {
    for (const action of ['read', 'create', 'update', 'delete'] as const) {
      expect(canAccessResource(null, 'projects', action)).toBe(false);
      expect(canAccessResource('viewer', 'projects', action)).toBe(false);
      expect(canAccessResource('editor', 'unknown-resource', action)).toBe(action !== 'delete');
    }
  });

  it('lets editors read and write content but not delete it', () => {
    for (const resource of ['projects', 'services', 'team', 'testimonials', 'posts', 'categories', 'technologies', 'blog-categories', 'media']) {
      expect(canAccessResource('editor', resource, 'read')).toBe(true);
      expect(canAccessResource('editor', resource, 'create')).toBe(true);
      expect(canAccessResource('editor', resource, 'update')).toBe(true);
      expect(canAccessResource('editor', resource, 'delete')).toBe(false);
    }
  });

  it('restricts settings, inquiries, notes, data requests and service categories to administrators', () => {
    for (const resource of ['settings', 'inquiries', 'notes', 'data-requests', 'service-categories']) {
      for (const action of ['read', 'create', 'update', 'delete'] as const) {
        expect(canAccessResource('editor', resource, action)).toBe(false);
        expect(canAccessResource('admin', resource, action)).toBe(true);
      }
    }
  });

  it('keeps deletion administrator-only', () => {
    expect(canDeleteContent('admin')).toBe(true);
    expect(canDeleteContent('editor')).toBe(false);
    expect(canAccessResource('admin', 'projects', 'delete')).toBe(true);
  });
});
