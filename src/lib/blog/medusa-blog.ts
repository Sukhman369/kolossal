import { BlogPost } from './types';
import { BLOG_POSTS, getAllPosts as getStaticAllPosts, getPostBySlug as getStaticPostBySlug } from './data';

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000';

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
 * Fetch all published blog posts from Medusa backend with automatic fallback to static data.
 */
export async function getLivePosts(): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/store/blog`, {
      next: { revalidate: 60 }, // ISR: 60 seconds
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      return getStaticAllPosts();
    }

    const json = await res.json();
    if (!json.posts || !Array.isArray(json.posts) || json.posts.length === 0) {
      return getStaticAllPosts();
    }

    return json.posts.map(mapMedusaPostToBlogPost);
  } catch {
    // If backend is offline during build or runtime, gracefully fall back
    return getStaticAllPosts();
  }
}

/**
 * Fetch a single blog post by slug from Medusa backend with fallback.
 */
export async function getLivePostBySlug(slug: string): Promise<BlogPost | undefined> {
  try {
    const res = await fetch(`${BACKEND_URL}/store/blog/${slug}`, {
      next: { revalidate: 60 },
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      return getStaticPostBySlug(slug);
    }

    const json = await res.json();
    if (!json.post) {
      return getStaticPostBySlug(slug);
    }

    return mapMedusaPostToBlogPost(json.post);
  } catch {
    return getStaticPostBySlug(slug);
  }
}

