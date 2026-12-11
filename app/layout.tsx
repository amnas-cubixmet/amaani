import type { Metadata } from 'next';
import {siteUrl} from './seo';
import Script from 'next/script';
import { Inter, Manrope } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase:new URL(siteUrl),
  title: 'AMAANI | Field Operations',
  description: 'Location-based data collection and route management',
  icons: { apple: [{ url: '/collection-apple-180.png', sizes: '180x180', type: 'image/png' }] },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={inter.variable + ' ' + manrope.variable}><body><Script src="/pwa-install-bootstrap.js" strategy="beforeInteractive"/>{children}</body></html>;
}
