import type { Service, SiteSettings } from './types';

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  studio_name: 'VEYRA STUDIO',
  tagline: 'Creative technology for what comes next',
  description:
    'Veyra Studio by Jashan and Piyush designs and builds digital products, websites and intelligent systems for organisations that need clarity, craft and reliable engineering.',
  email: '',
  whatsapp_number: '',
  phone: '',
  address: '',
  social_linkedin: '',
  social_instagram: '',
  social_github: '',
  social_x: '',
  logo_path: '',
  announcement_text: '',
  announcement_enabled: false,
  footer_text: 'Digital experiences, engineered with intention.',
  seo_title: 'Veyra Studio — Creative Technology & Digital Solutions by Jashan and Piyush',
  seo_description:
    'Veyra Studio (Veyra) is a creative technology studio by Jashan and Piyush, designing and building websites, applications, AI solutions and digital experiences.',
  og_image_path: '',
  insights_enabled: true,
  testimonials_enabled: true,
  theme_accent: '#20B89A',
};

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discovery',
    description:
      'We understand the business goal, the audience and the constraints before proposing a single pixel or line of code.',
  },
  {
    number: '02',
    title: 'Strategy',
    description:
      'We define scope, information architecture, technology choices and measurable success criteria.',
  },
  {
    number: '03',
    title: 'Design',
    description:
      'We develop a visual direction and interaction model that expresses the brand and removes friction.',
  },
  {
    number: '04',
    title: 'Development',
    description:
      'We build responsive, accessible interfaces and connect the systems that make the product useful.',
  },
  {
    number: '05',
    title: 'Testing',
    description:
      'We test usability, performance, security and reliability across real devices and browsers.',
  },
  {
    number: '06',
    title: 'Launch',
    description:
      'We deploy carefully, verify production behaviour and hand over documentation the team can actually use.',
  },
  {
    number: '07',
    title: 'Support',
    description:
      'Where agreed, we maintain, monitor and improve the product after launch.',
  },
] as const;

export const BUDGET_OPTIONS = [
  'Under $5,000',
  '$5,000 – $15,000',
  '$15,000 – $50,000',
  '$50,000 – $150,000',
  '$150,000+',
  'Not sure yet',
] as const;

export const TIMELINE_OPTIONS = [
  'As soon as possible',
  '1 – 3 months',
  '3 – 6 months',
  '6 months or more',
  'Flexible',
] as const;

export const INQUIRY_SERVICE_GROUPS = [
  {
    label: 'Studio services',
    options: [
      'Website Development',
      'Web Application Development',
      'Mobile App Development',
      'AI & Machine Learning',
      'UI/UX Design',
      'E-commerce Solutions',
      'Automation & Business Tools',
      'Branding & Identity',
    ],
  },
  {
    label: 'Other',
    options: ['Other'],
  },
] as const;

export const INQUIRY_SERVICE_OPTIONS: readonly string[] = INQUIRY_SERVICE_GROUPS.flatMap((group) => [...group.options]);

type DefaultService = Omit<Service, 'id' | 'status' | 'created_at' | 'updated_at'>;

export const DEFAULT_SERVICES: DefaultService[] = [
  {
    name: 'Website Development',
    slug: 'website-development',
    short_description: 'Fast, accessible websites built for clarity and conversion.',
    description:
      'We design and develop marketing websites and content platforms that load quickly, rank well and give every team member a simple way to publish. From architecture and copy structure to deployment, the whole build is handled as one system.',
    icon: 'Globe2',
    category: 'Web',
    features: ['Responsive design', 'CMS integration', 'Performance optimisation', 'Accessible by default'],
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Headless CMS'],
    cover_image: null,
    display_order: 1,
  },
  {
    name: 'Web Application Development',
    slug: 'web-application-development',
    short_description: 'Robust web applications for complex workflows and data.',
    description:
      'Dashboards, portals and internal tools built around real workflows. We model the data carefully, protect sensitive operations and ship interfaces that people can learn without lengthy training.',
    icon: 'AppWindow',
    category: 'Web',
    features: ['Data modelling', 'Role-based access', 'API design', 'Production monitoring'],
    technologies: ['React', 'Next.js', 'PostgreSQL', 'Supabase'],
    cover_image: null,
    display_order: 2,
  },
  {
    name: 'Mobile App Development',
    slug: 'mobile-app-development',
    short_description: 'Cross-platform mobile products with a native feel.',
    description:
      'We build mobile experiences that work across Android and iOS, with considered offline states, push notifications and store-ready release processes.',
    icon: 'Smartphone',
    category: 'Mobile',
    features: ['Cross-platform builds', 'Offline-ready states', 'App store guidance', 'Analytics integration'],
    technologies: ['React Native', 'Expo', 'TypeScript'],
    cover_image: null,
    display_order: 3,
  },
  {
    name: 'AI & Machine Learning',
    slug: 'ai-machine-learning',
    short_description: 'Practical AI systems integrated into everyday operations.',
    description:
      'We identify where automation or applied intelligence genuinely helps, then build and integrate solutions with clear evaluation, human oversight and privacy boundaries.',
    icon: 'BrainCircuit',
    category: 'Intelligence',
    features: ['Use-case validation', 'Workflow automation', 'Model integration', 'Evaluation and guardrails'],
    technologies: ['Python', 'Vector databases', 'LLM APIs', 'Node.js'],
    cover_image: null,
    display_order: 4,
  },
  {
    name: 'UI/UX Design',
    slug: 'ui-ux-design',
    short_description: 'Interfaces that feel considered from first click to last.',
    description:
      'Research-led interface design with a strong visual point of view. We deliver design systems, prototypes and specifications that translate cleanly into code.',
    icon: 'PenTool',
    category: 'Design',
    features: ['User journeys', 'Wireframes', 'Design systems', 'Interactive prototypes'],
    technologies: ['Figma', 'Design tokens', 'Motion principles'],
    cover_image: null,
    display_order: 5,
  },
  {
    name: 'E-commerce Solutions',
    slug: 'ecommerce-development',
    short_description: 'Storefronts engineered for discovery and checkout.',
    description:
      'We build commerce experiences with clear navigation, trustworthy product storytelling and dependable payment and fulfilment integrations.',
    icon: 'ShoppingBag',
    category: 'Commerce',
    features: ['Catalogue architecture', 'Checkout flows', 'Inventory integrations', 'Analytics'],
    technologies: ['Next.js', 'Stripe', 'Headless commerce'],
    cover_image: null,
    display_order: 6,
  },
  {
    name: 'Automation & Business Tools',
    slug: 'automation-business-tools',
    short_description: 'Remove repetitive work with tools built around your process.',
    description:
      'We connect the systems the team already uses and replace manual hand-offs with reliable, observable automation.',
    icon: 'Workflow',
    category: 'Operations',
    features: ['Process mapping', 'Workflow automation', 'Internal tools', 'Audit trails'],
    technologies: ['Node.js', 'Webhooks', 'Databases', 'No-code platforms'],
    cover_image: null,
    display_order: 7,
  },
  {
    name: 'Branding & Identity',
    slug: 'branding-logo-design',
    short_description: 'Distinct identities with a system behind them.',
    description:
      'We create flexible brand systems — marks, typography, colour, motion and usage rules — that stay consistent from a favicon to a billboard.',
    icon: 'Sparkles',
    category: 'Brand',
    features: ['Brand strategy', 'Logo system', 'Typography and colour', 'Brand guidelines'],
    technologies: ['Vector design', 'Motion design', 'Design systems'],
    cover_image: null,
    display_order: 8,
  },
];

export const CAPABILITIES = [
  'Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Supabase', 'Three.js',
  'React Native', 'Python', 'Figma', 'Vercel', 'GraphQL',
] as const;

export const ABOUT_VALUES = [
  {
    title: 'Clarity before craft',
    description: 'We solve the right problem first. Visual decisions follow a clear understanding of the goal.',
  },
  {
    title: 'Built to be maintained',
    description: 'Clean structure, useful documentation and sensible defaults are part of the deliverable.',
  },
  {
    title: 'Evidence over theatre',
    description: 'We measure what matters and avoid claims we cannot substantiate.',
  },
  {
    title: 'Respect for the people using it',
    description: 'Accessibility, privacy and performance are design requirements, not an afterthought.',
  },
] as const;
