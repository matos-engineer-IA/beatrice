import type { MetadataRoute } from 'next';
import { brand } from '../lib/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.brandName,
    short_name: brand.shortName,
    description: brand.productDescription,
    lang: 'pt-BR',
    start_url: '/',
    display: 'browser',
    background_color: '#060709',
    theme_color: '#060709',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
