import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadView } from '@/applications/load-view';
import { appList, apps, isAppId } from '@/config/apps';
import { Shell } from '@/desktop/shell';
import { isResumeAvailable } from '@/lib/resume';
import { pageMetadata } from '@/lib/page-metadata';

export const dynamicParams = false;

export function generateStaticParams() {
  return appList.map(({ id }) => ({ app: id }));
}

export async function generateMetadata({ params }: PageProps<'/[app]'>): Promise<Metadata> {
  const { app } = await params;
  if (!isAppId(app)) return {};
  const { title, description, system } = apps[app];
  return { ...pageMetadata(title, description, `/${app}`), ...(system ? { robots: { index: false } } : {}) };
}

export default async function AppPage({ params }: PageProps<'/[app]'>) {
  const { app } = await params;
  if (!isAppId(app)) notFound();
  return <Shell initialApp={app} initialView={await loadView(app)} resumeAvailable={isResumeAvailable()} />;
}
