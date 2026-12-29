'use client';

import { ArrowUpRight, GitFork, RotateCw, Search, Star } from 'lucide-react';
import { useState } from 'react';
import { GitHubMark } from '@/components/icons/brand-icons';
import { Skeleton } from '@/components/skeleton';
import { site } from '@/config/site';
import { useGitHub } from '@/hooks/use-api';
import type { GitHubOverview, Repository } from '@/integrations/github-types';
import { timeAgo } from '@/lib/date';

type Sort = 'recent' | 'stars' | 'name';

/** Dots only. The language name is always written next to them. */
const languageColors: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#e0b93a',
  Python: '#4f86b5',
  'C++': '#e0588a',
  C: '#7c8a94',
  HTML: '#dc5a33',
  CSS: '#7a55b8',
};

const sorters: Record<Sort, (a: Repository, b: Repository) => number> = {
  recent: (a, b) => b.pushedAt.localeCompare(a.pushedAt),
  stars: (a, b) => b.stars - a.stars || b.pushedAt.localeCompare(a.pushedAt),
  name: (a, b) => a.name.localeCompare(b.name),
};

function Language({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="size-2.5 rounded-full"
        style={{ background: languageColors[name] ?? 'var(--ink-3)' }}
        aria-hidden="true"
      />
      {name}
    </span>
  );
}

function Summary({ data }: { data: GitHubOverview }) {
  const counts = new Map<string, number>();
  for (const { language } of data.repositories)
    if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  const languages = [...counts].sort((a, b) => b[1] - a[1]);
  const total = languages.reduce((sum, [, count]) => sum + count, 0);
  const stars = data.repositories.reduce((sum, repository) => sum + repository.stars, 0);
  return (
    <div className="space-y-7">
      <dl className="flex gap-8 @3xl/window:block @3xl/window:space-y-3">
        <div>
          <dt className="text-sm text-ink-2">Public repositories</dt>
          <dd className="text-2xl font-bold tabular-nums">{data.repositories.length}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-2">Stars</dt>
          <dd className="text-2xl font-bold tabular-nums">{stars}</dd>
        </div>
      </dl>
      <section>
        <h3 className="text-sm font-bold">Primary languages</h3>
        <div className="mt-2.5 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {languages.map(([name, count]) => (
            <span
              key={name}
              style={{
                width: `${(count / total) * 100}%`,
                background: languageColors[name] ?? 'var(--ink-3)',
              }}
            />
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm @3xl/window:grid-cols-1">
          {languages.map(([name, count]) => (
            <li key={name} className="flex justify-between">
              <Language name={name} />
              <span className="text-ink-2 tabular-nums">
                {count}
                <span className="sr-only"> repositories</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      {data.activity.length ? (
        <section>
          <h3 className="text-sm font-bold">Recent activity</h3>
          <ul className="mt-2.5 space-y-3 text-sm">
            {data.activity.map((event) => (
              <li key={event.id}>
                <a href={event.url} target="_blank" rel="noopener noreferrer" className="link break-words">
                  {event.repo}
                </a>
                <p className="break-words">{event.summary}</p>
                <p className="text-ink-3">{timeAgo(event.at)}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function Loading() {
  return (
    <div role="status" aria-label="Loading repositories" className="grid gap-3 p-5">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="grid gap-2 rounded-xl p-4 shadow-[0_0_0_1px_var(--line)]">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-28" />
        </div>
      ))}
    </div>
  );
}

function Failed({ retry }: { retry: () => void }) {
  return (
    <div className="grid h-full place-items-center p-8 text-center">
      <div>
        <h3 className="text-lg font-bold">Couldn’t load repositories</h3>
        <p className="mx-auto mt-2 max-w-[44ch] text-ink-2">
          The request didn’t get through. Check your connection and try again, or see everything on GitHub.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button type="button" className="button button-primary" onClick={retry}>
            <RotateCw size={16} aria-hidden="true" />
            Try again
          </button>
          <a href={site.github} target="_blank" rel="noopener noreferrer" className="button">
            Open GitHub
          </a>
        </div>
      </div>
    </div>
  );
}

const dateFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' });

export function GitHub() {
  const { data, error, refresh } = useGitHub();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('recent');

  if (!data) return error ? <Failed retry={refresh} /> : <Loading />;

  const needle = query.trim().toLowerCase();
  const visible = data.repositories
    .filter(({ name, description, language }) =>
      `${name} ${description ?? ''} ${language ?? ''}`.toLowerCase().includes(needle),
    )
    .sort(sorters[sort]);

  return (
    <div className="scroll-area flex h-full flex-col @3xl/window:flex-row">
      <aside className="sidebar flex-none p-5 @max-3xl/window:border-r-0 @max-3xl/window:border-b @max-3xl/window:border-line @3xl/window:w-60 @3xl/window:overflow-y-auto">
        <a href={site.github} target="_blank" rel="noopener noreferrer" className="button mb-6 w-full">
          <GitHubMark className="size-[18px]" />
          {site.handle}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
        <Summary data={data} />
      </aside>
      <div className="flex-1 @3xl/window:overflow-y-auto">
        <div className="sticky top-0 z-[1] flex gap-2.5 border-b border-line bg-surface p-3">
          <label className="relative flex-1">
            <span className="sr-only">Search repositories</span>
            <Search
              size={17}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search repositories"
              className="field !pl-9 placeholder:text-ink-3"
            />
          </label>
          <label>
            <span className="sr-only">Sort by</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="field h-full"
            >
              <option value="recent">Recent</option>
              <option value="stars">Stars</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
        {data.source !== 'live' ? (
          <p className="mx-5 mt-5 rounded-xl bg-lantern-soft px-4 py-3 text-sm text-lantern-ink">
            GitHub isn’t answering right now, so this is a saved copy from{' '}
            {dateFormat.format(new Date(data.fetchedAt))}.
          </p>
        ) : null}
        <ul className="grid gap-3 p-5">
          {visible.map((repository) => (
            <li
              key={repository.name}
              className="relative rounded-xl bg-surface p-4 shadow-[0_0_0_1px_var(--line)] transition-shadow hover:shadow-[0_0_0_1px_var(--line),0_6px_18px_rgb(var(--shadow)/0.12)]"
            >
              <h3 className="font-semibold break-words">
                <a
                  href={repository.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lake after:absolute after:inset-0 after:rounded-xl"
                >
                  {repository.name}
                </a>
              </h3>
              {repository.description ? <p className="mt-1 text-ink-2">{repository.description}</p> : null}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-2">
                {repository.language ? <Language name={repository.language} /> : null}
                {repository.stars ? (
                  <span className="flex items-center gap-1">
                    <Star size={14} aria-hidden="true" />
                    {repository.stars}
                    <span className="sr-only">stars</span>
                  </span>
                ) : null}
                {repository.forks ? (
                  <span className="flex items-center gap-1">
                    <GitFork size={14} aria-hidden="true" />
                    {repository.forks}
                    <span className="sr-only">forks</span>
                  </span>
                ) : null}
                <span>Updated {timeAgo(repository.pushedAt)}</span>
              </div>
            </li>
          ))}
        </ul>
        {visible.length === 0 ? (
          <p className="px-5 pb-6 text-ink-2" role="status">
            No repositories match “{query}”.
          </p>
        ) : null}
      </div>
    </div>
  );
}
