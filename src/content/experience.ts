/** Independent and freelance work only. Dates appear where they are known and nowhere else. */
export interface Experience {
  id: string;
  title: string;
  context: string;
  period: string;
  summary: string;
  responsibilities: string[];
  tools: string[];
  /** Slugs from content/projects.ts */
  related?: string[];
}

export const experience: Experience[] = [
  {
    id: 'software',
    title: 'Independent software developer',
    context: 'Personal projects',
    period: 'Ongoing',
    summary:
      'Designing, building and deploying my own web applications and tools, from the interface through to the database and the pipeline that ships it.',
    responsibilities: [
      'Build full-stack applications with Next.js, TypeScript and PostgreSQL. SafeZone is the largest so far.',
      'Write automation scripts and command-line tools in Python.',
      'Set up tests, continuous integration and deployments for each project.',
      'Practise data structures and algorithms in C++.',
    ],
    tools: ['TypeScript', 'Next.js', 'Python', 'C++', 'PostgreSQL', 'GitHub Actions'],
    related: ['safezone', 'securex', 'this-website'],
  },
  {
    id: 'minecraft',
    title: 'Minecraft server administrator',
    context: 'Freelance',
    period: '2023 – 2024',
    summary:
      'Managed and maintained multiple Minecraft servers and the infrastructure around them, including custom survival servers for player communities.',
    responsibilities: [
      'Installed, configured and updated Paper and Spigot servers and their plugins.',
      'Set up proxies and networking so players reach the right server.',
      'Tuned performance and tracked down lag, crashes and plugin conflicts.',
      'Turned community requests into working server configuration.',
    ],
    tools: ['Paper / Spigot', 'Linux', 'Proxies', 'Networking'],
    related: ['gobblesmp', 'minecraft-server-guide'],
  },
  {
    id: 'hosting',
    title: 'Game-server hosting operator',
    context: 'Independent business',
    period: 'Previously',
    summary:
      'Founded and ran a small game-server hosting service, responsible for everything from provisioning machines to answering support requests.',
    responsibilities: [
      'Provisioned Linux VPS infrastructure and kept it running.',
      'Deployed and configured Pterodactyl panels for managing game servers.',
      'Handled server setup, performance tuning and technical support for customers.',
    ],
    tools: ['Linux', 'VPS', 'Pterodactyl', 'DNS', 'Nginx'],
  },
];
