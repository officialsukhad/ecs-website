'use client';

import { Blocks, Briefcase, Code2, Server, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { experience } from '@/content/experience';
import { getProject } from '@/content/projects';
import { AppLink } from '@/desktop/app-link';

const icons: Record<string, LucideIcon> = { software: Code2, minecraft: Blocks, hosting: Server };

/** Newest first. Pick a role to read about it. */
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
    <div className="split">
      <div
        ref={tabs}
        role="tablist"
        aria-label="Roles"
        aria-orientation="vertical"
        className="sidebar"
        onKeyDown={onKeyDown}
      >
        <div className="sidebar-list compact:!flex-col">
          <span className="sidebar-heading" aria-hidden="true">
            Roles
          </span>
          {experience.map((item, index) => {
            const current = index === selected;
            const Icon = icons[item.id] ?? Briefcase;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${id}-tab-${item.id}`}
                aria-selected={current}
                aria-controls={`${id}-panel`}
                tabIndex={current ? 0 : -1}
                className="sidebar-item !items-start !py-1.5 !whitespace-normal"
                onClick={() => setSelected(index)}
              >
                <Icon size={16} className="mt-0.5" aria-hidden="true" />
                <span>
                  <span className="block leading-snug font-medium">{item.title}</span>
                  <span className="block text-xs text-ink-2">{item.period}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${role.id}`}
        tabIndex={0}
        className="pane -outline-offset-2"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={role.id}
            className="scroll-area h-full px-5 pt-1 pb-8 compact:pt-5"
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
                  <span className="mt-[7px] size-1.5 flex-none rounded-full bg-accent" aria-hidden="true" />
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
