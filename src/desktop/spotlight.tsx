'use client';

import { ArrowUpRight, Moon, Search, Sun } from 'lucide-react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AppIcon } from '@/components/icons/app-icon';
import { GitHubMark, LinkedInMark } from '@/components/icons/brand-icons';
import { ProjectCover } from '@/components/project-cover';
import { appList } from '@/config/apps';
import { site } from '@/config/site';
import { projects } from '@/content/projects';
import { usePreferences } from '@/hooks/use-preferences';
import { cn } from '@/lib/cn';
import { useDesktop } from './desktop-context';
import { searchResults } from './spotlight-search';

interface Result {
  id: string;
  label: string;
  kind: string;
  keywords: string;
  icon: ReactNode;
  run: () => void;
}

const glyph = 'grid size-8 place-items-center rounded-lg bg-surface-3 text-ink-2';

function SpotlightPanel({ onClose }: { onClose: () => void }) {
  const { openApp } = useDesktop();
  const present = useIsPresent();
  const { resolvedTheme, setTheme } = usePreferences();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    input.current?.focus();
    return () => {
      // Whatever was chosen may already have taken focus.
      if (document.activeElement !== document.body) return;
      const target = previous?.isConnected
        ? previous
        : document.querySelector<HTMLElement>('.window[data-active="true"]');
      target?.focus({ preventScroll: true });
    };
  }, []);

  const openLink = (url: string) => () => window.open(url, '_blank', 'noopener,noreferrer');
  const items: Result[] = [
    ...appList.map((app) => ({
      id: app.id,
      label: app.name,
      kind: 'App',
      keywords: app.description,
      icon: <AppIcon app={app.id} className="!size-8" />,
      run: () => openApp(app.id, app.id === 'projects' ? { project: null } : undefined),
    })),
    ...projects.map((project) => ({
      id: project.slug,
      label: project.name,
      kind: 'Project',
      keywords: `${project.tagline} ${project.technologies.join(' ')}`,
      icon: <ProjectCover cover={project.cover} className="size-8 rounded-lg" />,
      run: () => openApp('projects', { project: project.slug }),
    })),
    {
      id: 'theme',
      label: resolvedTheme === 'night' ? 'Use light appearance' : 'Use dark appearance',
      kind: 'Action',
      keywords: 'theme appearance dark light mode',
      icon: (
        <span className={glyph}>{resolvedTheme === 'night' ? <Sun size={17} /> : <Moon size={17} />}</span>
      ),
      run: () => setTheme(resolvedTheme === 'night' ? 'day' : 'night'),
    },
    {
      id: 'github-link',
      label: 'GitHub profile',
      kind: 'Link',
      keywords: 'code repositories',
      icon: (
        <span className={glyph}>
          <GitHubMark className="size-4" />
        </span>
      ),
      run: openLink(site.github),
    },
    {
      id: 'linkedin-link',
      label: 'LinkedIn profile',
      kind: 'Link',
      keywords: 'connect network',
      icon: (
        <span className={glyph}>
          <LinkedInMark className="size-4" />
        </span>
      ),
      run: openLink(site.linkedin),
    },
  ];
  const results = searchResults(items, query);
  const current = Math.min(selected, results.length - 1);

  function choose(result: Result | undefined) {
    if (!result) return;
    onClose();
    result.run();
  }

  function select(index: number) {
    setSelected(index);
    list.current?.children[index]?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <motion.div
      className="no-print fixed inset-0 z-[7000] flex items-start justify-center bg-black/15 px-4 pt-[max(12vh,16px)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal={present}
        aria-label="Search"
        className="glass glass-strong w-full max-w-xl overflow-hidden rounded-2xl"
        initial={{ scale: 0.97, y: -8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.98 }}
        transition={{ type: 'spring', duration: 0.3, bounce: 0.1 }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
          else if (event.key === 'ArrowDown') select((current + 1) % results.length || 0);
          else if (event.key === 'ArrowUp') select((current - 1 + results.length) % results.length || 0);
          else if (event.key === 'Enter') choose(results[current]);
          else if (event.key !== 'Tab') return; // The input is the only stop, so Tab stays put.
          event.preventDefault();
        }}
      >
        <div className="flex items-center gap-3 px-5">
          <Search size={20} className="flex-none text-ink-3" aria-hidden="true" />
          <input
            ref={input}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[current] ? `${listId}-${results[current].id}` : undefined}
            aria-label="Search apps, projects and links"
            placeholder="Search apps, projects and links"
            autoComplete="off"
            spellCheck={false}
            className="h-15 w-full bg-transparent text-lg outline-none placeholder:text-ink-3"
          />
        </div>
        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="scroll-area max-h-[min(52vh,400px)] border-t border-line p-2"
        >
          {results.map((result, index) => (
            <li
              key={result.id}
              id={`${listId}-${result.id}`}
              role="option"
              aria-selected={index === current}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5',
                index === current && 'bg-accent text-on-accent',
              )}
              onPointerMove={() => index !== current && setSelected(index)}
              onClick={() => choose(result)}
            >
              <span className="size-8 flex-none">{result.icon}</span>
              <span className="flex-1 truncate font-medium">{result.label}</span>
              <span
                className={cn(
                  'flex items-center gap-1 text-sm',
                  index === current ? 'opacity-85' : 'text-ink-3',
                )}
              >
                {result.kind}
                {result.kind === 'Link' ? <ArrowUpRight size={14} aria-hidden="true" /> : null}
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 ? (
          <p className="px-5 pb-5 text-ink-2" role="status">
            Nothing matches “{query}”. Try an app, a project or a technology.
          </p>
        ) : null}
      </motion.div>
    </motion.div>
  );
}

export function Spotlight({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Every opening is a new panel. Otherwise reopening during the closing animation would revive the
  // old one, with its old query and without focus.
  const [wasOpen, setWasOpen] = useState(open);
  const [run, setRun] = useState(0);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setRun(run + 1);
  }
  return <AnimatePresence>{open ? <SpotlightPanel key={run} onClose={onClose} /> : null}</AnimatePresence>;
}
