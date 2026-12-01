import type { MetadataRoute } from 'next';
import { siteOrigin } from '../lib/brand';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  return origin ? [{ url: origin.href }] : [];
}
