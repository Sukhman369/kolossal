import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BlogPost } from '../../lib/blog/types';
import { ArrowUpRight, Clock, Calendar } from 'lucide-react';

interface BlogCardProps {
  post: BlogPost;
  variant?: 'standard' | 'compact' | 'horizontal';
}

export default function BlogCard({ post, variant = 'standard' }: BlogCardProps) {
  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (variant === 'horizontal') {
    return (
      <article className="group bg-snoov-canvas border border-snoov-border rounded-sm overflow-hidden hover:border-snoov-charcoal transition-all duration-300 flex flex-col md:flex-row">
        <Link
          href={`/blog/${post.slug}`}
          className="relative block md:w-2/5 aspect-16/10 md:aspect-auto overflow-hidden bg-neutral-900"
        >
          <img
            src={post.coverImage.url}
            alt={post.coverImage.altText}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 md:opacity-30" />
        </Link>

        <div className="p-6 sm:p-8 md:w-3/5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-snoov-muted mb-3">
              <span className="px-2 py-0.5 bg-snoov-sand text-snoov-charcoal rounded-xs font-semibold border border-snoov-border">
                {post.category}
              </span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {post.readingTime}
              </span>
            </div>

            <Link href={`/blog/${post.slug}`} className="block group-hover:text-[#580D1A] transition-colors">
              <h3 className="text-xl sm:text-2xl font-serif font-light text-snoov-charcoal leading-snug mb-3">
                {post.title}
              </h3>
            </Link>

            <p className="text-xs sm:text-sm text-snoov-muted leading-relaxed line-clamp-2 sm:line-clamp-3 font-sans">
              {post.excerpt}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-snoov-border/60 flex items-center justify-between">
            <span className="text-[11px] font-mono text-snoov-muted tracking-wider">
              {formattedDate}
            </span>
            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-widest text-snoov-charcoal hover:text-[#580D1A] transition-colors group-hover:translate-x-0.5 duration-200"
            >
              <span>Read Essay</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-snoov-canvas border border-snoov-border rounded-sm overflow-hidden hover:border-snoov-charcoal transition-all duration-300 flex flex-col h-full">
      {/* Cover Image Container */}
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-16/10 overflow-hidden bg-neutral-900"
      >
        <img
          src={post.coverImage.url}
          alt={post.coverImage.altText}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest bg-snoov-canvas/90 backdrop-blur-xs text-snoov-charcoal rounded-xs font-semibold border border-snoov-border shadow-xs">
            {post.category}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
        <div>
          {/* Metadata Meta Bar */}
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-snoov-muted mb-2.5">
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
          <Link href={`/blog/${post.slug}`} className="block group-hover:text-[#580D1A] transition-colors">
            <h3 className="text-lg sm:text-xl font-serif font-light text-snoov-charcoal leading-snug mb-2.5">
              {post.title}
            </h3>
          </Link>

          {/* Excerpt */}
          <p className="text-xs text-snoov-muted leading-relaxed line-clamp-3 font-sans">
            {post.excerpt}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="pt-5 mt-5 border-t border-snoov-border/60 flex items-center justify-between">
          <span className="text-[11px] text-snoov-muted font-sans font-medium truncate max-w-[160px]">
            By {post.author.name}
          </span>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-snoov-charcoal hover:text-[#580D1A] font-semibold transition-colors"
          >
            <span>Read</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
}

