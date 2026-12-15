import { describe, expect, it } from 'vitest';
import { publicMediaUrl } from './media';

describe('publicMediaUrl', () => {
  it('keeps local public assets as root-relative URLs', () => {
    expect(publicMediaUrl('/og-veyra.png')).toBe('/og-veyra.png');
  });

  it('keeps absolute remote URLs unchanged', () => {
    expect(publicMediaUrl('https://cdn.example/image.jpg')).toBe('https://cdn.example/image.jpg');
  });

  it('returns null for an empty path', () => {
    expect(publicMediaUrl(null)).toBeNull();
  });
});
