import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadView } from '@/applications/load-view';
import { getProject, projects } from '@/content/projects';
import { Shell } from '@/desktop/shell';
import { isResumeAvailable } from '@/lib/resume';
import { pageMetadata } from '@/lib/page-metadata';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project ? pageMetadata(project.name, project.tagline, `/projects/${slug}`) : {};
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const { slug } = await params;
  if (!getProject(slug)) notFound();
  return (
    <Shell
      initialApp="projects"
      initialView={await loadView('projects')}
      initialProject={slug}
      resumeAvailable={isResumeAvailable()}
    />
  );
}
