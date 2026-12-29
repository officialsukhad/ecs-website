/** Each skill points at where it was used, instead of a made-up percentage. */
export type EvidenceRef = { type: 'project'; slug: string } | { type: 'experience'; id: string };

export interface Skill {
  name: string;
  detail: string;
  evidence: EvidenceRef[];
}

export interface SkillGroup {
  id: string;
  name: string;
  summary: string;
  skills: Skill[];
}

const p = (slug: string): EvidenceRef => ({ type: 'project', slug });
const e = (id: string): EvidenceRef => ({ type: 'experience', id });

export const skillGroups: SkillGroup[] = [
  {
    id: 'programming',
    name: 'Programming',
    summary: 'The languages I think in.',
    skills: [
      {
        name: 'C++',
        detail: 'Problem solving, algorithms and object-oriented programs.',
        evidence: [p('cpp-practice')],
      },
      { name: 'C', detail: 'Fundamentals, memory and working close to the machine.', evidence: [] },
      {
        name: 'Python',
        detail: 'Command-line tools, automation and games.',
        evidence: [p('youtube-downloader'), p('flappy-bird')],
      },
      {
        name: 'TypeScript',
        detail: 'My default for anything that ships to the web.',
        evidence: [p('safezone'), p('this-website')],
      },
      {
        name: 'JavaScript',
        detail: 'Browser interfaces and Node.js services.',
        evidence: [p('securex'), p('mern-space'), p('gobblesmp')],
      },
    ],
  },
  {
    id: 'web',
    name: 'Web development',
    summary: 'Interfaces, APIs and the data behind them.',
    skills: [
      {
        name: 'Next.js',
        detail: 'App Router, route handlers and server rendering.',
        evidence: [p('safezone'), p('this-website')],
      },
      {
        name: 'React',
        detail: 'Interactive interfaces with careful state handling.',
        evidence: [p('safezone'), p('this-website')],
      },
      {
        name: 'Tailwind CSS',
        detail: 'Design systems built on tokens and utilities.',
        evidence: [p('safezone'), p('this-website')],
      },
      {
        name: 'Node.js & Express',
        detail: 'REST APIs with clear separation of concerns.',
        evidence: [p('mern-space')],
      },
      {
        name: 'PostgreSQL & PostGIS',
        detail: 'Relational and geographic data, with versioned migrations.',
        evidence: [p('safezone')],
      },
      { name: 'MongoDB', detail: 'Document models with Mongoose.', evidence: [p('mern-space')] },
      { name: 'Drizzle ORM', detail: 'Typed queries and SQL migrations.', evidence: [p('safezone')] },
    ],
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure',
    summary: 'Keeping software running after it ships.',
    skills: [
      {
        name: 'Linux',
        detail: 'Server setup, services and troubleshooting.',
        evidence: [e('hosting'), e('minecraft'), p('minecraft-server-guide')],
      },
      {
        name: 'Pterodactyl',
        detail: 'Panels and nodes for managing game servers.',
        evidence: [e('hosting')],
      },
      {
        name: 'Minecraft servers',
        detail: 'Paper and Spigot, plugins, proxies and tuning.',
        evidence: [e('minecraft'), p('minecraft-server-guide'), p('gobblesmp')],
      },
      {
        name: 'VPS hosting',
        detail: 'Provisioning, sizing and maintaining machines.',
        evidence: [e('hosting')],
      },
      {
        name: 'Docker',
        detail: 'Multi-stage images and production containers.',
        evidence: [p('this-website')],
      },
      { name: 'Nginx', detail: 'Serving sites and proxying to applications.', evidence: [e('hosting')] },
    ],
  },
  {
    id: 'networking',
    name: 'Networking',
    summary: 'Getting traffic to the right place, safely.',
    skills: [
      {
        name: 'DNS & domains',
        detail: 'Records, subdomains and redirects.',
        evidence: [e('hosting'), p('safezone')],
      },
      {
        name: 'Proxy routing',
        detail: 'Directing players and requests between servers.',
        evidence: [e('minecraft')],
      },
      {
        name: 'Tunnelling',
        detail: 'Reaching services without opening ports.',
        evidence: [p('minecraft-server-guide')],
      },
      {
        name: 'Networking fundamentals',
        detail: 'Studying addressing, routing and switching.',
        evidence: [],
      },
      {
        name: 'Web security basics',
        detail: 'Rate limits, security headers, hashing and access rules.',
        evidence: [p('safezone'), p('this-website')],
      },
    ],
  },
  {
    id: 'tools',
    name: 'Tools & platforms',
    summary: 'What I reach for day to day.',
    skills: [
      { name: 'Git & GitHub', detail: 'Branches, reviews and pull requests.', evidence: [e('software')] },
      {
        name: 'GitHub Actions',
        detail: 'Tests, builds and scheduled checks.',
        evidence: [p('safezone'), p('this-website')],
      },
      {
        name: 'Playwright',
        detail: 'Browser tests that click what a person would.',
        evidence: [p('safezone'), p('this-website')],
      },
      { name: 'Vitest', detail: 'Fast unit tests.', evidence: [p('safezone'), p('this-website')] },
      { name: 'Vercel', detail: 'Hosting for web applications.', evidence: [p('safezone')] },
      { name: 'Cloudflare', detail: 'DNS and Workers.', evidence: [p('securex')] },
      { name: 'Supabase & Upstash', detail: 'Managed Postgres and Redis.', evidence: [p('safezone')] },
    ],
  },
];
