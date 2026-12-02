export interface HeroBanner {
  id: string;
  title: string;
  subtitle?: string | null;
  image_url: string;
  mobile_image_url?: string | null;
  link_url?: string | null;
  sort_order: number;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000';
const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  'pk_d1d4eb809e191e41c5af08410e2e8b11214cdf8876e907fe3db4ed1cbd58c5d0';

/**
 * Fetch active hero banners from Medusa backend (30s ISR).
 * Returns [] if none are active so HeroBrandBanner falls back to the default graphic.
 */
export async function getLiveBanners(): Promise<HeroBanner[]> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (PUBLISHABLE_KEY) {
      headers['x-publishable-api-key'] = PUBLISHABLE_KEY;
    }

    const res = await fetch(`${BACKEND_URL}/store/banners`, {
      next: { revalidate: 30 },
      headers,
    });

    if (!res.ok) {
      return [];
    }

    const json = await res.json();
    if (!json.banners || !Array.isArray(json.banners)) {
      return [];
    }

    return json.banners;
  } catch {
    return [];
  }
}
