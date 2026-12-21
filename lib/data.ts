export const site = {
  name: 'Jithin Krishna',
  role: 'Co-Founder & Chief Strategy Officer',
  company: 'Codenzic Innovations',
  companyUrl: 'https://codenzic.com',
  email: 'jithin@codenzic.com',
  phone: '+919048512163',
  location: 'Muscat, Oman',
  locationShort: 'Muscat, OM',
  timezone: 'Asia/Muscat',
  timezoneLabel: 'GST',
  url: 'https://jithinkrishna.com',
  askAiUrl: 'https://ai.jithinkrishna.com',
}

export const socials = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/jithin-krishna-078680177/', handle: 'in/jithin-krishna' },
  { name: 'GitHub', href: 'https://github.com/Jithinkrishnapu', handle: '@Jithinkrishnapu' },
  { name: 'X / Twitter', href: 'https://x.com/KrishnaJi29381', handle: '@KrishnaJi29381' },
  { name: 'WhatsApp', href: 'https://wa.me/919048512163', handle: '+91 90485 12163' },
]

export const navItems = [
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'work', label: 'Work' },
  { id: 'codenzic', label: 'Codenzic' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]

export const stats: { value: number; suffix: string; label: string; text?: string }[] = [
  { value: 5, suffix: '+', label: 'Years building products' },
  { value: 20, suffix: '+', label: 'Digital solutions shipped' },
  { value: 0, suffix: '', text: 'GCC', label: 'Regional market focus' },
]

export const stack = [
  'React', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Express',
  'Flutter', 'Java', 'Spring Boot', 'PostgreSQL', 'MongoDB', 'Tailwind CSS',
]

export const domains = [
  'Enterprise CRM', 'Retail POS', 'ERP Platforms', 'AI Agents', 'Workflow Automation',
  'HealthTech', 'SaaS', 'WhatsApp Bots', 'Analytics', 'Mobile Apps',
]

export type Project = {
  id: string
  title: string
  problem?: string
  solution?: string
  tag: string
  metric?: string
  image?: string
}

export const fallbackProjects: Project[] = [
  {
    id: 'tyreselect',
    title: 'TyreSelect POS',
    problem: 'Fragmented inventory and manual retail tracking across outlets.',
    solution: 'Cloud-based automation for multi-outlet retail operations with live stock sync.',
    tag: 'Retail Automation',
    metric: '40% efficiency ↑',
  },
  {
    id: 'enterprise-crm',
    title: 'Enterprise CRM',
    problem: 'Inefficient lead pipeline and customer data trapped in silos.',
    solution: 'A bespoke management hub with AI lead scoring and automated follow-ups.',
    tag: 'Customer Management',
    metric: '25% conversion ↑',
  },
  {
    id: 'erp-platform',
    title: 'ERP Platform',
    problem: 'Disjointed business units and slow operational reporting.',
    solution: 'A unified ERP core for seamless resource planning and real-time visibility.',
    tag: 'Business Ops',
    metric: '100% visibility',
  },
]

export const journey = [
  { role: 'Developer', note: 'Writing production code and learning how good systems are built.' },
  { role: 'Senior Engineer', note: 'Owning architecture decisions across web and mobile products.' },
  { role: 'Technical Leader', note: 'Leading teams as a founding member at Mykare Health.' },
  { role: 'Product Builder', note: 'Moved from features to outcomes — roadmaps, MVPs, PMF.' },
  { role: 'Co-Founder', note: 'Co-founding Codenzic Innovations to build business software.' },
  { role: 'Chief Strategy Officer', note: 'Aligning technology with growth for GCC & Indian businesses.' },
]

export const quote = 'Technology is valuable only when it creates measurable business impact.'
