import { appList, isAppId, type AppId } from '@/config/apps';
import { site } from '@/config/site';
import { experience } from '@/content/experience';
import { profile } from '@/content/profile';
import { getProject, projects } from '@/content/projects';
import { skillGroups } from '@/content/skills';
import type { Health } from '@/hooks/use-api';
import type { GitHubOverview } from '@/integrations/github-types';
import { formatUptime, timeAgo } from '@/lib/date';

export type Tone = 'dim' | 'accent' | 'ok' | 'error';
export interface Span {
  text: string;
  tone?: Tone;
  href?: string;
}
/** One line of output. A plain string is an untoned line. */
export type Line = string | Span[];

export interface CommandContext {
  now: Date;
  history: string[];
  openApp: (id: AppId, options?: { project?: string | null }) => void;
  setTheme: (theme: 'day' | 'night' | 'auto') => void;
  fetchGitHub: () => Promise<GitHubOverview>;
  fetchHealth: () => Promise<Health>;
}

export interface CommandResult {
  lines: Line[];
  /** Empties the screen instead of printing. */
  clear?: boolean;
  /** Closes the terminal. */
  exit?: boolean;
}

interface Command {
  summary: string;
  usage?: string;
  /** Suggestions for the first argument. */
  complete?: () => string[];
  hidden?: boolean;
  run: (args: string[], context: CommandContext) => Line[] | CommandResult | Promise<Line[]>;
}

const pad = (text: string, width: number) => text.padEnd(width);
const link = (text: string, href: string): Span => ({ text, href });
const dim = (text: string): Span => ({ text, tone: 'dim' });
const accent = (text: string): Span => ({ text, tone: 'accent' });
const failure = (text: string): Line[] => [[{ text, tone: 'error' }]];

const openable = () => [...appList.map((app) => app.id), ...projects.map((project) => project.slug)];

function describeProject(slug: string): Line[] {
  const project = getProject(slug);
  if (!project) return failure(`No project called "${slug}". Run "projects" to see them all.`);
  return [
    [accent(project.name)],
    project.description,
    '',
    [dim('Built with  '), { text: project.technologies.join(', ') }],
    ...(project.status ? [[dim('Status      '), { text: project.status }]] : []),
    [
      dim('Code        '),
      link(`github.com/${site.handle}/${project.repo}`, `${site.github}/${project.repo}`),
    ],
    ...(project.liveUrl ? [[dim('Live        '), link(new URL(project.liveUrl).host, project.liveUrl)]] : []),
    ...(project.note ? ['', [{ text: project.note, tone: 'accent' as const }]] : []),
  ];
}

export const commands: Record<string, Command> = {
  help: {
    summary: 'List the available commands',
    run: () => [
      ...Object.entries(commands)
        .filter(([, command]) => !command.hidden)
        .map(([name, command]): Line => [accent(pad(command.usage ?? name, 20)), { text: command.summary }]),
      '',
      [dim('Tab completes, and the up and down arrows go through your history.')],
    ],
  },
  about: {
    summary: 'Who I am',
    run: () => [
      [accent(site.name)],
      profile.roles.join(', '),
      '',
      ...profile.intro.flatMap((text) => [text, '']).slice(0, -1),
    ],
  },
  projects: {
    summary: 'List projects, or show one',
    usage: 'projects [name]',
    complete: () => projects.map((project) => project.slug),
    run: ([slug]) =>
      slug
        ? describeProject(slug)
        : [
            ...projects.map((project): Line => [accent(pad(project.slug, 24)), { text: project.tagline }]),
            '',
            [dim('Try "projects safezone" for details, or "open safezone" for the full page.')],
          ],
  },
  experience: {
    summary: 'What I have worked on',
    run: () =>
      experience.flatMap((role, index): Line[] => [
        ...(index ? [''] : []),
        [accent(role.title), dim(`  ${role.period}`)],
        role.summary,
      ]),
  },
  skills: {
    summary: 'Languages, tools and platforms',
    run: () =>
      skillGroups.map((group) => [
        accent(pad(group.name, 20)),
        { text: group.skills.map(({ name }) => name).join(', ') },
      ]),
  },
  github: {
    summary: 'Recently updated repositories',
    run: async (_args, { fetchGitHub }) => {
      const { repositories, source, fetchedAt } = await fetchGitHub();
      return [
        ...repositories
          .slice(0, 8)
          .map((repo): Line => [
            link(repo.name, repo.url),
            { text: ' '.repeat(Math.max(1, 28 - repo.name.length)) },
            { text: pad(repo.language ?? '', 13) },
            dim(
              `${timeAgo(repo.pushedAt)}${repo.stars ? `, ${repo.stars} ${repo.stars === 1 ? 'star' : 'stars'}` : ''}`,
            ),
          ]),
        '',
        ...(source === 'live'
          ? []
          : [[dim(`GitHub is not answering. Saved copy from ${fetchedAt.slice(0, 10)}.`)]]),
        [dim('Profile  '), link(`github.com/${site.handle}`, site.github)],
      ];
    },
  },
  contact: {
    summary: 'How to reach me',
    run: () => [
      [dim('Email     '), link(site.email, `mailto:${site.email}`)],
      [dim('GitHub    '), link(`github.com/${site.handle}`, site.github)],
      [dim('LinkedIn  '), link('linkedin.com/in/sukhadsahay', site.linkedin)],
    ],
  },
  open: {
    summary: 'Open an app or a project',
    usage: 'open <name>',
    complete: openable,
    run: ([name], { openApp }) => {
      if (!name) return failure('Say what to open, for example "open projects".');
      if (isAppId(name)) {
        openApp(name, name === 'projects' ? { project: null } : undefined);
        return [`Opening ${name}`];
      }
      if (getProject(name)) {
        openApp('projects', { project: name });
        return [`Opening ${name}`];
      }
      return failure(`Nothing called "${name}" to open. Try: ${appList.map((app) => app.id).join(', ')}`);
    },
  },
  status: {
    summary: 'Check the server this site runs on',
    run: async (_args, { fetchHealth }) => {
      const health = await fetchHealth();
      return [
        [{ text: '● healthy', tone: 'ok' }],
        [dim('Environment  '), { text: health.environment }],
        [
          dim('Version      '),
          { text: health.commit ? `${health.version} (${health.commit})` : health.version },
        ],
        [dim('Uptime       '), { text: formatUptime(health.uptime) }],
      ];
    },
  },
  theme: {
    summary: 'Change the time of day',
    usage: 'theme <day|night|auto>',
    complete: () => ['day', 'night', 'auto'],
    run: ([value], { setTheme }) => {
      if (value !== 'day' && value !== 'night' && value !== 'auto')
        return failure('Choose one of: day, night, auto');
      setTheme(value);
      return [value === 'auto' ? 'Following your system setting' : `Set to ${value}`];
    },
  },
  whoami: {
    summary: 'Who is using this terminal',
    run: () => ['visitor', [dim('For the person who built it, run "about".')]],
  },
  date: { summary: 'Show the date and time', run: (_args, { now }) => [now.toString()] },
  echo: { summary: 'Print some text', usage: 'echo <text>', run: (args) => [args.join(' ')] },
  history: {
    summary: 'Commands you have run',
    run: (_args, { history }) => history.map((entry, index) => `${String(index + 1).padStart(4)}  ${entry}`),
  },
  clear: { summary: 'Clear the screen', run: () => ({ lines: [], clear: true }) },
  exit: { summary: 'Close the terminal', run: () => ({ lines: [], exit: true }) },
  ls: { summary: 'List apps', hidden: true, run: () => [appList.map((app) => app.id).join('  ')] },
  sudo: {
    summary: '',
    hidden: true,
    run: () => failure('visitor is not in the sudoers file. Nothing will be reported.'),
  },
};

const aliases: Record<string, string> = {
  '?': 'help',
  cls: 'clear',
  cd: 'open',
  cat: 'projects',
  uptime: 'status',
  quit: 'exit',
};

export async function runCommand(input: string, context: CommandContext): Promise<CommandResult> {
  const [name = '', ...args] = input.trim().split(/\s+/);
  if (!name) return { lines: [] };
  const key = name.toLowerCase();
  const resolved = aliases[key] ?? key;
  const command = Object.hasOwn(commands, resolved) ? commands[resolved] : undefined;
  if (!command) return { lines: failure(`${name}: command not found. Run "help" for a list.`) };
  try {
    const result = await command.run(
      resolved === 'echo' ? args : args.map((arg) => arg.toLowerCase()),
      context,
    );
    return Array.isArray(result) ? { lines: result } : result;
  } catch {
    return { lines: failure(`${name}: the server did not answer. Try again in a moment.`) };
  }
}

/** Completes a command name, or its first argument. Returns every candidate when several match. */
export function complete(input: string): { value: string; options: string[] } {
  const parts = input.trimStart().split(/\s+/);
  const typed = parts.at(-1)!.toLowerCase();
  const head = parts[0]!.toLowerCase();
  const pool =
    parts.length === 1
      ? Object.keys(commands).filter((name) => !commands[name]!.hidden)
      : parts.length === 2 && Object.hasOwn(commands, aliases[head] ?? head)
        ? (commands[aliases[head] ?? head]!.complete?.() ?? [])
        : [];
  const options = pool.filter((option) => option.startsWith(typed));
  if (options.length === 0) return { value: input, options };
  let shared = options[0]!;
  for (const option of options) while (!option.startsWith(shared)) shared = shared.slice(0, -1);
  const prefix = parts.slice(0, -1).join(' ');
  const value = `${prefix ? `${prefix} ` : ''}${shared}${options.length === 1 ? ' ' : ''}`;
  return { value, options };
}
