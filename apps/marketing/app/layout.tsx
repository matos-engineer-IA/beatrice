import type { Metadata } from 'next';
import { brand, siteOrigin } from '../lib/brand';
import './globals.css';

const origin = siteOrigin();
const title = `${brand.brandName} — ${brand.brandTagline}`;

export const metadata: Metadata = {
  metadataBase: origin,
  title,
  description: brand.productDescription,
  applicationName: brand.brandName,
  alternates: origin ? { canonical: '/' } : undefined,
  openGraph: {
    title,
    description: brand.productDescription,
    siteName: brand.brandName,
    locale: 'pt_BR',
    type: 'website',
    url: origin,
    images: origin ? [{ url: '/titanium-monolith.webp', alt: 'Escultura de titânio em um galpão industrial' }] : undefined,
  },
  robots: { index: Boolean(origin), follow: Boolean(origin) },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
