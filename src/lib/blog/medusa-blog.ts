import { BlogPost } from './types';

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000';
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || 'pk_d1d4eb809e191e41c5af08410e2e8b11214cdf8876e907fe3db4ed1cbd58c5d0';

function getStoreHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (PUBLISHABLE_KEY) {
    headers['x-publishable-api-key'] = PUBLISHABLE_KEY;
  }
  return headers;
}

function mapMedusaPostToBlogPost(raw: any): BlogPost {
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    subtitle: raw.subtitle || '',
    excerpt: raw.excerpt || '',
    category: raw.category || 'General',
    publishedAt: raw.published_at ? new Date(raw.published_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    updatedAt: raw.updated_at ? new Date(raw.updated_at).toISOString().split('T')[0] : undefined,
    readingTime: raw.reading_time || '5 min read',
    featured: Boolean(raw.featured),
    coverImage: {
      url: raw.cover_image?.url || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1600&auto=format&fit=crop',
      altText: raw.cover_image?.altText || raw.title,
      caption: raw.cover_image?.caption,
    },
    author: {
      name: raw.author?.name || 'Atelier Beyond Humans',
      role: raw.author?.role || 'Textile Engineering & Design',
      avatar: raw.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop',
    },
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    relatedProductHandles: Array.isArray(raw.related_products) ? raw.related_products : [],
    content: {
      leadParagraph: raw.content?.leadParagraph || raw.excerpt || '',
      sections: Array.isArray(raw.content?.sections) ? raw.content.sections : [],
      conclusion: raw.content?.conclusion,
    },
    seo: {
      title: raw.seo?.title || raw.title,
      description: raw.seo?.description || raw.excerpt || '',
    },
  };
}

/**
 * Fetch all published blog posts directly from Medusa backend.
 * Returns empty array if database has no published articles.
 */
export async function getLivePosts(): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/store/blog`, {
      next: { revalidate: 30 }, // ISR: 30 seconds
      headers: getStoreHeaders(),
    });

    if (!res.ok) {
      console.error(`[Blog] /store/blog returned ${res.status} ${res.statusText} (URL: ${BACKEND_URL})`);
      return [];
    }

    const json = await res.json();
    if (!json.posts || !Array.isArray(json.posts)) {
      console.error('[Blog] /store/blog response missing posts array:', json);
      return [];
    }

    return json.posts.map(mapMedusaPostToBlogPost);
  } catch (err) {
    console.error(`[Blog] Failed to fetch posts from ${BACKEND_URL}/store/blog:`, err);
    return [];
  }
}

/**
 * Fetch a single blog post by slug directly from Medusa backend.
 */
export async function getLivePostBySlug(slug: string): Promise<BlogPost | undefined> {
  try {
    const res = await fetch(`${BACKEND_URL}/store/blog/${slug}`, {
      next: { revalidate: 30 },
      headers: getStoreHeaders(),
    });

    if (!res.ok) {
      console.error(`[Blog] /store/blog/${slug} returned ${res.status} ${res.statusText}`);
      return undefined;
    }

    const json = await res.json();
    if (!json.post) {
      console.error(`[Blog] /store/blog/${slug} response missing post field:`, json);
      return undefined;
    }

    return mapMedusaPostToBlogPost(json.post);
  } catch (err) {
    console.error(`[Blog] Failed to fetch post "${slug}":`, err);
    return undefined;
  }
}
