'use client';

import React, { useState } from 'react';
import { BlogPost } from '../../lib/blog/types';
import BlogCard from './BlogCard';
import { Search, SlidersHorizontal } from 'lucide-react';

interface BlogCategoryFilterProps {
  initialPosts: BlogPost[];
  categories: string[];
}

export default function BlogCategoryFilter({
  initialPosts,
  categories,
}: BlogCategoryFilterProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredPosts = initialPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      post.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesSearch =
      searchQuery.trim() === '' ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full">
      {/* Category Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-8 mb-8 border-b border-snoov-border">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => {
            const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-mono tracking-wider uppercase rounded-xs transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-snoov-charcoal text-[#FAF9F7] font-semibold shadow-xs'
                    : 'bg-snoov-sand text-snoov-charcoal hover:bg-snoov-ecru border border-snoov-border'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Live Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-snoov-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Search journal essays..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs font-sans bg-snoov-sand border border-snoov-border rounded-xs focus:outline-hidden focus:border-snoov-charcoal text-snoov-charcoal placeholder:text-snoov-muted/70 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono uppercase text-snoov-muted hover:text-snoov-charcoal cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Grid of Articles */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPosts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-snoov-border rounded-sm bg-snoov-sand/40">
          <p className="text-sm font-serif text-snoov-charcoal mb-2">
            No journal entries found
          </p>
          <p className="text-xs text-snoov-muted font-sans max-w-sm mx-auto mb-6">
            There are no articles matching your filter &quot;{searchQuery || selectedCategory}&quot;. Try broadening your keywords.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-snoov-charcoal text-[#FAF9F7] text-xs font-mono uppercase tracking-widest rounded-xs hover:bg-[#580D1A] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

