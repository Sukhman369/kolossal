import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BEYOND HUMANS',
    short_name: 'BEYOND HUMANS',
    description: 'Architectural Heavyweight Streetwear',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F0EB',
    theme_color: '#1A1A1A',
    icons: [
      {
        src: '/favicon-48x48.png',
        sizes: '48x48',
        type: 'image/png',
      },
      {
        src: '/favicon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
      },
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}

