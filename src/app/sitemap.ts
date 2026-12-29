import type { MetadataRoute } from 'next';
import { portfolioApps } from '@/config/apps';
import { site } from '@/config/site';
import { projects } from '@/content/projects';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, priority: 1 },
    ...portfolioApps.map(({ id }) => ({ url: `${site.url}/${id}`, priority: 0.8 })),
    ...projects.map(({ slug }) => ({ url: `${site.url}/projects/${slug}`, priority: 0.6 })),
  ];
}
