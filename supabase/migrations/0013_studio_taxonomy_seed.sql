-- Repeatable studio taxonomy and service catalogue.
-- Keeps existing records and project data intact, while making the required
-- categories and services available to anon, authenticated and admin clients.

begin;

grant usage on schema public to anon, authenticated;

grant select on
  public.project_categories,
  public.technologies,
  public.projects,
  public.project_media,
  public.project_technologies,
  public.services,
  public.team_members,
  public.testimonials,
  public.blog_categories,
  public.blog_posts,
  public.service_categories
to anon, authenticated;

grant insert on public.inquiries, public.data_requests to anon;

grant select on
  public.profiles,
  public.site_settings,
  public.inquiries,
  public.inquiry_notes,
  public.media_assets,
  public.rate_limit_events,
  public.client_conversations,
  public.conversation_participants,
  public.conversation_messages,
  public.message_attachments,
  public.inquiry_attachments,
  public.data_requests,
  public.activity_logs
to authenticated;

grant insert, update, delete on
  public.site_settings,
  public.project_categories,
  public.technologies,
  public.projects,
  public.project_media,
  public.project_technologies,
  public.services,
  public.team_members,
  public.testimonials,
  public.blog_categories,
  public.blog_posts,
  public.inquiries,
  public.inquiry_notes,
  public.media_assets,
  public.rate_limit_events,
  public.service_categories,
  public.client_conversations,
  public.conversation_participants,
  public.conversation_messages,
  public.message_attachments,
  public.inquiry_attachments,
  public.data_requests,
  public.activity_logs
to authenticated;

insert into public.project_categories (name, slug, description, display_order) values
  ('Website', 'website', null, 1),
  ('Web Application', 'web-application', null, 2),
  ('Mobile Application', 'mobile-application', null, 3),
  ('Software / Developer Tool', 'software-developer-tool', null, 4),
  ('AI / Machine Learning', 'ai-machine-learning', null, 5),
  ('E-commerce', 'e-commerce', null, 6),
  ('UI / UX Design', 'ui-ux-design', null, 7),
  ('Automation / Business Tools', 'automation-business-tools', null, 8),
  ('Branding / Identity', 'branding-identity', null, 9),
  ('Other', 'other', null, 10)
on conflict (slug) do update set
  name = excluded.name,
  description = coalesce(project_categories.description, excluded.description),
  display_order = excluded.display_order;

update public.projects p
set category_id = c.id
from public.project_categories c
where p.slug = 'tavryne-code'
  and c.slug = 'software-developer-tool';

insert into public.services (
  name, slug, short_description, description, icon, category, features, technologies, status, display_order
) values
  ('Website Development', 'website-development', 'Fast, accessible websites built for clarity and conversion.', 'We design and develop marketing websites and content platforms that load quickly, rank well and give every team member a simple way to publish. From architecture and copy structure to deployment, the whole build is handled as one system.', 'Globe2', 'Web', '["Responsive design", "CMS integration", "Performance optimisation", "Accessible by default"]'::jsonb, '["Next.js", "TypeScript", "Tailwind CSS", "Headless CMS"]'::jsonb, 'published', 1),
  ('Web Application Development', 'web-application-development', 'Robust web applications for complex workflows and data.', 'Dashboards, portals and internal tools built around real workflows. We model the data carefully, protect sensitive operations and ship interfaces that people can learn without lengthy training.', 'AppWindow', 'Web', '["Data modelling", "Role-based access", "API design", "Production monitoring"]'::jsonb, '["React", "Next.js", "PostgreSQL", "Supabase"]'::jsonb, 'published', 2),
  ('Mobile App Development', 'mobile-app-development', 'Cross-platform mobile products with a native feel.', 'We build mobile experiences that work across Android and iOS, with considered offline states, push notifications and store-ready release processes.', 'Smartphone', 'Mobile', '["Cross-platform builds", "Offline-ready states", "App store guidance", "Analytics integration"]'::jsonb, '["React Native", "Expo", "TypeScript"]'::jsonb, 'published', 3),
  ('AI & Machine Learning', 'ai-machine-learning', 'Practical AI systems integrated into everyday operations.', 'We identify where automation or applied intelligence genuinely helps, then build and integrate solutions with clear evaluation, human oversight and privacy boundaries.', 'BrainCircuit', 'Intelligence', '["Use-case validation", "Workflow automation", "Model integration", "Evaluation and guardrails"]'::jsonb, '["Python", "Vector databases", "LLM APIs", "Node.js"]'::jsonb, 'published', 4),
  ('UI/UX Design', 'ui-ux-design', 'Interfaces that feel considered from first click to last.', 'Research-led interface design with a strong visual point of view. We deliver design systems, prototypes and specifications that translate cleanly into code.', 'PenTool', 'Design', '["User journeys", "Wireframes", "Design systems", "Interactive prototypes"]'::jsonb, '["Figma", "Design tokens", "Motion principles"]'::jsonb, 'published', 5),
  ('E-commerce Solutions', 'ecommerce-development', 'Storefronts engineered for discovery and checkout.', 'We build commerce experiences with clear navigation, trustworthy product storytelling and dependable payment and fulfilment integrations.', 'ShoppingBag', 'Commerce', '["Catalogue architecture", "Checkout flows", "Inventory integrations", "Analytics"]'::jsonb, '["Next.js", "Stripe", "Headless commerce"]'::jsonb, 'published', 6),
  ('Automation & Business Tools', 'automation-business-tools', 'Remove repetitive work with tools built around your process.', 'We connect the systems the team already uses and replace manual hand-offs with reliable, observable automation.', 'Workflow', 'Operations', '["Process mapping", "Workflow automation", "Internal tools", "Audit trails"]'::jsonb, '["Node.js", "Webhooks", "Databases", "No-code platforms"]'::jsonb, 'published', 7),
  ('Branding & Identity', 'branding-logo-design', 'Distinct identities with a system behind them.', 'We create flexible brand systems — marks, typography, colour, motion and usage rules — that stay consistent from a favicon to a billboard.', 'Sparkles', 'Brand', '["Brand strategy", "Logo system", "Typography and colour", "Brand guidelines"]'::jsonb, '["Vector design", "Motion design", "Design systems"]'::jsonb, 'published', 8)
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  description = excluded.description,
  icon = excluded.icon,
  category = excluded.category,
  features = excluded.features,
  technologies = excluded.technologies,
  status = excluded.status,
  display_order = excluded.display_order,
  updated_at = now();

commit;
