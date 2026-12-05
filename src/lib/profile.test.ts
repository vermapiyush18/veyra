import { describe, expect, it } from 'vitest';
import { FALLBACK_PROFILE_NAME, profileInitials, resolveProfileName } from './profile';

describe('profile name resolution', () => {
  it('prefers the database full name', () => {
    expect(resolveProfileName('Piyush Verma', { full_name: 'PV', name: 'Piyush' })).toBe('Piyush Verma');
  });

  it('falls back to auth metadata full name or name', () => {
    expect(resolveProfileName(null, { full_name: 'Piyush Verma', name: 'PV' })).toBe('Piyush Verma');
    expect(resolveProfileName('', { name: 'Piyush Verma' })).toBe('Piyush Verma');
  });

  it('combines OAuth given and family names', () => {
    expect(resolveProfileName(null, { given_name: 'Piyush', family_name: 'Verma' })).toBe('Piyush Verma');
  });

  it('never uses an email-like value as the display name', () => {
    expect(resolveProfileName('pv9896246@example.com', { name: 'user@example.com' })).toBe(FALLBACK_PROFILE_NAME);
  });

  it('returns initials with a safe fallback', () => {
    expect(profileInitials('Piyush Verma')).toBe('PV');
    expect(profileInitials(FALLBACK_PROFILE_NAME)).toBe('A');
    expect(profileInitials('')).toBe('VE');
  });
});
