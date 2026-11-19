import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllPosts, getPostBySlug, getRelatedPosts, getLivePosts, getLivePostBySlug } from '../../../lib/blog';
import BlogCard from '../../../components/blog/BlogCard';
import BlogProductHighlight from '../../../components/blog/BlogProductHighlight';
import BlogShareBar from '../../../components/blog/BlogShareBar';
import { ArrowLeft, Clock, Calendar, CheckCircle2 } from 'lucide-react';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getLivePosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getLivePostBySlug(slug);

  if (!post) {
    return {
      title: 'Essay Not Found | BEYOND HUMANS',
    };
  }

  const postUrl = `${siteUrl}/blog/${post.slug}`;
  const imageUrl = post.coverImage.url;

  return {
    title: `${post.seo.title || post.title} | BEYOND HUMANS`,
    description: post.seo.description || post.excerpt,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: postUrl,
      siteName: 'BEYOND HUMANS',
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      tags: post.tags,
      images: imageUrl
        ? [
            {
              url: imageUrl,
              alt: post.coverImage.altText,
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getLivePostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(slug, 2);

  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage.url,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      jobTitle: post.author.role,
    },
    publisher: {
      '@type': 'Organization',
      name: 'BEYOND HUMANS',
      logo: `${siteUrl}/icon.png`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/blog/${post.slug}`,
    },
  };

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
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${siteUrl}/blog/${post.slug}`,
      },
    ],
  };

  return (
    <article className="bg-snoov-canvas text-snoov-charcoal min-h-screen">
      {/* Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* ── Article Header / Masthead ── */}
      <header className="border-b border-snoov-border pt-36 sm:pt-40 pb-12 sm:pb-16 bg-snoov-canvas">
        <div className="editorial-container">
          {/* Back to Blogs Link */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-snoov-muted hover:text-[#580D1A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Blogs</span>
            </Link>

            <span className="text-[10px] font-mono uppercase tracking-widest text-snoov-muted">
              Dispatch #{post.id.replace('post_', '')}
            </span>
          </div>

          {/* Category Badge & Read Time */}
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-snoov-muted mb-5">
            <span className="px-2.5 py-1 bg-snoov-sand text-snoov-charcoal rounded-xs font-semibold border border-snoov-border">
              {post.category}
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formattedDate}
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {post.readingTime}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-light tracking-tight text-snoov-charcoal leading-[1.12] mb-6">
            {post.title}
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-snoov-muted font-serif font-light leading-relaxed max-w-3xl mb-8">
            {post.subtitle}
          </p>

          {/* Author Credits & Share Bar */}
          <div className="pt-6 border-t border-snoov-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-10 h-10 rounded-full object-cover border border-snoov-border"
              />
              <div>
                <span className="text-xs font-semibold text-snoov-charcoal block leading-tight">
                  {post.author.name}
                </span>
                <span className="text-[11px] font-mono text-snoov-muted block">
                  {post.author.role}
                </span>
              </div>
            </div>

            <BlogShareBar title={post.title} />
          </div>
        </div>
      </header>

      {/* ── Full Width / Large Cover Image ── */}
      <div className="editorial-container my-10 sm:my-14">
        <div className="relative aspect-16/9 sm:aspect-21/9 rounded-sm overflow-hidden bg-neutral-900 border border-snoov-border">
          <img
            src={post.coverImage.url}
            alt={post.coverImage.altText}
            className="w-full h-full object-cover"
          />
        </div>
        {post.coverImage.caption && (
          <p className="text-[11px] font-mono text-snoov-muted text-center mt-3 tracking-wide">
            {post.coverImage.caption}
          </p>
        )}
      </div>

      {/* ── Main Essay Body ── */}
      <main className="editorial-container max-w-3xl pb-16 sm:pb-24">
        {/* Lead Paragraph with Drop Cap Styling */}
        <p className="text-base sm:text-lg text-snoov-charcoal leading-relaxed font-sans font-normal mb-8 sm:mb-12 first-letter:float-left first-letter:text-5xl sm:first-letter:text-6xl first-letter:font-serif first-letter:mr-3 first-letter:leading-none first-letter:text-[#580D1A]">
          {post.content.leadParagraph}
        </p>

        {/* Structured Sections */}
        <div className="space-y-10 sm:space-y-14">
          {post.content.sections.map((section, idx) => (
            <section key={idx} className="space-y-5">
              {section.heading && (
                <h2 className="text-xl sm:text-2xl font-serif font-light text-snoov-charcoal tracking-tight pt-4 border-t border-snoov-border/60">
                  {section.heading}
                </h2>
              )}

              {section.subheading && (
                <h3 className="text-sm font-mono uppercase tracking-widest text-[#580D1A] font-medium">
                  {section.subheading}
                </h3>
              )}

              {section.body.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm sm:text-base text-snoov-charcoal/90 font-sans leading-relaxed"
                >
                  {p}
                </p>
              ))}

              {/* Optional Pull Quote */}
              {section.quote && (
                <blockquote className="my-8 py-6 px-6 sm:px-8 border-l-2 border-[#580D1A] bg-snoov-sand rounded-r-xs">
                  <p className="text-base sm:text-lg font-serif italic text-snoov-charcoal leading-relaxed mb-3">
                    &ldquo;{section.quote.text}&rdquo;
                  </p>
                  {section.quote.author && (
                    <cite className="text-[10px] font-mono uppercase tracking-widest text-snoov-muted not-italic block">
                      &mdash; {section.quote.author}
                    </cite>
                  )}
                </blockquote>
              )}

              {/* Optional Technical Specification Matrix */}
              {section.specBox && (
                <div className="my-8 p-6 bg-snoov-sand border border-snoov-border rounded-xs">
                  <div className="flex items-center gap-2 pb-3 mb-4 border-b border-snoov-border">
                    <CheckCircle2 className="w-4 h-4 text-[#580D1A]" />
                    <h4 className="text-xs font-mono uppercase tracking-wider font-semibold text-snoov-charcoal">
                      {section.specBox.title}
                    </h4>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {section.specBox.specs.map((spec, sIdx) => (
                      <div key={sIdx} className="flex flex-col border-b border-snoov-border/50 pb-2">
                        <dt className="text-[10px] font-mono uppercase tracking-wider text-snoov-muted">
                          {spec.label}
                        </dt>
                        <dd className="text-xs font-mono font-medium text-snoov-charcoal mt-0.5">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Conclusion */}
        {post.content.conclusion && (
          <div className="mt-12 p-6 sm:p-8 bg-snoov-sand/80 border border-snoov-border rounded-xs">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#580D1A] font-semibold block mb-2">
              Atelier Note &bull; Synthesis
            </span>
            <p className="text-sm sm:text-base font-serif italic text-snoov-charcoal leading-relaxed">
              {post.content.conclusion}
            </p>
          </div>
        )}

        {/* Tags */}
        <div className="pt-8 mt-12 border-t border-snoov-border flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-snoov-muted mr-1">
            Tags:
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 text-[10px] font-mono bg-snoov-sand text-snoov-charcoal rounded-xs border border-snoov-border"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Garments in this story ("Shop the Look") */}
        <BlogProductHighlight productHandles={post.relatedProductHandles} />

        {/* ── Author Bio Box ── */}
        <div className="p-6 sm:p-8 bg-snoov-sand border border-snoov-border rounded-xs mt-12 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            className="w-16 h-16 rounded-full object-cover border border-snoov-border shrink-0"
          />
          <div className="text-center sm:text-left">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#580D1A] font-semibold block mb-1">
              Written By
            </span>
            <h4 className="text-base font-serif font-medium text-snoov-charcoal mb-1">
              {post.author.name}
            </h4>
            <p className="text-xs font-mono text-snoov-muted mb-3">
              {post.author.role} &bull; BEYOND HUMANS Atelier
            </p>
            <p className="text-xs text-snoov-muted font-sans leading-relaxed">
              Crafting architectural heavyweight garments in Chandigarh, India. Grounded in material truth, brutalist proportions, and the refusal of disposable fashion cycles.
            </p>
          </div>
        </div>

        {/* Back to top / back to blogs */}
        <div className="mt-12 flex items-center justify-between pt-6 border-t border-snoov-border text-xs font-mono">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-snoov-charcoal hover:text-[#580D1A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Blogs</span>
          </Link>
          <BlogShareBar title={post.title} />
        </div>
      </main>

      {/* ── Related Essays Grid ── */}
      {relatedPosts.length > 0 && (
        <aside className="border-t border-snoov-border bg-snoov-sand/50 py-16">
          <div className="content-container">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A]" />
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] font-semibold text-snoov-charcoal">
                  Continue Reading
                </h3>
              </div>
              <Link
                href="/blog"
                className="text-[11px] font-mono uppercase tracking-widest text-[#580D1A] hover:underline"
              >
                View All Essays &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {relatedPosts.map((rPost) => (
                <BlogCard key={rPost.id} post={rPost} variant="horizontal" />
              ))}
            </div>
          </div>
        </aside>
      )}
    </article>
  );
}

