'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { AppId } from '@/config/apps';
import { AppSkeleton } from '@/components/skeleton';

const loading = () => <AppSkeleton />;

/** Each app is its own chunk, fetched the first time it opens. All of them render on the server too. */
const views: Record<AppId, ComponentType> = {
  about: dynamic(() => import('@/applications/about').then((m) => m.About), { loading }),
  projects: dynamic(() => import('@/applications/projects').then((m) => m.Projects), { loading }),
  experience: dynamic(() => import('@/applications/experience').then((m) => m.Experience), { loading }),
  skills: dynamic(() => import('@/applications/skills').then((m) => m.Skills), { loading }),
  github: dynamic(() => import('@/applications/github').then((m) => m.GitHub), { loading }),
  terminal: dynamic(() => import('@/applications/terminal/terminal').then((m) => m.Terminal), { loading }),
  resume: dynamic(() => import('@/applications/resume').then((m) => m.Resume), { loading }),
  contact: dynamic(() => import('@/applications/contact').then((m) => m.Contact), { loading }),
  settings: dynamic(() => import('@/applications/settings').then((m) => m.Settings), { loading }),
};

export function AppView({ id }: { id: AppId }) {
  const View = views[id];
  return <View />;
}
