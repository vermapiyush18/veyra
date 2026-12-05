-- Optional starter taxonomy and service catalogue.
-- No projects, team members, testimonials or results are seeded.

insert into public.project_categories (name, slug, display_order) values
  ('Website', 'website', 1),
  ('Web Application', 'web-application', 2),
  ('Mobile Application', 'mobile-application', 3),
  ('Software / Developer Tool', 'software-developer-tool', 4),
  ('AI / Machine Learning', 'ai-machine-learning', 5),
  ('E-commerce', 'e-commerce', 6),
  ('UI / UX Design', 'ui-ux-design', 7),
  ('Automation / Business Tools', 'automation-business-tools', 8),
  ('Branding / Identity', 'branding-identity', 9),
  ('Other', 'other', 10)
on conflict (slug) do update set
  name = excluded.name,
  display_order = excluded.display_order;

insert into public.technologies (name, slug, display_order) values
  ('Next.js', 'nextjs', 1), ('React', 'react', 2), ('TypeScript', 'typescript', 3),
  ('Node.js', 'nodejs', 4), ('PostgreSQL', 'postgresql', 5), ('Supabase', 'supabase', 6),
  ('Three.js', 'threejs', 7), ('React Native', 'react-native', 8), ('Python', 'python', 9),
  ('Figma', 'figma', 10), ('Vercel', 'vercel', 11), ('GraphQL', 'graphql', 12)
on conflict (slug) do nothing;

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
  display_order = excluded.display_order;
