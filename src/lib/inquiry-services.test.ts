import { describe, expect, it } from 'vitest';
import { INQUIRY_SERVICE_GROUPS, INQUIRY_SERVICE_OPTIONS } from '@/lib/defaults';
import {
  CUSTOM_REQUIREMENT_MAX,
  OTHER_SERVICE,
  displayInquiryService,
  isCustomRequirementVisible,
  normalizeInquirySubmission,
  requestTypeLabel,
  resolveInitialInquiryService,
  sourceFromRequestType,
} from '@/lib/inquiry-services';
import { inquirySchema } from '@/lib/validation';

const EXPECTED_GROUPS = [
  ['Studio services', [
    'Website Development',
    'Web Application Development',
    'Mobile App Development',
    'AI & Machine Learning',
    'UI/UX Design',
    'E-commerce Solutions',
    'Automation & Business Tools',
    'Branding & Identity',
  ]],
  ['Other', ['Other']],
] as const;

function validInquiry(overrides: Record<string, unknown> = {}) {
  return {
    request_type: 'project',
    full_name: 'Ada Lovelace',
    email: 'ada@example.com',
    service: 'Website Development',
    project_description: 'We need a secure web application with a documented API and analytics.',
    privacy_consent: true,
    ...overrides,
  };
}

describe('contact inquiry service catalogue', () => {
  it('exposes every predefined service in the specified groups without duplicates', () => {
    expect(INQUIRY_SERVICE_GROUPS.map((group) => [group.label, [...group.options]])).toEqual(EXPECTED_GROUPS);
    expect(INQUIRY_SERVICE_OPTIONS).toHaveLength(9);
    expect(new Set(INQUIRY_SERVICE_OPTIONS).size).toBe(INQUIRY_SERVICE_OPTIONS.length);
    expect(INQUIRY_SERVICE_OPTIONS).not.toContain('Consultation request');
    expect(INQUIRY_SERVICE_OPTIONS).not.toContain('Not specified');
  });

  it('shows the custom field only for Other', () => {
    expect(isCustomRequirementVisible(OTHER_SERVICE)).toBe(true);
    expect(isCustomRequirementVisible('Website Development')).toBe(false);
    expect(isCustomRequirementVisible('')).toBe(false);
  });

  it('requires a non-empty custom requirement when Other is selected', () => {
    expect(inquirySchema.safeParse(validInquiry({ service: OTHER_SERVICE })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ service: OTHER_SERVICE, custom_requirement: '   ' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ service: OTHER_SERVICE, custom_requirement: 'AI' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ service: OTHER_SERVICE, custom_requirement: 'Data Cleaning' })).success).toBe(true);
    expect(inquirySchema.safeParse(validInquiry({ service: OTHER_SERVICE, custom_requirement: 'x'.repeat(CUSTOM_REQUIREMENT_MAX + 1) })).success).toBe(false);
  });

  it('does not require a custom requirement for predefined services', () => {
    expect(inquirySchema.safeParse(validInquiry()).success).toBe(true);
    expect(inquirySchema.safeParse(validInquiry({ custom_requirement: 'Data Cleaning' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ custom_requirement: '   ' })).success).toBe(true);
  });

  it('rejects missing, invalid or malformed service and request type values', () => {
    expect(inquirySchema.safeParse(validInquiry({ service: '' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ service: 'Made up service' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ request_type: '' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ request_type: 'consultation', service: OTHER_SERVICE, custom_requirement: 'Data Cleaning and Management' })).success).toBe(true);
  });

  it('persists the custom requirement and keeps request type independent from service', () => {
    const parsed = inquirySchema.parse(validInquiry({
      request_type: 'consultation',
      service: OTHER_SERVICE,
      custom_requirement: '  Data Cleaning and Data Management  ',
    }));
    const submission = normalizeInquirySubmission(parsed);
    expect(submission).toEqual({
      service: OTHER_SERVICE,
      custom_requirement: 'Data Cleaning and Data Management',
      source: 'consultation',
    });
    expect(normalizeInquirySubmission(inquirySchema.parse(validInquiry())).custom_requirement).toBeNull();
    expect(sourceFromRequestType('project')).toBe('contact');
  });

  it('allows consultation requests with any valid service', () => {
    const consultation = inquirySchema.parse(validInquiry({
      request_type: 'consultation',
      service: 'Web Application Development',
    }));
    expect(normalizeInquirySubmission(consultation).source).toBe('consultation');
    expect(requestTypeLabel('contact', 'Website Development')).toBe('Project inquiry');
    expect(requestTypeLabel('consultation', 'Website Development')).toBe('Consultation request');
  });

  it('presents legacy and custom inquiry values clearly to administrators', () => {
    expect(displayInquiryService(OTHER_SERVICE, 'Data Cleaning and Data Management')).toEqual({
      service: OTHER_SERVICE,
      detail: 'Data Cleaning and Data Management',
    });
    expect(displayInquiryService('Consultation request', null).service).toBe('Not specified');
    expect(requestTypeLabel('contact', 'Consultation request')).toBe('Consultation request');
    expect(requestTypeLabel('consultation', null)).toBe('Consultation request');
  });

  it('resolves deep links into compatible form values', () => {
    expect(resolveInitialInquiryService('Data Cleaning')).toEqual({
      service: OTHER_SERVICE, customRequirement: 'Data Cleaning', requestType: 'project',
    });
    expect(resolveInitialInquiryService('Consultation request')).toEqual({
      service: '', customRequirement: '', requestType: 'consultation',
    });
    expect(resolveInitialInquiryService('Android and iOS App Development')).toEqual({
      service: 'Mobile App Development', customRequirement: '', requestType: 'project',
    });
    expect(resolveInitialInquiryService('Legacy Service', ['Legacy Service'])).toEqual({
      service: OTHER_SERVICE, customRequirement: 'Legacy Service', requestType: 'project',
    });
  });

  it('keeps the original inquiry validation rules operational', () => {
    expect(inquirySchema.safeParse(validInquiry({ email: 'bad' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ project_description: 'short' })).success).toBe(false);
    expect(inquirySchema.safeParse(validInquiry({ custom_requirement: '' })).success).toBe(true);
    expect(inquirySchema.safeParse(validInquiry({ privacy_consent: false })).success).toBe(false);
  });
});
