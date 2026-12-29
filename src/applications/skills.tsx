'use client';

import { Code2, Globe, Network, Server, Wrench, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { experience } from '@/content/experience';
import { getProject } from '@/content/projects';
import { skillGroups, type EvidenceRef } from '@/content/skills';
import { AppLink } from '@/desktop/app-link';

const icons: Record<string, LucideIcon> = {
  programming: Code2,
  web: Globe,
  infrastructure: Server,
  networking: Network,
  tools: Wrench,
};

function Evidence({ reference }: { reference: EvidenceRef }) {
  return reference.type === 'project' ? (
    <AppLink app="projects" project={reference.slug} className="link">
      {getProject(reference.slug)!.name}
    </AppLink>
  ) : (
    <AppLink app="experience" className="link">
      {experience.find((item) => item.id === reference.id)!.title}
    </AppLink>
  );
}

export function Skills() {
  const [selected, setSelected] = useState('programming');
  const group = skillGroups.find(({ id }) => id === selected)!;
  return (
    <div className="split">
      <div role="group" aria-label="Skill categories" className="sidebar">
        <div className="sidebar-list">
          <span className="sidebar-heading" aria-hidden="true">
            Categories
          </span>
          {skillGroups.map(({ id, name }) => {
            const Icon = icons[id]!;
            return (
              <button
                key={id}
                type="button"
                className="sidebar-item"
                aria-pressed={id === selected}
                onClick={() => setSelected(id)}
              >
                <Icon size={16} aria-hidden="true" />
                {name}
              </button>
            );
          })}
        </div>
      </div>
      <div className="pane">
        <div
          key={group.id}
          className="scroll-area h-full animate-[rise-in_320ms_var(--ease-out-soft)] px-5 pt-1 pb-8 compact:pt-5"
        >
          <h3 className="text-2xl font-bold">{group.name}</h3>
          <p className="mt-1 text-ink-2">{group.summary}</p>
          <ul className="group-box mt-5">
            {group.skills.map((skill) => (
              <li
                key={skill.name}
                className="grid gap-x-6 gap-y-1.5 px-4 py-3 @xl/window:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              >
                <div>
                  <h4 className="font-semibold">{skill.name}</h4>
                  <p className="text-ink-2">{skill.detail}</p>
                </div>
                {skill.evidence.length ? (
                  <div className="text-sm">
                    <p className="text-ink-3">Used in</p>
                    <ul className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1">
                      {skill.evidence.map((reference) => (
                        <li key={reference.type === 'project' ? reference.slug : reference.id}>
                          <Evidence reference={reference} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
