export interface Repository {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  homepage: string | null;
  pushedAt: string;
}

export interface Activity {
  id: string;
  repo: string;
  url: string;
  summary: string;
  at: string;
}

export interface GitHubOverview {
  /** "live" came from the API recently; "stale" is an older live copy; "snapshot" shipped with the site. */
  source: 'live' | 'stale' | 'snapshot';
  fetchedAt: string;
  repositories: Repository[];
  activity: Activity[];
}
