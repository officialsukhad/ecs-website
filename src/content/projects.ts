/**
 * Curated project details. Every statement here is taken from the project's own repository
 * (README, source or manifest). Stars, languages and dates come from the GitHub API instead.
 */
export type ProjectCategory = 'web' | 'infrastructure' | 'python' | 'systems';

export const projectCategories: Record<ProjectCategory, string> = {
  web: 'Web applications',
  infrastructure: 'Servers & hosting',
  python: 'Python',
  systems: 'C and C++',
};

export interface Project {
  slug: string;
  /** Repository name on GitHub. */
  repo: string;
  name: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  technologies: string[];
  highlights: string[];
  liveUrl?: string;
  /** Only set when the repository itself states it. */
  status?: string;
  /** Something a visitor should know before relying on the project. */
  note?: string;
  featured?: boolean;
  cover: 'hexmap' | 'cipher' | 'blocks' | 'sprite' | 'media' | 'rack' | 'notes' | 'desktop' | 'code';
}

export const projects: Project[] = [
  {
    slug: 'safezone',
    repo: 'safezone',
    name: 'SafeZone',
    tagline: 'Community safety reporting, risk mapping and consent-based SOS sharing.',
    description:
      'SafeZone helps people spot potentially unsafe areas, report incidents and share temporary SOS details with contacts they trust. Individual reports stay private: the public map only shows a zone once at least three different verified people have reported it.',
    category: 'web',
    technologies: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'PostGIS',
      'Drizzle ORM',
      'MapLibre',
      'Better Auth',
      'Upstash Redis',
      'Playwright',
    ],
    highlights: [
      'Aggregates reports into geohash areas, so exact coordinates are never exposed by the public API.',
      'Email verification, password recovery, session management and role checks built on Better Auth with Argon2id hashing.',
      'SOS alerts with a cancel countdown, expiring share links and up to five consenting contacts.',
      'Versioned SQL migrations, rate limiting and row-level security, with unit, SQL and browser tests.',
    ],
    liveUrl: 'https://safezone.sukhad.online',
    status: 'In active development',
    note: 'SafeZone is not an emergency service and does not contact the police.',
    featured: true,
    cover: 'hexmap',
  },
  {
    slug: 'gobblesmp',
    repo: 'gobblesmp.github.io',
    name: 'GobbleSMP',
    tagline: 'The website for a Minecraft network with Survival and BedWars.',
    description:
      'A static site for the GobbleSMP Minecraft network. It gives players the server address and Discord invite, introduces the two game modes, and has separate pages for staff and voting.',
    category: 'infrastructure',
    technologies: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages'],
    highlights: [
      'Landing page built around the first thing a player needs: the server address.',
      'Dedicated staff and voting pages.',
      'No build step, so it can be hosted anywhere static files are served.',
    ],
    cover: 'blocks',
  },
  {
    slug: 'minecraft-server-guide',
    repo: 'minecraft-server-',
    name: 'Minecraft Server on Linux',
    tagline: 'A step-by-step guide to hosting a PaperMC server and opening it to friends.',
    description:
      'A written walkthrough that takes a fresh Linux machine to a running PaperMC server. It covers Java, detached screen sessions and start scripts, then uses Playit.gg to tunnel players in without port forwarding.',
    category: 'infrastructure',
    technologies: ['Linux', 'Bash', 'PaperMC', 'Playit.gg'],
    highlights: [
      'Every command from the first apt update to the first player joining.',
      'Runs the server and tunnel in separate screen sessions so both survive a disconnect.',
    ],
    cover: 'rack',
  },
  {
    slug: 'securex',
    repo: 'encrypt_decrypt',
    name: 'SecureX',
    tagline: 'See how a keyed text cipher works, one character at a time.',
    description:
      'An educational tool that turns a message into scrambled text with a numeric key, then restores it. It reverses the message, shifts each character within the printable ASCII range and pads the result with random symbols.',
    category: 'web',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Cloudflare Workers'],
    highlights: [
      'Fully reversible transformation written from scratch in plain JavaScript.',
      'Works entirely in the browser and is hosted on Cloudflare Workers.',
    ],
    liveUrl: 'https://securex.sukhad.workers.dev/',
    note: 'Built for learning. It is not real encryption and should not protect anything sensitive.',
    cover: 'cipher',
  },
  {
    slug: 'youtube-downloader',
    repo: 'YTD-python',
    name: 'YouTube Downloader',
    tagline: 'Paste a link, choose video or audio, get an MP4 or MP3.',
    description:
      'A small command-line tool built on yt-dlp. Video downloads pick the best MP4 and M4A streams and merge them; audio downloads are converted to 192 kbps MP3 with FFmpeg.',
    category: 'python',
    technologies: ['Python', 'yt-dlp', 'FFmpeg'],
    highlights: [
      'Chooses and merges the best available streams automatically.',
      'Extracts audio to MP3 with FFmpeg post-processing.',
    ],
    cover: 'media',
  },
  {
    slug: 'flappy-bird',
    repo: 'flappy-bird',
    name: 'Flappy Bird',
    tagline: 'The classic arcade game, rebuilt in Python with Pygame.',
    description:
      'A Pygame implementation of Flappy Bird. The bird, pipes, floor, score and messages are each their own sprite class, drawn through a layered sprite group.',
    category: 'python',
    technologies: ['Python', 'Pygame'],
    highlights: [
      'One class per game object, with layers controlling draw order.',
      'Sprite animation, collision, scoring and sound effects.',
    ],
    cover: 'sprite',
  },
  {
    slug: 'mern-space',
    repo: 'MERN-SPACE',
    name: 'MERN Space',
    tagline: 'A notes API for learning Express and MongoDB properly.',
    description:
      'A learning project for the MERN stack. The backend is an Express service with separate routes, controllers and Mongoose models for creating, reading, updating and deleting notes.',
    category: 'web',
    technologies: ['Node.js', 'Express', 'MongoDB', 'Mongoose'],
    highlights: [
      'REST endpoints for all four note operations.',
      'Routes, controllers, models and configuration kept apart.',
    ],
    cover: 'notes',
  },
  {
    slug: 'cpp-practice',
    repo: 'CPP',
    name: 'C++ Practice',
    tagline: 'Algorithms, object-oriented programming and problem solving in C++.',
    description:
      'A running collection of C++ programs, from language fundamentals to sorting, recursion, templates and small games such as tic-tac-toe.',
    category: 'systems',
    technologies: ['C++'],
    highlights: [
      'Covers pointers, recursion, sorting, templates and object-oriented design.',
      'Used as a workspace for competitive programming practice.',
    ],
    cover: 'code',
  },
  {
    slug: 'this-website',
    repo: 'ecs-website',
    name: 'This website',
    tagline: 'A desktop environment for the browser, packaged as a container.',
    description:
      'The site you are using. It has its own window manager, terminal and icon set, and the wallpaper was rendered by a small path tracer that lives in the repository.',
    category: 'web',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Motion', 'Docker', 'Playwright'],
    highlights: [
      'Windows can be dragged, resized, tiled, minimised and restored, by pointer or from the menu bar.',
      'Every app has its own address and is rendered on the server first.',
      'Ships as a multi-stage Docker image with a health check.',
    ],
    cover: 'desktop',
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
