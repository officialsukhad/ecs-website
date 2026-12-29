// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getGitHubOverview, resetGitHubCache, toActivity, toRepositories } from '@/integrations/github';

const repo = (overrides = {}) => ({
  name: 'safezone',
  description: 'Safety',
  language: 'TypeScript',
  stargazers_count: 18,
  forks_count: 6,
  homepage: 'https://safezone.sukhad.online',
  pushed_at: '2026-12-14T13:32:28Z',
  fork: false,
  private: false,
  archived: false,
  ...overrides,
});
const event = (id: string, overrides = {}) => ({
  id,
  type: 'PushEvent',
  public: true,
  created_at: '2026-12-14T10:00:00Z',
  repo: { name: 'officialsukhad/safezone' },
  payload: { ref: 'refs/heads/main' },
  ...overrides,
});
const json = (body: unknown, init?: ResponseInit) => Response.json(body, init);

beforeEach(() => {
  resetGitHubCache();
  vi.stubEnv('GITHUB_TOKEN', '');
  vi.useFakeTimers({ now: new Date('2026-12-29T10:00:00Z') });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  return () => vi.useRealTimers();
});

describe('mapping', () => {
  it('drops private, forked and hidden repositories', () => {
    const repositories = toRepositories([
      repo(),
      repo({ name: 'secret', private: true }),
      repo({ name: 'fork', fork: true }),
      repo({ name: 'claude_test' }),
    ]);
    expect(repositories.map(({ name }) => name)).toEqual(['safezone']);
  });

  it('refuses homepages that are not https', () => {
    expect(toRepositories([repo({ homepage: 'javascript:alert(1)' })])[0]!.homepage).toBeNull();
    expect(toRepositories([repo({ homepage: '' })])[0]!.homepage).toBeNull();
  });

  it('merges repeated pushes and skips event types with nothing to say', () => {
    const activity = toActivity([
      event('1'),
      event('2'),
      event('3', { type: 'WatchEvent', payload: {} }),
      event('4', { type: 'PullRequestEvent', payload: { action: 'opened', number: 7 } }),
    ]);
    expect(activity.map(({ summary }) => summary)).toEqual(['Pushed to main', 'Opened pull request #7']);
  });
});

describe('getGitHubOverview', () => {
  const respond = (reply: (url: string) => Response) => {
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => reply(url));
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };
  const healthy = (url: string) => json(url.includes('/repos') ? [repo()] : [event('1')]);

  it('shares one request between simultaneous visitors and caches the answer', async () => {
    const fetchMock = respond(healthy);
    const results = await Promise.all([getGitHubOverview(), getGitHubOverview(), getGitHubOverview()]);
    expect(results.every(({ source }) => source === 'live')).toBe(true);
    await getGitHubOverview();
    expect(fetchMock).toHaveBeenCalledTimes(2); // repositories and events
  });

  it('falls back to the snapshot when GitHub has never answered', async () => {
    respond(() => json({}, { status: 500 }));
    const overview = await getGitHubOverview();
    expect(overview.source).toBe('snapshot');
    expect(overview.repositories.length).toBeGreaterThan(5);
  });

  it('waits for the rate limit to reset before asking again', async () => {
    const reset = Date.now() / 1000 + 1800;
    const fetchMock = respond(() =>
      json(
        {},
        { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(reset) } },
      ),
    );
    await getGitHubOverview();
    const calls = fetchMock.mock.calls.length;
    vi.advanceTimersByTime(20 * 60 * 1000);
    await getGitHubOverview();
    expect(fetchMock).toHaveBeenCalledTimes(calls);
    vi.advanceTimersByTime(11 * 60 * 1000);
    await getGitHubOverview();
    expect(fetchMock.mock.calls.length).toBeGreaterThan(calls);
  });

  it('serves the last good copy when a refresh fails', async () => {
    respond(healthy);
    await getGitHubOverview();
    vi.advanceTimersByTime(61 * 60 * 1000);
    respond(() => {
      throw new TypeError('network down');
    });
    expect((await getGitHubOverview()).source).toBe('stale');
    expect((await getGitHubOverview()).source).toBe('stale');
  });

  it('keeps repositories when only the events request fails', async () => {
    respond((url) => (url.includes('/events') ? json({}, { status: 502 }) : healthy(url)));
    expect(await getGitHubOverview()).toMatchObject({ source: 'live', activity: [] });
  });

  it('rejects an unexpected payload', async () => {
    respond(() => json([{ nonsense: true }]));
    expect((await getGitHubOverview()).source).toBe('snapshot');
  });

  it('sends the token only when one is set', async () => {
    const fetchMock = respond(healthy);
    await getGitHubOverview();
    expect(fetchMock.mock.calls[0]![1]!.headers).not.toHaveProperty('Authorization');
    resetGitHubCache();
    vi.stubEnv('GITHUB_TOKEN', 'test-token');
    await getGitHubOverview();
    expect(fetchMock.mock.lastCall![1]!.headers).toMatchObject({ Authorization: 'Bearer test-token' });
  });
});
