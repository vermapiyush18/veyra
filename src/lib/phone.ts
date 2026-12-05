import {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';

export const DEFAULT_PHONE_COUNTRY: CountryCode = 'IN';

export type PhoneCountryOption = {
  code: CountryCode;
  name: string;
  dialCode: string;
};

const supportedCountries = new Set<string>(getCountries());
const regionNames =
  typeof Intl !== 'undefined' && 'DisplayNames' in Intl
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

let cachedOptions: PhoneCountryOption[] | null = null;

function countryName(code: string): string {
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

function dialCodeFor(code: string): string | null {
  if (!supportedCountries.has(code)) return null;
  try {
    return `+${getCountryCallingCode(code as CountryCode)}`;
  } catch {
    return null;
  }
}

export function getPhoneCountryOptions(): PhoneCountryOption[] {
  if (cachedOptions) return cachedOptions;

  const options = getCountries()
    .map((code) => ({
      code,
      name: countryName(code),
      dialCode: dialCodeFor(code) ?? '',
    }))
    .filter((option) => Boolean(option.dialCode))
    .sort((left, right) => left.name.localeCompare(right.name, 'en'));

  const india = options.find((option) => option.code === DEFAULT_PHONE_COUNTRY);
  cachedOptions = india
    ? [india, ...options.filter((option) => option.code !== DEFAULT_PHONE_COUNTRY)]
    : options;

  return cachedOptions;
}

export function isValidPhoneCountry(value: string): boolean {
  return supportedCountries.has(value);
}

export function getDialCode(country: string): string | null {
  return dialCodeFor(country);
}

export function normalizePhoneNumber(value: string, country: string): string | null {
  if (!isValidPhoneCountry(country)) return null;
  const parsed = parsePhoneNumberFromString(value, country as CountryCode);
  if (!parsed || !parsed.isValid()) return null;
  return parsed.number;
}

export function isValidPhoneForCountry(value: string, country: string): boolean {
  if (!isValidPhoneCountry(country)) return false;
  try {
    return isValidPhoneNumber(value, country as CountryCode);
  } catch {
    return false;
  }
}

export function phonePlaceholder(country: string): string {
  if (country === 'IN') return '98765 43210';
  if (country === 'US' || country === 'CA') return '(555) 123-4567';
  if (country === 'GB') return '7700 900123';
  return 'Phone number';
}
