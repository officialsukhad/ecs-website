'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { site } from '@/config/site';
import { profile } from '@/content/profile';
import { useGitHub, useHealth } from '@/hooks/use-api';
import { useNow } from '@/hooks/use-now';
import { Skeleton } from '@/components/skeleton';
import { formatUptime, timeAgo } from '@/lib/date';
import { cn } from '@/lib/cn';
import { AppLink } from './app-link';

function Widget({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section
      className={cn('glass h-full min-h-39 rounded-[20px] p-4 text-ink', className)}
      aria-label={title}
    >
      {title ? <h2 className="mb-2.5 text-sm font-bold">{title}</h2> : null}
      {children}
    </section>
  );
}

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export function ClockWidget() {
  const now = useNow();
  const seconds = now?.getSeconds() ?? 0;
  const minutes = (now?.getMinutes() ?? 10) + seconds / 60;
  const hours = (now?.getHours() ?? 10) + minutes / 60;
  const hand = (turns: number) => ({ transform: `rotate(${turns * 360}deg)`, transformOrigin: '50px 50px' });
  return (
    <Widget className="grid place-items-center !p-3">
      <svg viewBox="0 0 100 100" className="size-[102px]" aria-hidden="true">
        <circle cx="50" cy="50" r="48" className="fill-surface" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x="48.75"
            y="7"
            width="2.5"
            height={i % 3 === 0 ? 9 : 5}
            rx="1.2"
            className={i % 3 === 0 ? 'fill-ink' : 'fill-ink-3'}
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        {now ? (
          <>
            <rect
              x="47.6"
              y="26"
              width="4.8"
              height="28"
              rx="2.4"
              className="fill-ink"
              style={hand(hours / 12)}
            />
            <rect
              x="48.2"
              y="14"
              width="3.6"
              height="40"
              rx="1.8"
              className="fill-ink"
              style={hand(minutes / 60)}
            />
            <g style={hand(seconds / 60)}>
              <rect x="49.3" y="12" width="1.4" height="48" rx="0.7" className="fill-lantern" />
            </g>
            <circle cx="50" cy="50" r="3" className="fill-lantern" />
          </>
        ) : null}
      </svg>
      <p className="mt-1.5 min-h-5 text-center text-xs leading-tight font-semibold">
        {now ? (
          <time dateTime={now.toISOString()}>
            <span className="sr-only">{timeFormat.format(now)}, </span>
            {dayFormat.format(now)}
          </time>
        ) : null}
      </p>
    </Widget>
  );
}

export function FocusWidget() {
  return (
    <Widget title="Right now">
      <ul className="grid gap-2 text-sm leading-snug">
        {profile.focus.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span className="mt-[7px] size-1.5 flex-none rounded-full bg-lantern" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </Widget>
  );
}

const environments: Record<string, string> = { production: 'Production', staging: 'Staging', local: 'Local' };

/** Reports on the container that served this page, measured from the visitor's browser. */
export function StatusWidget() {
  const { data, latency, error, refresh } = useHealth();
  const now = useNow();
  const [reading, setReading] = useState<{ uptime: number; at: number } | null>(null);
  if (data && now && reading?.uptime !== data.uptime) setReading({ uptime: data.uptime, at: now.getTime() });

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 60_000);
    return () => clearInterval(timer);
  }, [refresh]);

  const uptime = reading && now ? reading.uptime + (now.getTime() - reading.at) / 1000 : undefined;
  const rows: Array<[string, string | undefined]> = [
    ['Response', latency ? `${latency} ms` : undefined],
    ['Uptime', uptime === undefined ? undefined : formatUptime(Math.max(0, uptime))],
    ['Running', data ? (environments[data.environment] ?? data.environment) : undefined],
  ];
  return (
    <Widget title="This server">
      {error ? (
        <div className="text-sm">
          <p className="text-ink-2">The server did not answer.</p>
          <button type="button" className="link mt-2" onClick={refresh}>
            Check again
          </button>
        </div>
      ) : (
        <>
          <dl className="grid gap-1.5 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <dt className="text-ink-2">{label}</dt>
                <dd className="font-semibold tabular-nums">{value ?? <Skeleton className="h-4 w-14" />}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-2.5 flex items-center gap-2 text-sm">
            <span className={cn('running-dot', !data && 'opacity-30')} aria-hidden="true" />
            <span className="font-semibold">{data ? 'Healthy' : 'Checking'}</span>
          </div>
        </>
      )}
    </Widget>
  );
}

export function LatestWidget() {
  const { data } = useGitHub();
  const repository = data?.repositories.find((repo) => repo.name !== site.handle);
  return (
    <AppLink app="github" className="block">
      <Widget title="Latest on GitHub" className="!min-h-0">
        {repository ? (
          <>
            <p className="font-semibold">{repository.name}</p>
            {repository.description ? <p className="text-sm text-ink-2">{repository.description}</p> : null}
            <p className="mt-1 text-sm text-ink-2">Updated {timeAgo(repository.pushedAt)}</p>
          </>
        ) : (
          <div className="grid gap-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-56" />
          </div>
        )}
      </Widget>
    </AppLink>
  );
}
