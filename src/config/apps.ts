/** Registry of every application the desktop can open. Order is the Dock and home-screen order. */
export const APP_IDS = [
  'about',
  'projects',
  'experience',
  'skills',
  'github',
  'terminal',
  'contact',
  'resume',
  'settings',
] as const;

export type AppId = (typeof APP_IDS)[number];

export interface AppDefinition {
  id: AppId;
  name: string;
  /** Window title and document title. */
  title: string;
  description: string;
  /** Preferred window size; the window manager shrinks it to fit the viewport. */
  size: { w: number; h: number };
  minSize: { w: number; h: number };
  /** The window has a sidebar that runs its full height. */
  sidebar?: boolean;
  /** Shown in the bottom bar on small screens. */
  mobilePrimary?: boolean;
  /** System apps live in the menu bar and Dock, not on the desktop or in the sitemap. */
  system?: boolean;
}

const definitions: Record<AppId, Omit<AppDefinition, 'id'>> = {
  about: {
    name: 'About',
    title: 'About me',
    description:
      'Who Sukhad Sahay is: a software developer and competitive programmer with hands-on Linux and Minecraft server administration experience.',
    size: { w: 860, h: 580 },
    sidebar: true,
    minSize: { w: 420, h: 320 },
    mobilePrimary: true,
  },
  projects: {
    name: 'Projects',
    title: 'Projects',
    description:
      'Projects by Sukhad Sahay, including SafeZone, a community safety platform built with Next.js, PostGIS and MapLibre.',
    size: { w: 1000, h: 640 },
    sidebar: true,
    minSize: { w: 460, h: 360 },
    mobilePrimary: true,
  },
  experience: {
    name: 'Experience',
    title: 'Experience',
    description:
      'Independent software development, Minecraft server administration and game-server hosting experience of Sukhad Sahay.',
    size: { w: 900, h: 580 },
    sidebar: true,
    minSize: { w: 440, h: 340 },
  },
  skills: {
    name: 'Skills',
    title: 'Skills',
    description:
      'The languages, web technologies, infrastructure and networking tools Sukhad Sahay works with, linked to where each was used.',
    size: { w: 900, h: 600 },
    sidebar: true,
    minSize: { w: 440, h: 340 },
  },
  github: {
    name: 'GitHub',
    title: 'GitHub',
    description: 'Public repositories, languages and recent activity from github.com/officialsukhad.',
    size: { w: 920, h: 620 },
    sidebar: true,
    minSize: { w: 440, h: 340 },
  },
  terminal: {
    name: 'Terminal',
    title: 'Terminal',
    description: 'An interactive terminal for exploring the portfolio of Sukhad Sahay by command.',
    size: { w: 680, h: 440 },
    minSize: { w: 400, h: 260 },
  },
  resume: {
    name: 'Resume',
    title: 'Resume',
    description: 'The resume of Sukhad Sahay, software developer and server administrator.',
    size: { w: 780, h: 660 },
    minSize: { w: 420, h: 360 },
    mobilePrimary: true,
  },
  contact: {
    name: 'Contact',
    title: 'Contact',
    description: 'Get in touch with Sukhad Sahay by email, GitHub or LinkedIn.',
    size: { w: 820, h: 560 },
    sidebar: true,
    minSize: { w: 420, h: 360 },
    mobilePrimary: true,
  },
  settings: {
    name: 'Settings',
    title: 'Settings',
    description: 'Appearance, wallpaper and motion settings for this site.',
    size: { w: 740, h: 540 },
    sidebar: true,
    minSize: { w: 400, h: 340 },
    system: true,
  },
};

export const apps: Record<AppId, AppDefinition> = Object.fromEntries(
  APP_IDS.map((id) => [id, { id, ...definitions[id] }]),
) as Record<AppId, AppDefinition>;

export const appList = APP_IDS.map((id) => apps[id]);
export const portfolioApps = appList.filter((app) => !app.system);

export function isAppId(value: string): value is AppId {
  return (APP_IDS as readonly string[]).includes(value);
}
