import React from 'react';
import Link from 'next/link';
import { BlogPost } from '../../lib/blog/types';
import { ArrowUpRight, Clock, Sparkles } from 'lucide-react';

interface BlogHeroFeaturedProps {
  post: BlogPost;
}

export default function BlogHeroFeatured({ post }: BlogHeroFeaturedProps) {
  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="relative bg-snoov-canvas border border-snoov-border rounded-sm overflow-hidden mb-12 sm:mb-16 hover:border-snoov-charcoal transition-all duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Column: Story Editorial Content */}
        <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-between order-2 lg:order-1">
          <div>
            {/* Category & Badge */}
            <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-snoov-muted mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#580D1A] text-[#FAF9F7] font-semibold rounded-xs">
                <Sparkles className="w-3 h-3" />
                Featured Story
              </span>
              <span className="px-2.5 py-1 bg-snoov-sand text-snoov-charcoal rounded-xs border border-snoov-border font-medium">
                {post.category}
              </span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {post.readingTime}
              </span>
            </div>

            {/* Title & Subtitle */}
            <Link href={`/blog/${post.slug}`} className="group block mb-4">
              <h2 className="text-2xl sm:text-4xl lg:text-4xl xl:text-5xl font-serif font-light text-snoov-charcoal leading-[1.15] tracking-tight group-hover:text-[#580D1A] transition-colors">
                {post.title}
              </h2>
            </Link>

            <p className="text-xs sm:text-sm text-snoov-charcoal/80 font-sans leading-relaxed mb-6 font-medium">
              {post.subtitle}
            </p>

            <p className="text-xs sm:text-sm text-snoov-muted font-sans leading-relaxed line-clamp-3 mb-8">
              {post.excerpt}
            </p>
          </div>

          {/* Author Footnote & Read CTA */}
          <div className="pt-6 border-t border-snoov-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-9 h-9 rounded-full object-cover border border-snoov-border"
              />
              <div>
                <span className="text-xs font-semibold text-snoov-charcoal block leading-tight">
                  {post.author.name}
                </span>
                <span className="text-[10px] font-mono text-snoov-muted block">
                  {formattedDate} &bull; {post.author.role}
                </span>
              </div>
            </div>

            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-snoov-charcoal text-[#FAF9F7] hover:bg-[#580D1A] transition-all text-xs font-mono uppercase tracking-widest rounded-xs group"
            >
              <span>Read Full Essay</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right Column: Hero Cover Photo */}
        <div className="lg:col-span-6 relative aspect-16/10 lg:aspect-auto min-h-[300px] sm:min-h-[420px] overflow-hidden bg-neutral-900 order-1 lg:order-2">
          <Link href={`/blog/${post.slug}`} className="block w-full h-full">
            <img
              src={post.coverImage.url}
              alt={post.coverImage.altText}
              className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-40" />
            {post.coverImage.caption && (
              <div className="absolute bottom-4 right-4 max-w-sm bg-black/60 backdrop-blur-xs px-3 py-1.5 rounded-xs border border-white/10 hidden sm:block">
                <p className="text-[10px] font-mono text-neutral-300 italic">
                  {post.coverImage.caption}
                </p>
              </div>
            )}
          </Link>
        </div>
      </div>
    </section>
  );
}

