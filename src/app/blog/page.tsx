import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPosts, getFeaturedPost, getCategories, getLivePosts } from '../../lib/blog';
import BlogHeroFeatured from '../../components/blog/BlogHeroFeatured';
import BlogCategoryFilter from '../../components/blog/BlogCategoryFilter';
import { Sparkles, ArrowRight } from 'lucide-react';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

export const metadata: Metadata = {
  title: 'Blogs | BEYOND HUMANS',
  description:
    'Explore the BEYOND HUMANS blog. Essays on 500 GSM textile engineering, brutalist silhouettes, sustainable botanic dyeing, and conscious luxury streetwear.',
  alternates: {
    canonical: `${siteUrl}/blog`,
  },
  openGraph: {
    title: 'Blogs | BEYOND HUMANS',
    description:
      'Essays on 500 GSM textile engineering, brutalist silhouettes, sustainable botanic dyeing, and conscious luxury streetwear.',
    url: `${siteUrl}/blog`,
    siteName: 'BEYOND HUMANS',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blogs | BEYOND HUMANS',
    description:
      'Essays on 500 GSM textile engineering, brutalist silhouettes, and conscious luxury streetwear.',
  },
};

export default async function BlogIndexPage() {
  const allPosts = await getLivePosts();
  const featuredPost = allPosts.find((p) => p.featured) || allPosts[0];
  const regularPosts = featuredPost ? allPosts.filter((p) => p.id !== featuredPost.id) : [];
  const categories = ['All', ...Array.from(new Set(allPosts.map((p) => p.category)))];

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blogs',
        item: `${siteUrl}/blog`,
      },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'BEYOND HUMANS Blog',
    description:
      'Essays, textile engineering studies, and design manifestos from the BEYOND HUMANS atelier.',
    url: `${siteUrl}/blog`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: allPosts.map((post, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/blog/${post.slug}`,
        name: post.title,
      })),
    },
  };

  return (
    <div className="bg-snoov-canvas text-snoov-charcoal min-h-screen">
      {/* JSON-LD Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* ── Editorial Header / Masthead ── */}
      <header className="border-b border-snoov-border pt-36 sm:pt-40 pb-12 sm:pb-16 bg-snoov-canvas">
        <div className="content-container">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-snoov-muted mb-6">
            <Link href="/" className="hover:text-[#580D1A] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-snoov-charcoal font-semibold">Blogs</span>
          </nav>

          <div className="max-w-4xl">
            <span className="inline-block px-2.5 py-1 text-[10px] font-mono tracking-widest uppercase bg-snoov-sand text-snoov-charcoal rounded-xs border border-snoov-border mb-4">
              Editorial Archive &bull; Atelier Dispatches
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-light tracking-tight text-snoov-charcoal leading-[1.1] mb-6">
              The Beyond Humans Blog
            </h1>
            <p className="text-sm sm:text-base text-snoov-muted leading-relaxed max-w-2xl font-sans">
              Essays on structural patternmaking, 500 GSM textile development, conscious luxury, and the culture of slow architectural streetwear. Written from our in-house atelier in Chandigarh.
            </p>
          </div>
        </div>
      </header>

      {/* ── Main Content Area ── */}
      <main className="content-container py-12 sm:py-16">
        {allPosts.length > 0 ? (
          <>
            {/* Featured Story */}
            {featuredPost && <BlogHeroFeatured post={featuredPost} />}

            {/* Interactive Filterable Grid */}
            <BlogCategoryFilter initialPosts={regularPosts} categories={categories} />
          </>
        ) : (
          <div className="py-20 sm:py-28 text-center border border-dashed border-snoov-border rounded-sm bg-snoov-sand/30 p-8 sm:p-12 max-w-xl mx-auto my-6">
            <span className="w-2 h-2 rounded-full bg-[#580D1A] inline-block mb-4 animate-pulse" />
            <h2 className="text-xl sm:text-2xl font-serif font-light text-snoov-charcoal mb-3">
              Atelier Dispatches In Progress
            </h2>
            <p className="text-xs sm:text-sm text-snoov-muted font-sans leading-relaxed max-w-md mx-auto">
              Our inaugural editorial essays and material studies are currently being authored. Check back soon for upcoming releases.
            </p>
          </div>
        )}

        {/* ── Brand Manifesto Banner / Editorial Callout ── */}
        <section className="mt-20 p-8 sm:p-14 bg-snoov-sand border border-snoov-border rounded-sm relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h3 className="text-2xl sm:text-3xl font-serif font-light text-snoov-charcoal mb-4 leading-snug">
              Strictly 150 Individually Numbered Garments.
            </h3>
            <p className="text-xs sm:text-sm text-snoov-muted font-sans leading-relaxed mb-6">
              Our inaugural capsule is engineered from custom-milled organic cotton in Industrial Area, Chandigarh. Once our strict allocation reaches capacity, the vault closes.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/coming-soon"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#580D1A] text-[#FAF9F7] text-xs font-mono uppercase tracking-widest rounded-xs hover:bg-[#3a0811] transition-colors"
              >
                <span>Reserve Allocation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/about"
                className="text-xs font-mono uppercase tracking-widest text-snoov-charcoal hover:text-[#580D1A] transition-colors"
              >
                Our Manifesto &rarr;
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

