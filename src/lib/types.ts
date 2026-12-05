export type PublicationStatus = 'draft' | 'published';
export type InquiryStatus = 'new' | 'contacted' | 'in_progress' | 'completed' | 'archived';
export type InquiryPriority = 'low' | 'normal' | 'high' | 'urgent';
export type ConversationStatus = 'open' | 'waiting_on_client' | 'waiting_on_studio' | 'closed';

export type SiteSettings = {
  id: number;
  studio_name: string;
  tagline: string;
  description: string;
  email: string;
  whatsapp_number: string;
  phone: string;
  address: string;
  social_linkedin: string;
  social_instagram: string;
  social_github: string;
  social_x: string;
  logo_path: string;
  announcement_text: string;
  announcement_enabled: boolean;
  footer_text: string;
  seo_title: string;
  seo_description: string;
  og_image_path: string;
  insights_enabled: boolean;
  testimonials_enabled: boolean;
  theme_accent: string;
  updated_at?: string;
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  full_description: string | null;
  cover_image: string | null;
  thumbnail: string | null;
  video_url: string | null;
  category_id: string | null;
  client_name: string | null;
  completed_on: string | null;
  live_url: string | null;
  github_url: string | null;
  objectives: string | null;
  challenges: string | null;
  solutions: string | null;
  key_features: string[];
  design_approach: string | null;
  results: string | null;
  featured: boolean;
  status: PublicationStatus;
  seo_title: string | null;
  seo_description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  technologies?: Array<Pick<Technology, 'id' | 'name' | 'slug'>>;
  media?: ProjectMedia[];
};

export type ProjectMedia = {
  id: string;
  project_id: string;
  media_type: 'image' | 'video';
  url: string;
  alt_text: string | null;
  caption: string | null;
  display_order: number;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
};

export type Technology = {
  id: string;
  name: string;
  slug: string;
  display_order: number;
};

export type Service = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  icon: string | null;
  category: string;
  features: string[];
  technologies: string[];
  cover_image: string | null;
  status: PublicationStatus;
  display_order: number;
  created_at?: string;
  updated_at?: string;
};

export type TeamModelSettings = {
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  scale?: number;
  cameraDistance?: number;
  background?: boolean;
};

export type TeamSocialLinks = {
  linkedin?: string | null;
  github?: string | null;
  portfolio?: string | null;
  x?: string | null;
  instagram?: string | null;
  website?: string | null;
};

export type TeamHistoryEntry = {
  title?: string;
  organization?: string;
  period?: string;
  description?: string;
};

export type TeamContributedProject = {
  title?: string;
  slug?: string;
  role?: string;
  year?: string;
};

export type TeamMember = {
  id: string;
  slug: string;
  full_name: string;
  role: string;
  short_introduction: string | null;
  bio: string | null;
  avatar_path: string | null;
  original_photo_path: string | null;
  skills: string[];
  expertise: string[];
  specializations: string[];
  technologies: string[];
  contributed_projects: TeamContributedProject[];
  professional_experience: TeamHistoryEntry[];
  education: TeamHistoryEntry[];
  social_links: TeamSocialLinks;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  model_url: string | null;
  model_path: string | null;
  original_model_path: string | null;
  model_settings: TeamModelSettings;
  display_order: number;
  visibility: 'hidden' | 'published';
  consent_confirmed: boolean;
  consent_confirmed_by?: string | null;
  consent_confirmed_at?: string | null;
};

export type Testimonial = {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  quote: string;
  rating: number | null;
  approved: boolean;
  approved_by?: string | null;
  approved_at?: string | null;
  published: boolean;
  display_order: number;
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  category_id: string | null;
  tags: string[];
  status: PublicationStatus;
  seo_title: string | null;
  seo_description: string | null;
  reading_minutes: number | null;
  published_at: string | null;
  display_order: number;
  created_at?: string;
  updated_at?: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
};

export type Inquiry = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  custom_requirement: string | null;
  project_description: string;
  budget: string | null;
  timeline: string | null;
  reference_url: string | null;
  additional_message: string | null;
  privacy_consent_accepted: boolean;
  privacy_consent_accepted_at: string | null;
  status: InquiryStatus;
  priority: InquiryPriority;
  service_category_id: string | null;
  source: string;
  created_at: string;
  updated_at: string;
};

export type InquiryNote = {
  id: string;
  inquiry_id: string;
  note: string;
  created_by: string | null;
  created_at: string;
};

export type ServiceCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
};

export type ClientConversation = {
  id: string;
  client_user_id: string;
  subject: string;
  status: ConversationStatus;
  created_by?: string | null;
  updated_by?: string | null;
  created_at: string;
  updated_at: string;
  message_count?: number;
  unread_count?: number;
  last_message_at?: string | null;
  last_message?: string | null;
  client_name?: string | null;
  client_email?: string | null;
};

export type ConversationMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  is_internal: boolean;
  created_at: string;
  read_at?: string | null;
  sender_name?: string | null;
};

export type ClientAttachment = {
  id: string;
  conversation_id: string;
  message_id: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type InquiryAttachment = {
  id: string;
  inquiry_id: string;
  path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type DataRequest = {
  id: string;
  email: string;
  request_type: 'access' | 'correction' | 'deletion' | 'portability' | 'objection';
  details: string;
  status: 'new' | 'in_review' | 'completed' | 'rejected';
  created_at: string;
  updated_at: string;
};

export type ActivityLog = {
  id: string;
  actor_id: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

export type MediaAsset = {
  id: string;
  name: string;
  path: string;
  bucket: string;
  file_type: string | null;
  size_bytes: number | null;
  mime_type: string | null;
  uploaded_by: string | null;
  created_at: string;
};
