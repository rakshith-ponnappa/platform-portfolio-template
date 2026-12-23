// Start here. Every page, the résumé, the search corpus, llms.txt and the share images read from this file.
// The person below is made up. Replace every value, then edit src/content/work and src/content/projects.

export const profile = {
  name: 'Sam Example',
  fullName: 'Samantha Example',
  headline: 'Senior Platform Engineer',
  tagline: 'Cloud platforms, SRE & developer experience',
  // Hero: the sentence that follows the headline.
  heroLine: 'I build platforms that teams can break safely and recover quickly.',
  heroPitch:
    'Kubernetes, Terraform and delivery pipelines for product teams. I care about rehearsed recovery, small blast radius and docs that work at three in the morning. This is sample text: say what you do, for whom, and what you can prove.',
  // Résumé summary, search description and assistant corpus.
  pitch:
    'Platform engineer who builds and runs cloud platforms: Kubernetes, Terraform and delivery pipelines, with tested recovery and clear documentation. This is sample text to replace with your own summary.',
  location: 'Lisbon, Portugal',
  city: 'Lisbon',
  countryCode: 'PT',
  timeZone: 'Europe/Lisbon',
  timeZoneLabel: 'local time',
  regions: 'Lisbon · remote',
  careerStart: '2017-03-01',
  status: 'Open to new roles',
  openTo: 'Platform engineering, SRE and developer experience roles',
  email: 'hello@example.com',
  // Leave phone empty to hide it everywhere.
  phone: '',
  site: 'https://example.com',
  github: 'https://github.com/your-username',
  linkedin: 'https://www.linkedin.com/in/your-username/',
  // Repository that hosts this site, used for the commit link in the footer.
  siteRepo: 'https://github.com/your-username/your-username.github.io',
  resumePdf: '/resume.pdf',
  // Portrait: replace src/assets/portrait.png (square or 4:5, at least 846 px wide).
};

export const phoneHref = `tel:${profile.phone.replace(/[^+\d]/g, '')}`;
export const handle = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const firstName = profile.name.split(' ')[0].toLowerCase();
/** Last path segment of a profile URL, e.g. "your-username". */
export const userOf = (url: string) => url.replace(/\/$/, '').split('/').pop()!;

// Names shown under the hero. Only list clients or employers you are allowed to name. Empty hides the row.
export const clients = ['Example Bank', 'Sample Retail', 'Demo Telecom'];

export const highlights = [
  { value: '9+', label: 'years in platform engineering' },
  { value: '40', label: 'services on the shared platform' },
  { value: '3', label: 'certifications' },
  { value: '2', label: 'clouds: AWS and Azure' },
];

export type Span = { label: string; detail?: string };
export type Role = {
  id: string;
  title: string;
  company: string;
  location: string;
  start: string; // YYYY-MM
  end: string | null; // null = present. Keep exactly one current role.
  kind: 'full-time' | 'contract';
  summary: string;
  bullets: string[];
  clients: Span[];
};

export const experience: Role[] = [
  {
    id: 'sample-retail',
    title: 'Senior Platform Engineer',
    company: 'Sample Retail',
    location: 'Lisbon · hybrid',
    start: '2022-05',
    end: null,
    kind: 'full-time',
    summary: 'Runs the shared Kubernetes platform for the online shop.',
    bullets: [
      'Moved 40 services to one Kubernetes platform with shared deployment templates.',
      'Set up quarterly failover drills and wrote the runbooks they use.',
    ],
    clients: [{ label: 'Sample Retail', detail: 'platform' }],
  },
  {
    id: 'example-bank',
    title: 'Site Reliability Engineer',
    company: 'Example Bank',
    location: 'Porto',
    start: '2019-09',
    end: '2022-04',
    kind: 'full-time',
    summary: 'Kept payment services reliable and made releases boring.',
    bullets: ['Introduced blue/green releases for payment services.', 'Replaced hand-made infrastructure with Terraform modules.'],
    clients: [{ label: 'Example Bank', detail: 'payments' }],
  },
  {
    id: 'demo-telecom',
    title: 'Systems Engineer',
    company: 'Demo Telecom',
    location: 'Porto',
    start: '2017-03',
    end: '2019-08',
    kind: 'contract',
    summary: 'Automated server builds and monitoring.',
    bullets: ['Automated server builds with Ansible.', 'Built the first monitoring dashboards the team used daily.'],
    clients: [{ label: 'Demo Telecom', detail: 'automation' }],
  },
];

// Résumé "Selected impact" list.
export const impact = [
  'Sample Retail: moved 40 services to one Kubernetes platform with shared deployment templates.',
  'Example Bank: introduced blue/green releases for payment services.',
];

export type Cert = {
  name: string;
  issuer: string;
  code?: string;
  group: 'AI' | 'Cloud' | 'Platform' | 'Specialty';
  featured?: boolean;
};

export const certifications: Cert[] = [
  { name: 'Certified Kubernetes Administrator', code: 'CKA', issuer: 'CNCF', group: 'Platform', featured: true },
  { name: 'Solutions Architect - Associate', issuer: 'AWS', group: 'Cloud', featured: true },
  { name: 'Terraform Associate', issuer: 'HashiCorp', group: 'Platform', featured: true },
];

export const education = [{ degree: 'BSc Computer Science', school: 'Example University', year: '2013 - 2016' }];

// Additional coursework (not degrees). May be empty.
export const courses: { name: string; provider: string; year: string }[] = [];

export const skills: { area: string; items: string[] }[] = [
  { area: 'Cloud', items: ['AWS', 'Azure'] },
  { area: 'Infrastructure as code', items: ['Terraform', 'Ansible', 'Helm'] },
  { area: 'Kubernetes', items: ['EKS', 'AKS', 'Argo CD'] },
  { area: 'CI/CD', items: ['GitHub Actions', 'GitLab CI'] },
  { area: 'Observability', items: ['Prometheus', 'Grafana', 'OpenTelemetry'] },
  { area: 'Code', items: ['Python', 'Go', 'Bash'] },
];

export function uptime(since = profile.careerStart, now = new Date()) {
  const s = new Date(since + 'T00:00:00Z');
  let months = (now.getUTCFullYear() - s.getUTCFullYear()) * 12 + (now.getUTCMonth() - s.getUTCMonth());
  if (now.getUTCDate() < s.getUTCDate()) months -= 1;
  return { years: Math.floor(months / 12), months: months % 12 };
}

export function fmtMonth(ym: string | null) {
  if (!ym) return 'Present';
  const [y, m] = ym.split('-').map(Number);
  return `${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]} ${y}`;
}
