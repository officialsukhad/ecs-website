import 'server-only';
import { z } from 'zod';
import { env } from '@/config/env';
import { site } from '@/config/site';
import snapshot from '@/content/github-snapshot.json';
import type { Activity, GitHubOverview, Repository } from './github-types';

const FRESH_MS = 60 * 60 * 1000;
/** After a failure, wait before asking again so an outage or rate limit is not made worse. */
const RETRY_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 6000;

/** Experiments, empty repositories and automation that would only add noise. */
const HIDDEN = new Set(['exp', 'claude_test', 'Test_Repo', 'go-go-go', 'github-activity']);

const repositorySchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  stargazers_count: z.number(),
  forks_count: z.number(),
  homepage: z.string().nullable(),
  pushed_at: z.string(),
  fork: z.boolean(),
  private: z.boolean(),
  archived: z.boolean(),
});

const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  public: z.boolean(),
  created_at: z.string(),
  repo: z.object({ name: z.string() }),
  payload: z
    .object({
      action: z.string().optional(),
      ref: z.string().nullish(),
      ref_type: z.string().optional(),
      number: z.number().optional(),
    })
    .loose(),
});

export class GitHubError extends Error {
  constructor(
    message: string,
    readonly retryAt?: number,
  ) {
    super(message);
    this.name = 'GitHubError';
  }
}

async function request(path: string): Promise<unknown> {
  const response = await fetch(`${env.githubApiUrl}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'portfolio-website',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(env.githubToken ? { Authorization: `Bearer ${env.githubToken}` } : {}),
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const limited = response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0';
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
    throw new GitHubError(
      limited ? 'GitHub rate limit reached' : `GitHub responded with ${response.status}`,
      limited && reset > Date.now() ? reset : undefined,
    );
  }
  return response.json();
}

function httpsUrl(value: string | null): string | null {
  return value && URL.canParse(value) && new URL(value).protocol === 'https:' ? value : null;
}

export function toRepositories(payload: unknown): Repository[] {
  return z
    .array(repositorySchema)
    .parse(payload)
    .filter((repo) => !repo.private && !repo.fork && !HIDDEN.has(repo.name))
    .map((repo) => ({
      name: repo.name,
      url: `${site.github}/${repo.name}`,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      homepage: httpsUrl(repo.homepage),
      pushedAt: repo.pushed_at,
    }));
}

function describe(event: z.infer<typeof eventSchema>): string | null {
  const { action, ref, ref_type: refType, number } = event.payload;
  switch (event.type) {
    case 'PushEvent':
      return `Pushed to ${ref?.replace('refs/heads/', '') ?? 'a branch'}`;
    case 'PullRequestEvent':
      return action && number
        ? `${action[0]!.toUpperCase()}${action.slice(1)} pull request #${number}`
        : null;
    case 'CreateEvent':
      return refType === 'repository' ? 'Created the repository' : `Created ${refType} ${ref ?? ''}`.trim();
    case 'ReleaseEvent':
      return 'Published a release';
    default:
      return null;
  }
}

export function toActivity(payload: unknown): Activity[] {
  const seen = new Set<string>();
  const activity: Activity[] = [];
  for (const event of z.array(eventSchema).parse(payload)) {
    const [owner, repo] = event.repo.name.split('/');
    const summary = describe(event);
    if (!event.public || !repo || !summary || HIDDEN.has(repo)) continue;
    // Several pushes to one branch in a day read as one line.
    const key = `${event.repo.name}:${summary}:${event.created_at.slice(0, 10)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    activity.push({
      id: event.id,
      repo: owner === site.handle ? repo : event.repo.name,
      url: `https://github.com/${event.repo.name}`,
      summary,
      at: event.created_at,
    });
  }
  return activity.slice(0, 8);
}

export function getSnapshot(): GitHubOverview {
  return {
    source: 'snapshot',
    fetchedAt: snapshot.capturedAt,
    repositories: snapshot.repositories.map(
      ({ name, description, language, stars, forks, homepage, pushedAt }) => ({
        name,
        url: `${site.github}/${name}`,
        description,
        language,
        stars,
        forks,
        homepage,
        pushedAt,
      }),
    ),
    activity: [],
  };
}

async function load(): Promise<GitHubOverview> {
  const [repositories, activity] = await Promise.all([
    request(`/users/${site.handle}/repos?per_page=100&sort=pushed`).then(toRepositories),
    // Activity is a bonus: the page is still useful without it.
    request(`/users/${site.handle}/events/public?per_page=100`)
      .then(toActivity)
      .catch(() => []),
  ]);
  return { source: 'live', fetchedAt: new Date().toISOString(), repositories, activity };
}

let cached: GitHubOverview | undefined;
let nextFetchAt = 0;
let inFlight: Promise<GitHubOverview> | undefined;

/** Never throws: falls back to the last good copy, then to the snapshot in the repository. */
export async function getGitHubOverview(): Promise<GitHubOverview> {
  const fallback = () => (cached ? { ...cached, source: 'stale' as const } : getSnapshot());
  if (Date.now() < nextFetchAt) {
    return cached && Date.now() - Date.parse(cached.fetchedAt) < FRESH_MS ? cached : fallback();
  }
  inFlight ??= load()
    .then((overview) => {
      cached = overview;
      nextFetchAt = Date.now() + FRESH_MS;
      return overview;
    })
    .catch((error: unknown) => {
      const retryAt = error instanceof GitHubError ? error.retryAt : undefined;
      nextFetchAt = Math.max(Date.now() + RETRY_MS, retryAt ?? 0);
      console.warn(
        'GitHub data unavailable, using a fallback:',
        error instanceof Error ? error.message : error,
      );
      return fallback();
    })
    .finally(() => {
      inFlight = undefined;
    });
  return inFlight;
}

/** Test hook. */
export function resetGitHubCache(): void {
  cached = undefined;
  nextFetchAt = 0;
  inFlight = undefined;
}
