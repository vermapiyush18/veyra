import { INQUIRY_SERVICE_OPTIONS } from '@/lib/defaults';

export const OTHER_SERVICE = 'Other' as const;
export const CUSTOM_REQUIREMENT_MIN = 3;
export const CUSTOM_REQUIREMENT_MAX = 1000;

export type InquiryRequestType = 'project' | 'consultation';
export type InquirySource = 'contact' | 'consultation';

export const INQUIRY_SERVICE_SET = new Set<string>(INQUIRY_SERVICE_OPTIONS);

type ServiceDisplay = { service: string; detail: string };

type InitialInquirySelection = {
  service: string;
  customRequirement: string;
  requestType: InquiryRequestType;
};

const LEGACY_SERVICE_ALIASES: Record<string, string> = {
  'android and ios app development': 'Mobile App Development',
  'ai and machine learning solutions': 'AI & Machine Learning',
  'e-commerce development': 'E-commerce Solutions',
  'e-commerce website development': 'E-commerce Solutions',
  'automation and business tools': 'Automation & Business Tools',
  'business automation': 'Automation & Business Tools',
  'workflow automation': 'Automation & Business Tools',
  'branding and logo design': 'Branding & Identity',
  'logo design & branding': 'Branding & Identity',
  'api development and integration': 'Web Application Development',
  'api development': 'Web Application Development',
  'full stack web development': 'Web Application Development',
  'software development': 'Web Application Development',
  'backend development': 'Web Application Development',
  'frontend development': 'Website Development',
  'website redesign': 'Website Development',
  'cloud solutions and deployment': 'Automation & Business Tools',
  'website maintenance and support': 'Website Development',
  'website maintenance': 'Website Development',
  'seo and performance optimization': 'Website Development',
  'data analytics and business intelligence': 'AI & Machine Learning',
  'business intelligence': 'AI & Machine Learning',
};

const LEGACY_CUSTOM_SERVICES = new Set([
  'data analysis',
  'data cleaning',
  'data management',
  'data visualization',
  'excel solutions',
  'power bi dashboards',
  'ai integration',
  'ai automation',
  'ai video generation',
  'ai image generation',
  'video editing',
  'image editing',
  'graphic design',
  'content writing',
  'social media content',
  'digital consulting',
  'cybersecurity improvements',
]);

export function isCustomRequirementVisible(service: string | null | undefined): boolean {
  return service === OTHER_SERVICE;
}

export function sourceFromRequestType(requestType: InquiryRequestType): InquirySource {
  return requestType === 'consultation' ? 'consultation' : 'contact';
}

export function requestTypeFromSource(source: string | null | undefined, service?: string | null): InquiryRequestType {
  return source === 'consultation' || service === 'Consultation request' ? 'consultation' : 'project';
}

export function requestTypeLabel(source: string | null | undefined, service?: string | null): string {
  return requestTypeFromSource(source, service) === 'consultation' ? 'Consultation request' : 'Project inquiry';
}

export function displayInquiryService(service: string | null | undefined, customRequirement?: string | null): ServiceDisplay {
  if (isCustomRequirementVisible(service)) {
    return { service: OTHER_SERVICE, detail: customRequirement?.trim() || 'Not specified' };
  }
  if (!service || service === 'Consultation request' || service === 'Not specified') {
    return { service: 'Not specified', detail: '' };
  }
  return { service, detail: '' };
}

export function normalizeInquirySubmission(input: {
  request_type: InquiryRequestType;
  service: string;
  custom_requirement?: string | null;
}): { service: string; custom_requirement: string | null; source: InquirySource } {
  const customRequirement = input.custom_requirement?.trim() || null;
  return {
    service: input.service,
    custom_requirement: isCustomRequirementVisible(input.service) ? customRequirement : null,
    source: sourceFromRequestType(input.request_type),
  };
}

export function resolveInitialInquiryService(
  requested: string | null | undefined,
  publishedServiceNames: readonly string[] = [],
): InitialInquirySelection {
  const fallback: InitialInquirySelection = { service: '', customRequirement: '', requestType: 'project' };
  const query = requested?.trim();
  if (!query) return fallback;
  if (query === 'Consultation request') return { ...fallback, requestType: 'consultation' };
  if (query === OTHER_SERVICE) return { ...fallback, service: OTHER_SERVICE };

  const normalized = query.toLowerCase();
  const direct = INQUIRY_SERVICE_OPTIONS.find((name) => name.toLowerCase() === normalized);
  if (direct) return { ...fallback, service: direct };

  const alias = LEGACY_SERVICE_ALIASES[normalized];
  if (alias) return { ...fallback, service: alias };

  if (LEGACY_CUSTOM_SERVICES.has(normalized)) {
    return { ...fallback, service: OTHER_SERVICE, customRequirement: query };
  }

  const published = publishedServiceNames.find((name) => name.toLowerCase() === normalized);
  if (published) return { ...fallback, service: OTHER_SERVICE, customRequirement: published };

  return fallback;
}
