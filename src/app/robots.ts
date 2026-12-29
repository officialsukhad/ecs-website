import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { site } from '@/config/site';

export const dynamic = 'force-dynamic';

/** Staging must not compete with the real site in search results. */
export default function robots(): MetadataRoute.Robots {
  if (env.appEnv === 'staging') return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
