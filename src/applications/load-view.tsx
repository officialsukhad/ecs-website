import 'server-only';
import type { ComponentType, ReactNode } from 'react';
import type { AppId } from '@/config/apps';

const loaders: Record<AppId, () => Promise<ComponentType>> = {
  about: () => import('./about').then((m) => m.About),
  projects: () => import('./projects').then((m) => m.Projects),
  experience: () => import('./experience').then((m) => m.Experience),
  skills: () => import('./skills').then((m) => m.Skills),
  github: () => import('./github').then((m) => m.GitHub),
  terminal: () => import('./terminal/terminal').then((m) => m.Terminal),
  resume: () => import('./resume').then((m) => m.Resume),
  contact: () => import('./contact').then((m) => m.Contact),
  settings: () => import('./settings').then((m) => m.Settings),
};

/**
 * The app a page opens with, resolved on the server. Its markup is then part of the HTML itself
 * instead of arriving behind a loading state, which helps first paint, crawlers and no-JS visitors.
 */
export async function loadView(app: AppId): Promise<ReactNode> {
  const View = await loaders[app]();
  return <View />;
}
