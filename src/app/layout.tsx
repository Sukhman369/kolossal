import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { CartProvider } from '../context/CartContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-YKDYX77NHD';
const gtmId = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-NVJ72WTB';
const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || '1818491392602501';
const googleVerificationId =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  '7LmgJT9ssnAMlCAmsoFthpNI72OCt3W3AZSlYS_w0mM';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    google: googleVerificationId,
  },
  title: {
    default: 'BEYOND HUMANS | Beyond Ordinary Beyond Limits',
    template: '%s | BEYOND HUMANS',
  },
  description: 'BEYOND HUMANS, an independent & home grown streetwear label creating heavyweight garments beyond conventional fashion. Explore a new perspective on modern clothing.',
  keywords: ['Beyond Humans', 'Heavyweight Streetwear', 'Architectural Hoodie', 'Luxury Streetwear India', 'Architectural Apparel', 'In-House Crafted Streetwear', 'Organic Cotton Streetwear'],
  authors: [{ name: 'BEYOND HUMANS', url: siteUrl }],
  creator: 'BEYOND HUMANS',
  publisher: 'BEYOND HUMANS',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'BEYOND HUMANS | Beyond Ordinary Beyond Limits',
    description: 'BEYOND HUMANS, an independent & home grown streetwear label creating heavyweight garments beyond conventional fashion. Explore a new perspective on modern clothing.',
    url: siteUrl,
    siteName: 'BEYOND HUMANS',
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BEYOND HUMANS | Beyond Ordinary Beyond Limits',
    description: 'BEYOND HUMANS, an independent & home grown streetwear label creating heavyweight garments beyond conventional fashion. Explore a new perspective on modern clothing.',
    site: '@beyondhumans',
    creator: '@beyondhumans',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'BEYOND HUMANS',
      legalName: 'Beyond Humans Apparel',
      url: siteUrl,
      logo: `${siteUrl}/logo.png`,
      description:
        'Architectural heavyweight luxury streetwear handcrafted in our in-house workshop to meet the quality standards of our vision.',
      foundingLocation: {
        '@type': 'Place',
        name: 'Chandigarh, India',
      },
      sameAs: [
        'https://www.instagram.com/beyondhumans.bh/',
        'https://www.facebook.com/profile.php?id=61595978014150',
        'https://youtube.com/@beyondhumansplanet?si=AEJ8fRZv9g3OptGk',
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+91 98883 23223',
          contactType: 'customer service',
          email: 'concierge@beyondhumans.com',
          availableLanguage: ['English', 'Hindi', 'Punjabi'],
          hoursAvailable: 'Mo-Su 09:00-20:00',
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'BEYOND HUMANS',
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/collections?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

import AppShell from '../components/layout/AppShell';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        {/* Google Analytics 4 & Google Tag Manager (Native <head> placement for GSC verification) */}
        {gtmId && (
          <script
            async
            src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
          />
        )}
        {gaMeasurementId && (
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
          />
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              ${gaMeasurementId ? `gtag('config', '${gaMeasurementId}', { page_path: window.location.pathname });` : ''}
            `,
          }}
        />
        {/* Meta Pixel (Facebook Pixel) */}
        {metaPixelId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${metaPixelId}');
                fbq('track', 'PageView');
              `,
            }}
          />
        )}
      </head>
      <body className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#111111] selection:bg-[#580D1A] selection:text-white">
        {/* Meta Pixel (noscript fallback) */}
        {metaPixelId && (
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        )}
        {/* Google Tag Manager (noscript fallback) */}
        {gtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <CartProvider>
          {/* Tactile Raw Cotton Grain Overlay (Architectural Textile Feel) */}
          <div className="ambient-grain pointer-events-none fixed inset-0 z-40 opacity-70" aria-hidden="true" />
          <AppShell>{children}</AppShell>
        </CartProvider>
      </body>
    </html>
  );
}
