'use client';

import { ArrowUpRight, ChevronLeft, GitFork, Info, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { GitHubMark } from '@/components/icons/brand-icons';
import { ProjectCover } from '@/components/project-cover';
import { site } from '@/config/site';
import {
  getProject,
  projectCategories,
  projects,
  type Project,
  type ProjectCategory,
} from '@/content/projects';
import { AppLink } from '@/desktop/app-link';
import { useDesktop } from '@/desktop/desktop-context';
import { useGitHub } from '@/hooks/use-api';
import { timeAgo } from '@/lib/date';
import { cn } from '@/lib/cn';
import { moveFocus } from '@/lib/focus';

type Filter = ProjectCategory | 'all';

const filters: Array<{ id: Filter; label: string; count: number }> = [
  { id: 'all', label: 'All projects', count: projects.length },
  ...(Object.entries(projectCategories) as Array<[ProjectCategory, string]>).map(([id, label]) => ({
    id,
    label,
    count: projects.filter((project) => project.category === id).length,
  })),
];

function useRepository(project: Project) {
  return useGitHub().data?.repositories.find((repository) => repository.name === project.repo);
}

function Stars({ project, className }: { project: Project; className?: string }) {
  const repository = useRepository(project);
  if (!repository?.stars) return null;
  return (
    <span className={cn('flex items-center gap-1 text-sm font-semibold text-ink-2', className)}>
      <Star size={14} aria-hidden="true" />
      {repository.stars}
      <span className="sr-only">stars</span>
    </span>
  );
}

function FeaturedCard({ project }: { project: Project }) {
  return (
    <AppLink
      app="projects"
      project={project.slug}
      className="group grid overflow-hidden rounded-2xl bg-surface shadow-[0_0_0_1px_var(--line)] transition-shadow hover:shadow-[0_0_0_1px_var(--line),0_12px_30px_rgb(var(--shadow)/0.16)] @2xl/window:grid-cols-2"
    >
      <ProjectCover
        cover={project.cover}
        className="aspect-video @2xl/window:aspect-auto @2xl/window:min-h-56"
      />
      <div className="flex flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-bold">{project.name}</h3>
          <Stars project={project} className="mt-1.5" />
        </div>
        <p className="mt-2 text-ink-2">{project.tagline}</p>
        {project.status ? (
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
            <span className="running-dot" aria-hidden="true" />
            {project.status}
          </p>
        ) : null}
        <p className="mt-auto pt-5 text-sm text-ink-2">{project.technologies.slice(0, 5).join(', ')}</p>
      </div>
    </AppLink>
  );
}

function Card({ project }: { project: Project }) {
  return (
    <AppLink
      app="projects"
      project={project.slug}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-[0_0_0_1px_var(--line)] transition-shadow hover:shadow-[0_0_0_1px_var(--line),0_12px_30px_rgb(var(--shadow)/0.16)]"
    >
      <div className="overflow-hidden">
        <ProjectCover
          cover={project.cover}
          className="aspect-[2/1] transition-transform duration-500 ease-out-soft group-hover:scale-[1.035]"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold">{project.name}</h3>
          <Stars project={project} />
        </div>
        <p className="mt-1 text-sm text-ink-2">{project.tagline}</p>
        <p className="mt-auto pt-3 text-sm text-ink-3">{project.technologies.slice(0, 3).join(', ')}</p>
      </div>
    </AppLink>
  );
}

function Overview() {
  const [filter, setFilter] = useState<Filter>('all');
  const visible = projects.filter((project) => filter === 'all' || project.category === filter);
  const featured = visible.filter((project) => project.featured);
  const rest = visible.filter((project) => !project.featured);
  return (
    <div className="flex h-full flex-col @3xl/window:flex-row">
      <div
        role="group"
        aria-label="Filter projects"
        className="sidebar flex flex-none gap-1 overflow-x-auto p-3 @max-3xl/window:border-r-0 @max-3xl/window:border-b @max-3xl/window:border-line @3xl/window:w-56 @3xl/window:flex-col"
      >
        {filters.map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            className="sidebar-item @max-3xl/window:w-auto @max-3xl/window:whitespace-nowrap"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            <span className="flex-1">{label}</span>
            <span className="text-sm tabular-nums opacity-75">{count}</span>
          </button>
        ))}
      </div>
      <div className="scroll-area flex-1 space-y-5 p-5">
        {featured.map((project) => (
          <FeaturedCard key={project.slug} project={project} />
        ))}
        <ul className="grid gap-5 @xl/window:grid-cols-2 @4xl/window:grid-cols-3">
          {rest.map((project) => (
            <li key={project.slug}>
              <Card project={project} />
            </li>
          ))}
        </ul>
        <p className="pb-1 text-ink-2">
          There’s more in the{' '}
          <AppLink app="github" className="link">
            GitHub app
          </AppLink>
          , straight from my account.
        </p>
      </div>
    </div>
  );
}

function Detail({ project }: { project: Project }) {
  const { openApp } = useDesktop();
  const { data } = useGitHub();
  const repository = useRepository(project);
  const heading = useRef<HTMLHeadingElement>(null);
  const url = `${site.github}/${project.repo}`;

  useEffect(() => moveFocus(heading.current), []);

  return (
    <article className="scroll-area h-full">
      <header className="grid items-center gap-6 border-b border-line bg-surface-2 p-6 @3xl/window:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @3xl/window:p-8">
        <div className="@max-3xl/window:order-2">
          <button
            type="button"
            className="-ml-2 flex min-h-8 items-center gap-0.5 rounded-lg pr-2 font-semibold text-lake compact:min-h-11"
            onClick={() => openApp('projects', { project: null })}
          >
            <ChevronLeft size={19} aria-hidden="true" />
            All projects
          </button>
          <h3 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-bold outline-none">
            {project.name}
          </h3>
          <p className="mt-2 text-lg leading-snug text-ink-2">{project.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-primary"
              >
                Open the live site
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ) : null}
            <a href={url} target="_blank" rel="noopener noreferrer" className="button">
              <GitHubMark className="size-[18px]" />
              View the code
            </a>
          </div>
        </div>
        <ProjectCover cover={project.cover} className="aspect-video w-full rounded-xl" />
      </header>
      <div className="grid gap-8 p-6 @3xl/window:grid-cols-[minmax(0,1fr)_240px] @3xl/window:p-8">
        <div>
          <p className="max-w-[64ch] text-base">{project.description}</p>
          <h4 className="mt-7 text-lg font-bold">How it’s built</h4>
          <ul className="mt-3 grid max-w-[64ch] gap-2.5">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-3">
                <span className="mt-2.5 h-0.5 w-3 flex-none rounded-full bg-lake" aria-hidden="true" />
                {highlight}
              </li>
            ))}
          </ul>
          {project.note ? (
            <p className="mt-7 flex max-w-[64ch] gap-3 rounded-xl bg-lantern-soft p-4 text-lantern-ink">
              <Info size={19} className="mt-0.5 flex-none" aria-hidden="true" />
              {project.note}
            </p>
          ) : null}
        </div>
        <dl className="h-fit space-y-5 text-sm">
          {project.status ? (
            <div>
              <dt className="text-ink-2">Status</dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold">
                <span className="running-dot" aria-hidden="true" />
                {project.status}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-ink-2">Built with</dt>
            <dd>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {project.technologies.map((technology) => (
                  <li key={technology} className="tag">
                    {technology}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          {repository ? (
            <div>
              <dt className="text-ink-2">On GitHub</dt>
              <dd className="mt-1 space-y-1 font-semibold">
                <p>Updated {timeAgo(repository.pushedAt)}</p>
                {repository.stars || repository.forks ? (
                  <p className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5">
                      <Star size={14} aria-hidden="true" />
                      {repository.stars} {repository.stars === 1 ? 'star' : 'stars'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <GitFork size={14} aria-hidden="true" />
                      {repository.forks} {repository.forks === 1 ? 'fork' : 'forks'}
                    </span>
                  </p>
                ) : null}
                {data?.source === 'snapshot' ? (
                  <p className="font-normal text-ink-3">From a saved copy</p>
                ) : null}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    </article>
  );
}

export function Projects() {
  const { state } = useDesktop();
  const project = state.project ? getProject(state.project) : undefined;
  const shift = project ? 26 : -26;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={project?.slug ?? 'overview'}
        className="h-full"
        initial={{ opacity: 0, x: shift }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.08 } }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        {project ? <Detail project={project} /> : <Overview />}
      </motion.div>
    </AnimatePresence>
  );
}
