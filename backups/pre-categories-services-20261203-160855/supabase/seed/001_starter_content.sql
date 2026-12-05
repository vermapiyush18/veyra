-- Optional starter taxonomy and service catalogue.
-- Everything is inserted as a DRAFT; an administrator must review and publish it.
-- No projects, team members, testimonials or results are seeded.

insert into public.project_categories (name, slug, display_order) values
  ('Web', 'web', 1),
  ('Mobile', 'mobile', 2),
  ('Design', 'design', 3),
  ('Commerce', 'commerce', 4),
  ('Intelligence', 'intelligence', 5),
  ('Operations', 'operations', 6),
  ('Platform', 'platform', 7),
  ('Brand', 'brand', 8),
  ('Growth', 'growth', 9)
on conflict (slug) do nothing;

insert into public.technologies (name, slug, display_order) values
  ('Next.js', 'nextjs', 1), ('React', 'react', 2), ('TypeScript', 'typescript', 3),
  ('Node.js', 'nodejs', 4), ('PostgreSQL', 'postgresql', 5), ('Supabase', 'supabase', 6),
  ('Three.js', 'threejs', 7), ('React Native', 'react-native', 8), ('Python', 'python', 9),
  ('Figma', 'figma', 10), ('Vercel', 'vercel', 11), ('GraphQL', 'graphql', 12)
on conflict (slug) do nothing;

insert into public.services (
  name, slug, short_description, description, icon, category, features, technologies, status, display_order
) values
  ('Website Development', 'website-development', 'Fast, accessible websites built for clarity and conversion.', 'We design and develop marketing websites and content platforms that load quickly, rank well and give every team member a simple way to publish. From architecture and copy structure to deployment, the whole build is handled as one system.', 'Globe2', 'Web', '["Responsive design", "CMS integration", "Performance optimisation", "Accessible by default"]'::jsonb, '["Next.js", "TypeScript", "Tailwind CSS", "Headless CMS"]'::jsonb, 'draft', 1),
  ('Web Application Development', 'web-application-development', 'Robust web applications for complex workflows and data.', 'Dashboards, portals and internal tools built around real workflows. We model the data carefully, protect sensitive operations and ship interfaces that people can learn without lengthy training.', 'AppWindow', 'Web', '["Data modelling", "Role-based access", "API design", "Production monitoring"]'::jsonb, '["React", "Next.js", "PostgreSQL", "Supabase"]'::jsonb, 'draft', 2),
  ('Android and iOS App Development', 'mobile-app-development', 'Cross-platform mobile products with a native feel.', 'We build mobile experiences that work across Android and iOS, with considered offline states, push notifications and store-ready release processes.', 'Smartphone', 'Mobile', '["Cross-platform builds", "Offline-ready states", "App store guidance", "Analytics integration"]'::jsonb, '["React Native", "Expo", "TypeScript"]'::jsonb, 'draft', 3),
  ('AI and Machine Learning Solutions', 'ai-machine-learning', 'Practical AI systems integrated into everyday operations.', 'We identify where automation or applied intelligence genuinely helps, then build and integrate solutions with clear evaluation, human oversight and privacy boundaries.', 'BrainCircuit', 'Intelligence', '["Use-case validation", "Workflow automation", "Model integration", "Evaluation and guardrails"]'::jsonb, '["Python", "Vector databases", "LLM APIs", "Node.js"]'::jsonb, 'draft', 4),
  ('UI/UX Design', 'ui-ux-design', 'Interfaces that feel considered from first click to last.', 'Research-led interface design with a strong visual point of view. We deliver design systems, prototypes and specifications that translate cleanly into code.', 'PenTool', 'Design', '["User journeys", "Wireframes", "Design systems", "Interactive prototypes"]'::jsonb, '["Figma", "Design tokens", "Motion principles"]'::jsonb, 'draft', 5),
  ('E-commerce Development', 'ecommerce-development', 'Storefronts engineered for discovery and checkout.', 'We build commerce experiences with clear navigation, trustworthy product storytelling and dependable payment and fulfilment integrations.', 'ShoppingBag', 'Commerce', '["Catalogue architecture", "Checkout flows", "Inventory integrations", "Analytics"]'::jsonb, '["Next.js", "Stripe", "Headless commerce"]'::jsonb, 'draft', 6),
  ('Automation and Business Tools', 'automation-business-tools', 'Remove repetitive work with tools built around your process.', 'We connect the systems the team already uses and replace manual hand-offs with reliable, observable automation.', 'Workflow', 'Operations', '["Process mapping", "Workflow automation", "Internal tools", "Audit trails"]'::jsonb, '["Node.js", "Webhooks", "Databases", "No-code platforms"]'::jsonb, 'draft', 7),
  ('Branding and Logo Design', 'branding-logo-design', 'Distinct identities with a system behind them.', 'We create flexible brand systems — marks, typography, colour, motion and usage rules — that stay consistent from a favicon to a billboard.', 'Sparkles', 'Brand', '["Brand strategy", "Logo system", "Typography and colour", "Brand guidelines"]'::jsonb, '["Vector design", "Motion design", "Design systems"]'::jsonb, 'draft', 8),
  ('API Development and Integration', 'api-development-integration', 'Well-documented APIs and clean system connections.', 'We design secure APIs and integrate third-party services with clear contracts, sensible error handling and documentation that supports future teams.', 'Cable', 'Platform', '["REST and GraphQL", "Authentication", "Third-party integrations", "Documentation"]'::jsonb, '["Node.js", "PostgreSQL", "OpenAPI", "Webhooks"]'::jsonb, 'draft', 9),
  ('Cloud Solutions and Deployment', 'cloud-solutions-deployment', 'Reliable infrastructure with repeatable releases.', 'We set up environments, pipelines and monitoring so releases are predictable and the cost of running the product stays visible.', 'CloudCog', 'Platform', '["CI/CD pipelines", "Environment strategy", "Monitoring", "Cost awareness"]'::jsonb, '["Vercel", "Supabase", "Docker", "GitHub Actions"]'::jsonb, 'draft', 10),
  ('Website Maintenance and Support', 'maintenance-support', 'Keeping products secure, current and improving.', 'Ongoing care plans cover updates, monitoring, backups and a clear route for requesting changes, scoped to the needs of the product.', 'ShieldCheck', 'Operations', '["Dependency updates", "Monitoring", "Backups", "Change requests"]'::jsonb, '["Vercel", "Supabase", "GitHub"]'::jsonb, 'draft', 11),
  ('SEO and Performance Optimization', 'seo-performance', 'Technical foundations that help great work get found.', 'We fix the fundamentals: semantic structure, metadata, Core Web Vitals, image delivery, crawlability and content architecture.', 'Gauge', 'Growth', '["Technical audits", "Core Web Vitals", "Metadata and structured data", "Content architecture"]'::jsonb, '["Lighthouse", "Search Console", "Next.js"]'::jsonb, 'draft', 12),
  ('Data Analytics and Business Intelligence', 'data-analytics-bi', 'Dashboards that answer the questions that matter.', 'We connect data sources, define trustworthy metrics and build dashboards that help teams make decisions instead of collecting reports.', 'ChartNoAxesCombined', 'Intelligence', '["Metric definition", "Data pipelines", "Dashboards", "Reporting automation"]'::jsonb, '["PostgreSQL", "Python", "Metabase", "Looker Studio"]'::jsonb, 'draft', 13),
  ('Cybersecurity Improvements', 'cybersecurity-improvements', 'Practical hardening for digital products and teams.', 'We review access controls, dependencies and deployment configuration, then implement fixes in order of real-world risk.', 'LockKeyhole', 'Operations', '["Access reviews", "Dependency audits", "Secure headers", "Incident readiness"]'::jsonb, '["OWASP practices", "Secrets management", "Auth providers"]'::jsonb, 'draft', 14)
on conflict (slug) do nothing;
