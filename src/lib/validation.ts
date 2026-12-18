import { z } from 'zod';
import {
  CUSTOM_REQUIREMENT_MAX,
  CUSTOM_REQUIREMENT_MIN,
  INQUIRY_SERVICE_SET,
  OTHER_SERVICE,
  type InquiryRequestType,
} from './inquiry-services';
import { isValidPhoneCountry, isValidPhoneForCountry, normalizePhoneNumber } from './phone';
import { stripControlCharacters } from './sanitize';

const sanitizedText = (schema: z.ZodString) => z.string().transform(stripControlCharacters).pipe(schema);
const optionalText = (max: number) => sanitizedText(z.string().trim().max(max)).optional().nullable();
const requiredText = (min: number, max: number) => sanitizedText(
  z.string().trim()
    .min(min, min <= 1 ? 'This field is required.' : 'This entry is too short.')
    .max(max, 'This entry is too long.'),
);
const safeUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
      return false;
    }
  });

const mediaUrl = z.string().trim().min(1).max(2000).refine((value) => {
  if (/^https?:\/\//i.test(value)) return safeUrl.safeParse(value).success;
  return !value.includes('://') && !value.includes('..') && /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(value);
}, 'Use a public URL or a storage path.');

const stringList = z.array(z.string().trim().min(1).max(120)).max(40);

const inquiryRequestType = z.enum(['project', 'consultation'], { error: 'Choose a request type.' });

const inquiryService = z.string().trim()
  .min(1, 'Please select a service.')
  .refine((value) => INQUIRY_SERVICE_SET.has(value), 'Select a service from the list.');

type InquiryInput = {
  request_type: InquiryRequestType;
  service: string;
  custom_requirement?: string | null;
};

function refineInquiryRequirement(input: InquiryInput, ctx: z.RefinementCtx) {
  const customRequirement = input.custom_requirement?.trim() ?? '';
  if (input.service === OTHER_SERVICE) {
    if (customRequirement.length < CUSTOM_REQUIREMENT_MIN) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['custom_requirement'],
        message: `Please describe your requirement in at least ${CUSTOM_REQUIREMENT_MIN} characters.`,
      });
    }
    return;
  }
  if (customRequirement.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['custom_requirement'],
      message: 'Clear the custom requirement or select Other.',
    });
  }
}

const inquiryBase = z.object({
  request_type: inquiryRequestType,
  full_name: sanitizedText(
    z.string().trim()
      .min(2, 'Please enter your full name.')
      .max(160, 'Please keep your name under 160 characters.'),
  ),
  email: sanitizedText(
    z.string().trim()
      .min(1, 'Please enter your email address.')
      .email('Enter a valid email address.')
      .max(320, 'Please keep your email address under 320 characters.'),
  ),
  service: inquiryService,
  custom_requirement: sanitizedText(z.string().trim().max(CUSTOM_REQUIREMENT_MAX)).default(''),
  project_description: sanitizedText(
    z.string().trim()
      .min(20, 'Please describe your project in at least 20 characters.')
      .max(10000, 'Please keep the description under 10,000 characters.'),
  ),
  privacy_consent: z.boolean().refine((value) => value === true, {
    message: 'You must agree to the Privacy Policy.',
  }),
  website: z.string().optional(),
});

export const inquirySchema = inquiryBase.superRefine(refineInquiryRequirement);

export const consultationSchema = inquiryBase
  .extend({ request_type: z.literal('consultation') })
  .superRefine(refineInquiryRequirement);

export const authSignInSchema = z.object({
  email: sanitizedText(
    z.string().trim()
      .min(1, 'Please enter your email address.')
      .email('Enter a valid email address.')
      .max(320, 'Please keep your email address under 320 characters.'),
  ),
  password: z.string()
    .min(1, 'Enter your password.')
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
});

export const authSignUpSchema = z.object({
  full_name: sanitizedText(z.string().trim().min(1, 'Enter your full name.').max(160, 'Full name is too long.')),
  email: sanitizedText(z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email address.').max(320)),
  phone: sanitizedText(z.string().trim().min(1, 'Enter your phone number.').max(40, 'Phone number is too long.')),
  phone_country: z.string().trim().min(2, 'Select a country code.').max(2, 'Select a country code.')
    .transform((value) => value.toUpperCase())
    .refine(isValidPhoneCountry, 'Select a valid country code.'),
  password: z.string().min(1, 'Enter a password.').min(8, 'Password must be at least 8 characters.').max(128, 'Password is too long.'),
  confirm_password: z.string().min(1, 'Confirm your password.').min(8, 'Password must be at least 8 characters.').max(128, 'Password is too long.'),
  privacy_consent: z.boolean().refine((value) => value === true, { message: 'You must agree to the Privacy Policy.' }),
}).superRefine((value, ctx) => {
  if (!isValidPhoneForCountry(value.phone, value.phone_country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['phone'],
      message: 'Enter a valid phone number for the selected country.',
    });
  }
  if (value.password !== value.confirm_password) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirm_password'],
      message: 'Passwords do not match.',
    });
  }
}).transform((value) => ({
  ...value,
  phone: normalizePhoneNumber(value.phone, value.phone_country) ?? value.phone,
}));

export const authForgotPasswordSchema = z.object({
  email: sanitizedText(
    z.string().trim()
      .min(1, 'Please enter your email address.')
      .email('Enter a valid email address.')
      .max(320, 'Please keep your email address under 320 characters.'),
  ),
});

export const projectSchema = z.object({
  title: requiredText(2, 200),
  slug: z.string().trim().min(2).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.'),
  short_description: optionalText(600),
  full_description: optionalText(20000),
  cover_image: optionalText(2000),
  thumbnail: optionalText(2000),
  video_url: optionalText(2000),
  category_id: z.string().uuid().optional().nullable(),
  client_name: optionalText(160),
  completed_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  live_url: safeUrl.optional().nullable(),
  github_url: safeUrl.optional().nullable(),
  objectives: optionalText(10000),
  challenges: optionalText(10000),
  solutions: optionalText(10000),
  key_features: stringList.default([]),
  design_approach: optionalText(10000),
  results: optionalText(10000),
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  seo_title: optionalText(200),
  seo_description: optionalText(400),
  display_order: z.number().int().min(-1000).max(100000).default(0),
  technologies: z.array(z.string().uuid()).max(40).default([]),
  media: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        media_type: z.enum(['image', 'video']),
        url: mediaUrl,
        alt_text: optionalText(300),
        caption: optionalText(300),
        display_order: z.number().int().min(-1000).max(100000).default(0),
      }),
    )
    .max(40)
    .default([]),
});

export const serviceSchema = z.object({
  name: requiredText(2, 160),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.'),
  short_description: optionalText(600),
  description: optionalText(12000),
  icon: optionalText(60),
  category: requiredText(2, 80).default('Development'),
  features: stringList.default([]),
  technologies: stringList.default([]),
  cover_image: optionalText(2000),
  status: z.enum(['draft', 'published']).default('draft'),
  display_order: z.number().int().min(-1000).max(100000).default(0),
});

const teamSlug = z.string().trim().max(160).refine(
  (value) => !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
  'Use a lowercase slug such as ada-lovelace.',
);

const teamHistoryEntrySchema = z.object({
  title: z.string().trim().max(200).optional().nullable(),
  organization: z.string().trim().max(200).optional().nullable(),
  period: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
});

const teamContributedProjectSchema = z.object({
  title: z.string().trim().max(220).optional().nullable(),
  slug: z.string().trim().max(220).optional().nullable(),
  role: z.string().trim().max(160).optional().nullable(),
  year: z.string().trim().max(40).optional().nullable(),
});

const teamSocialLinksSchema = z.object({
  linkedin: safeUrl.optional().nullable(),
  github: safeUrl.optional().nullable(),
  portfolio: safeUrl.optional().nullable(),
  x: safeUrl.optional().nullable(),
  instagram: safeUrl.optional().nullable(),
  website: safeUrl.optional().nullable(),
});

const teamModelSettingsSchema = z.object({
  autoRotate: z.boolean().optional(),
  autoRotateSpeed: z.number().min(0).max(4).optional(),
  scale: z.number().min(0.01).max(20).optional(),
  cameraDistance: z.number().min(0.5).max(30).optional(),
  background: z.boolean().optional(),
});

export const teamMemberSchema = z.object({
  full_name: requiredText(2, 160),
  slug: teamSlug.optional().nullable(),
  role: requiredText(2, 160),
  short_introduction: optionalText(500),
  bio: optionalText(4000),
  avatar_path: optionalText(2000),
  original_photo_path: optionalText(2000),
  skills: stringList.default([]),
  expertise: stringList.default([]),
  specializations: stringList.default([]),
  technologies: stringList.default([]),
  contributed_projects: z.array(teamContributedProjectSchema).max(40).default([]),
  professional_experience: z.array(teamHistoryEntrySchema).max(40).default([]),
  education: z.array(teamHistoryEntrySchema).max(40).default([]),
  social_links: teamSocialLinksSchema.default({}),
  linkedin_url: safeUrl.optional().nullable(),
  github_url: safeUrl.optional().nullable(),
  portfolio_url: safeUrl.optional().nullable(),
  model_url: optionalText(2000),
  model_path: optionalText(2000),
  original_model_path: optionalText(2000),
  model_settings: teamModelSettingsSchema.default({}),
  display_order: z.number().int().min(-1000).max(100000).default(0),
  visibility: z.enum(['hidden', 'published']).default('hidden'),
  consent_confirmed: z.boolean().default(false),
});

export const testimonialSchema = z.object({
  client_name: requiredText(2, 160),
  client_role: optionalText(160),
  company: optionalText(160),
  quote: requiredText(10, 3000),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  approved: z.boolean().default(false),
  published: z.boolean().default(false),
  display_order: z.number().int().min(-1000).max(100000).default(0),
});

export const blogPostSchema = z.object({
  title: requiredText(2, 220),
  slug: z.string().trim().min(2).max(220).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.'),
  excerpt: optionalText(800),
  content: optionalText(60000),
  cover_image: optionalText(2000),
  category_id: z.string().uuid().optional().nullable(),
  tags: stringList.default([]),
  status: z.enum(['draft', 'published']).default('draft'),
  seo_title: optionalText(200),
  seo_description: optionalText(400),
  display_order: z.number().int().min(-1000).max(100000).default(0),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'in_progress', 'completed', 'archived']).optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
  note: z.string().trim().min(1).max(5000).optional(),
});

export const inquiryNoteSchema = z.object({
  note: z.string().trim().min(1).max(5000),
});

export const settingsSchema = z.object({
  studio_name: requiredText(2, 160),
  tagline: optionalText(300),
  description: optionalText(2000),
  email: optionalText(200),
  whatsapp_number: optionalText(60),
  phone: optionalText(60),
  address: optionalText(300),
  social_linkedin: safeUrl.optional().nullable(),
  social_instagram: safeUrl.optional().nullable(),
  social_github: safeUrl.optional().nullable(),
  social_x: safeUrl.optional().nullable(),
  logo_path: optionalText(2000),
  announcement_text: optionalText(400),
  announcement_enabled: z.boolean().default(false),
  footer_text: optionalText(600),
  seo_title: optionalText(200),
  seo_description: optionalText(400),
  og_image_path: optionalText(2000),
  insights_enabled: z.boolean().default(true),
  testimonials_enabled: z.boolean().default(true),
  theme_accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#20B89A'),
});

export const categorySchema = z.object({
  name: requiredText(2, 120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: optionalText(600),
  display_order: z.number().int().min(-1000).max(100000).default(0),
});

export const technologySchema = z.object({
  name: requiredText(2, 120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  display_order: z.number().int().min(-1000).max(100000).default(0),
});

export const serviceCategorySchema = z.object({
  name: requiredText(2, 120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.'),
  description: optionalText(600),
  is_active: z.boolean().default(true),
  display_order: z.number().int().min(-1000).max(100000).default(0),
});

export const conversationStartSchema = z.object({
  subject: requiredText(3, 200),
  body: requiredText(1, 8000),
});

export const clientMessageSchema = z.object({
  body: requiredText(1, 8000),
});

export const studioMessageSchema = clientMessageSchema.extend({
  is_internal: z.boolean().default(false),
});

export const conversationMessageSchema = studioMessageSchema;

export const dataRequestSchema = z.object({
  email: sanitizedText(
    z.string().trim()
      .min(1, 'Please enter your email address.')
      .email('Enter a valid email address.')
      .max(320, 'Please keep your email address under 320 characters.'),
  ),
  request_type: z.enum(['access', 'correction', 'deletion', 'portability', 'objection']),
  details: sanitizedText(
    z.string().trim()
      .min(10, 'Please describe your request in at least 10 characters.')
      .max(5000, 'Please keep your request under 5,000 characters.'),
  ),
});

export const dataRequestUpdateSchema = z.object({
  status: z.enum(['new', 'in_review', 'completed', 'rejected']),
});

export const dataRequestStatusSchema = z.object({
  reference: z.string().regex(/^VR-[A-Z0-9]{10}$/),
  token: z.string().regex(/^[0-9a-f]{64}$/),
});

export const attachmentMetaSchema = z.object({
  action: z.enum(['url', 'register']),
  inquiry_id: z.string().uuid(),
  upload_token: z.string().uuid(),
  file_name: requiredText(1, 200),
  mime_type: z.string().trim().min(1).max(120),
  size_bytes: z.number().int().positive().max(10485760),
  path: z.string().trim().min(1).max(500).optional(),
});

export const attachmentUploadSchema = z.object({
  inquiry_id: z.string().uuid(),
  upload_token: z.string().uuid(),
  file_name: requiredText(1, 200),
  mime_type: z.string().trim().min(1).max(120),
  size_bytes: z.number().int().positive().max(10485760),
});

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Invalid input.';
}
