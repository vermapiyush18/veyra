export const FALLBACK_PROFILE_NAME = 'Account';

function normalizedName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name || name.includes('@')) return null;
  return name;
}

function metadataName(metadata: Record<string, unknown> | null | undefined): string | null {
  if (!metadata) return null;

  for (const key of ['full_name', 'name', 'display_name']) {
    const candidate = normalizedName(metadata[key]);
    if (candidate) return candidate;
  }

  const givenName = normalizedName(metadata.given_name);
  const familyName = normalizedName(metadata.family_name);
  if (givenName && familyName) return `${givenName} ${familyName}`;
  return givenName ?? familyName ?? null;
}

export function resolveProfileName(
  profileName: unknown,
  metadata: Record<string, unknown> | null | undefined,
): string {
  return normalizedName(profileName) ?? metadataName(metadata) ?? FALLBACK_PROFILE_NAME;
}

export function profileInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'VE';
}
