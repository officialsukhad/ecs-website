'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { experience } from '@/content/experience';
import { getProject } from '@/content/projects';
import { AppLink } from '@/desktop/app-link';
import { cn } from '@/lib/cn';

/** Layers of ground, newest on top. Pick one to see what it was made of. */
export function Experience() {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const role = experience[selected]!;

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + experience.length) % experience.length;
    setSelected(next);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div className="scroll-area flex h-full flex-col @3xl/window:flex-row">
      <div
        ref={tabs}
        role="tablist"
        aria-label="Roles"
        aria-orientation="vertical"
        className="sidebar flex-none p-4 @max-3xl/window:border-r-0 @max-3xl/window:border-b @max-3xl/window:border-line @3xl/window:w-72"
        onKeyDown={onKeyDown}
      >
        {experience.map((item, index) => {
          const current = index === selected;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${id}-tab-${item.id}`}
              aria-selected={current}
              aria-controls={`${id}-panel`}
              tabIndex={current ? 0 : -1}
              className="group relative flex w-full gap-4 pb-6 text-left last:pb-1"
              onClick={() => setSelected(index)}
            >
              {index < experience.length - 1 ? (
                <span className="absolute top-7 bottom-0 left-[11px] w-0.5 bg-line" aria-hidden="true" />
              ) : null}
              <span
                className={cn(
                  'relative mt-0.5 grid size-6 flex-none place-items-center rounded-lg border-2 transition-colors',
                  current ? 'border-lake bg-lake' : 'border-ink-3 bg-surface group-hover:border-lake',
                )}
                aria-hidden="true"
              >
                {index === 0 ? <span className="running-dot" /> : null}
              </span>
              <span>
                <span className={cn('block leading-snug font-semibold', current && 'text-lake')}>
                  {item.title}
                </span>
                <span className="mt-0.5 block text-sm text-ink-2">{item.period}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${role.id}`}
        tabIndex={0}
        className="flex-1 p-6 -outline-offset-2 @3xl/window:overflow-y-auto @3xl/window:p-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <h3 className="text-2xl font-bold">{role.title}</h3>
            <p className="mt-1 text-ink-2">
              {role.context}, {role.period.toLowerCase()}
            </p>
            <p className="mt-5 max-w-[62ch] text-base">{role.summary}</p>
            <h4 className="mt-7 font-bold">What I did</h4>
            <ul className="mt-3 grid max-w-[62ch] gap-2.5">
              {role.responsibilities.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2.5 h-0.5 w-3 flex-none rounded-full bg-lake" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <h4 className="mt-7 font-bold">Tools</h4>
            <ul className="mt-3 flex flex-wrap gap-2">
              {role.tools.map((tool) => (
                <li key={tool} className="tag">
                  {tool}
                </li>
              ))}
            </ul>
            {role.related ? (
              <>
                <h4 className="mt-7 font-bold">Related projects</h4>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                  {role.related.map((slug) => (
                    <li key={slug}>
                      <AppLink app="projects" project={slug} className="link">
                        {getProject(slug)!.name}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
