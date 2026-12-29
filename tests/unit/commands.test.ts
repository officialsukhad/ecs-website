import { describe, expect, it, vi } from 'vitest';
import {
  commands,
  complete,
  runCommand,
  type CommandContext,
  type Line,
} from '@/applications/terminal/commands';

const context = (overrides: Partial<CommandContext> = {}): CommandContext => ({
  now: new Date('2026-12-29T10:00:00Z'),
  history: ['help', 'about'],
  openApp: vi.fn(),
  setTheme: vi.fn(),
  fetchGitHub: vi.fn().mockResolvedValue({
    source: 'live',
    fetchedAt: '2026-12-29T10:00:00Z',
    activity: [],
    repositories: [
      {
        name: 'safezone',
        url: 'https://github.com/officialsukhad/safezone',
        language: 'TypeScript',
        stars: 18,
        forks: 6,
        description: null,
        homepage: null,
        pushedAt: '2026-12-14T00:00:00Z',
      },
    ],
  }),
  fetchHealth: vi.fn().mockResolvedValue({
    status: 'ok',
    environment: 'local',
    version: '1.0.0',
    commit: 'abc1234',
    uptime: 65,
  }),
  ...overrides,
});
const text = (lines: Line[]) =>
  lines.map((line) => (typeof line === 'string' ? line : line.map((span) => span.text).join(''))).join('\n');
const output = async (input: string, ctx = context()) => text((await runCommand(input, ctx)).lines);

describe('terminal commands', () => {
  it.each([
    'help',
    'about',
    'projects',
    'skills',
    'github',
    'contact',
    'date',
    'whoami',
    'experience',
    'status',
  ])('%s prints something useful', async (name) => {
    expect((await output(name)).length).toBeGreaterThan(5);
  });

  it('documents every visible command in help', async () => {
    const help = await output('help');
    for (const [name, { hidden }] of Object.entries(commands)) if (!hidden) expect(help).toContain(name);
  });

  it('ignores case and extra spaces', async () => {
    expect(await output('  PROJECTS   SafeZone ')).toContain('PostGIS');
  });

  it('clears and exits through flags', async () => {
    expect(await runCommand('clear', context())).toMatchObject({ clear: true });
    expect(await runCommand('exit', context())).toMatchObject({ exit: true });
  });

  it('opens apps and projects', async () => {
    const ctx = context();
    await runCommand('open contact', ctx);
    await runCommand('open safezone', ctx);
    expect(ctx.openApp).toHaveBeenNthCalledWith(1, 'contact', undefined);
    expect(ctx.openApp).toHaveBeenNthCalledWith(2, 'projects', { project: 'safezone' });
  });

  it('explains mistakes', async () => {
    expect(await output('nope')).toContain('command not found');
    expect(await output('open nope')).toContain('Nothing called "nope"');
    expect(await output('open')).toContain('Say what to open');
    expect(await output('theme purple')).toContain('Choose one of');
  });

  it.each(['constructor', '__proto__', 'toString'])('does not treat %s as a command', async (name) => {
    expect(await output(name)).toContain('command not found');
    expect(complete(`${name} x`).options).toEqual([]);
  });

  it('prints echoed text as typed', async () => {
    expect(await output('echo Hello <b>World</b>')).toBe('Hello <b>World</b>');
  });

  it('reports a failed request instead of throwing', async () => {
    const ctx = context({ fetchHealth: vi.fn().mockRejectedValue(new Error('offline')) });
    expect(await output('status', ctx)).toContain('did not answer');
  });

  it('completes commands and arguments', () => {
    expect(complete('proj')).toEqual({ value: 'projects ', options: ['projects'] });
    expect(complete('open safe').value).toBe('open safezone ');
    expect(complete('e').options).toEqual(['experience', 'echo', 'exit']);
    expect(complete('zzz')).toEqual({ value: 'zzz', options: [] });
  });
});
