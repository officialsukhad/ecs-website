'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { site } from '@/config/site';
import { profile } from '@/content/profile';
import { useGitHub, useHealth } from '@/hooks/use-api';
import { useNow } from '@/hooks/use-now';
import { Logo } from '@/components/logo';
import { Skeleton } from '@/components/skeleton';
import { formatUptime, timeAgo } from '@/lib/date';
import { cn } from '@/lib/cn';
import { AppLink } from './app-link';

function Widget({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section
      className={cn('widget glass h-full rounded-[20px] p-4 text-ink desk:min-h-40', className)}
      aria-label={title}
    >
      {title ? <h2 className="mb-2 text-sm font-semibold text-ink-2">{title}</h2> : null}
      {children}
    </section>
  );
}

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export function ClockWidget() {
  const now = useNow();
  const seconds = now?.getSeconds() ?? 0;
  const minutes = (now?.getMinutes() ?? 10) + seconds / 60;
  const hours = (now?.getHours() ?? 10) + minutes / 60;
  const hand = (turns: number) => ({ transform: `rotate(${turns * 360}deg)`, transformOrigin: '50px 50px' });
  return (
    <Widget className="grid place-items-center !p-3">
      <svg viewBox="0 0 100 100" className="size-full max-h-34" aria-hidden="true">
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
              <rect x="49.3" y="12" width="1.4" height="48" rx="0.7" className="fill-orange" />
            </g>
            <circle cx="50" cy="50" r="3" className="fill-orange" />
          </>
        ) : null}
      </svg>
      {now ? (
        <time dateTime={now.toISOString()} className="sr-only">
          {timeFormat.format(now)}
        </time>
      ) : null}
    </Widget>
  );
}

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long' });
const fullDateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });

/** This month, with today picked out. */
export function CalendarWidget() {
  const now = useNow();
  const year = now?.getFullYear() ?? 0;
  const month = now?.getMonth() ?? 0;
  const lead = now ? new Date(year, month, 1).getDay() : 0;
  const days = now ? new Date(year, month + 1, 0).getDate() : 0;
  return (
    <Widget className="!p-3.5">
      {now ? (
        <>
          <time dateTime={now.toISOString().slice(0, 10)} className="sr-only">
            {fullDateFormat.format(now)}
          </time>
          <div aria-hidden="true">
            <p className="text-[0.6875rem] font-bold text-danger uppercase">{monthFormat.format(now)}</p>
            <div className="mt-1 grid grid-cols-7 text-center text-[0.625rem] leading-[17px] font-medium tabular-nums">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                <span key={index} className="font-semibold text-ink-3">
                  {day}
                </span>
              ))}
              {Array.from({ length: days }, (_, index) => (
                <span
                  key={index}
                  style={index === 0 ? { gridColumnStart: lead + 1 } : undefined}
                  className={
                    index + 1 === now.getDate()
                      ? 'mx-auto size-[17px] rounded-full bg-[#d70015] font-bold text-white'
                      : undefined
                  }
                >
                  {index + 1}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </Widget>
  );
}

/** Who this is, for someone who has just arrived. */
export function ProfileWidget() {
  return (
    <section className="widget glass flex h-full flex-col justify-between gap-4 rounded-[20px] p-4 text-ink desk:min-h-40">
      <div className="flex items-center gap-3.5">
        <span className="grid size-14 flex-none place-items-center rounded-full bg-gradient-to-b from-[#74c7ff] to-[#1660d8] text-white">
          <Logo className="size-9" />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl leading-tight font-bold desk:text-[1.375rem]">{site.name}</h1>
          <p className="mt-1 leading-snug text-ink-2">{profile.headline}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <AppLink app="projects" project={null} className="button button-primary flex-1">
          See my projects
        </AppLink>
        <AppLink app="contact" className="button flex-1">
          Get in touch
        </AppLink>
      </div>
    </section>
  );
}

export function FocusWidget() {
  return (
    <Widget title="Right now">
      <ul className="grid gap-2 text-sm leading-snug">
        {profile.focus.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span className="mt-[6px] size-1.5 flex-none rounded-full bg-accent" aria-hidden="true" />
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
            <span className={cn('live-dot', !data && 'opacity-30')} aria-hidden="true" />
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
