import type { Metadata } from 'next';
import { site } from '@/config/site';

export const shareImage = {
  url: '/opengraph-image.jpg',
  width: 1200,
  height: 630,
  alt: `${site.name}, software developer`,
};

/** Setting openGraph on a page replaces the layout's, image included, so every field is repeated. */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const fullTitle = `${title} | ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: 'en_US',
      url: path,
      title: fullTitle,
      description,
      images: [shareImage],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [shareImage] },
  };
}
