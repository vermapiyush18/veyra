import { describe, expect, it } from 'vitest';
import { isUuid } from './uuid';

describe('isUuid', () => {
  it('accepts versioned UUIDs with valid variant bits', () => {
    expect(isUuid('f47ac10b-58cc-4372-a567-0e02b2c3d479')).toBe(true);
    expect(isUuid('9F47AC10-B58C-4E72-8A67-0E02B2C3D479')).toBe(true);
  });

  it('rejects malformed, wildcard and non-string values', () => {
    expect(isUuid('------------------------------------')).toBe(false);
    expect(isUuid('f47ac10b-58cc-0372-a567-0e02b2c3d479')).toBe(false);
    expect(isUuid('f47ac10b-58cc-4372-c567-0e02b2c3d479')).toBe(false);
    expect(isUuid('f47ac10b58cc4372a5670e02b2c3d479')).toBe(false);
    expect(isUuid(null)).toBe(false);
  });
});
