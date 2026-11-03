import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/cart',
          '/checkout',
          '/early',
          '/*?*preview=*',
          '/shipping-returns',
        ],
      },
      {
        // AI Search Crawlers for Generative Engine Optimization (GEO/AEO)
        // Allows ChatGPT, Perplexity, Claude, and Apple to index catalog & editorial content
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'ClaudeBot',
          'PerplexityBot',
          'Applebot-Extended',
          'Google-Extended',
        ],
        allow: [
          '/',
          '/collections',
          '/collections/*',
          '/products/*',
          '/lookbook',
          '/about',
          '/faq',
          '/size-guide',
          '/garment-care',
          '/sustainability',
          '/coming-soon',
        ],
        disallow: [
          '/api/',
          '/cart',
          '/checkout',
          '/early',
          '/*?*preview=*',
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
