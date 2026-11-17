'use client';

import React, { useState } from 'react';
import { Share2, Check, Link as LinkIcon } from 'lucide-react';

interface BlogShareBarProps {
  title: string;
  url?: string;
}

export default function BlogShareBar({ title, url }: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const shareUrl = url || window.location.href;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  const shareOnTwitter = () => {
    const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
    const text = encodeURIComponent(`${title} — via @beyondhumans`);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const shareOnWhatsApp = () => {
    const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
    const text = encodeURIComponent(`${title} — ${shareUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex items-center gap-2 text-xs font-mono">
      <span className="text-snoov-muted uppercase tracking-widest text-[10px] hidden sm:inline-block mr-1">
        Share:
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-snoov-sand hover:bg-snoov-ecru border border-snoov-border text-snoov-charcoal rounded-xs text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
        title="Copy article link"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3 text-emerald-600" />
            <span className="text-emerald-700 font-semibold">Copied</span>
          </>
        ) : (
          <>
            <LinkIcon className="w-3 h-3 text-snoov-muted" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={shareOnTwitter}
        className="px-3 py-1.5 bg-snoov-sand hover:bg-snoov-ecru border border-snoov-border text-snoov-charcoal rounded-xs text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
        title="Share on X"
      >
        X (Twitter)
      </button>

      <button
        type="button"
        onClick={shareOnWhatsApp}
        className="px-3 py-1.5 bg-snoov-sand hover:bg-snoov-ecru border border-snoov-border text-snoov-charcoal rounded-xs text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
        title="Share on WhatsApp"
      >
        WhatsApp
      </button>
    </div>
  );
}

