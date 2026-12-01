import type { MetadataRoute } from 'next';
import { siteOrigin } from '../lib/brand';

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return origin ? {
    rules: { userAgent: '*', allow: '/', disallow: '/estudos/' },
    sitemap: new URL('/sitemap.xml', origin).href,
  } : { rules: { userAgent: '*', disallow: '/' } };
}
