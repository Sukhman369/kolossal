'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ArrowRight, Copy, CheckCheck } from 'lucide-react';

interface SubmissionResult {
  name: string;
  vipCode: string;
  queueNumber: number;
}

export default function EarlyAccessPage() {
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedResult, setSubmittedResult] = useState<SubmissionResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      setErrorMsg('Please provide a valid email format.');
      return;
    }
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (!cleanPhone) {
      setErrorMsg('Please enter your contact phone number.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsLoading(true);

    const formattedPhone = `+91 ${cleanPhone}`;

    try {
      const res = await fetch('/api/early', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          phone: formattedPhone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to submit reservation. Please try again.');
        setIsLoading(false);
        return;
      }

      setSubmittedResult({
        name: data.name,
        vipCode: data.vipCode,
        queueNumber: data.queueNumber,
      });
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] flex flex-col justify-between items-center px-4 py-4 sm:px-8 sm:py-6 md:px-10 md:py-8 transition-colors duration-500 overflow-x-hidden overflow-y-auto bg-[#FAF9F7] text-[#111111]">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] md:w-[850px] h-[550px] sm:h-[750px] md:h-[850px] rounded-full blur-[160px] pointer-events-none transition-all duration-500 bg-[#580D1A]/[0.05]" />

      {/* ── Top Header: Centered Monogram with Return Link ── */}
      <header className="relative z-10 w-full flex items-center justify-between max-w-5xl flex-shrink-0 py-1">
        {/* Left Back Link */}
        <Link
          href="/coming-soon"
          className="inline-flex items-center space-x-1.5 text-[11px] sm:text-xs font-mono tracking-wider transition-colors py-1.5 px-3 rounded-full border text-neutral-600 hover:text-black border-black/10 hover:border-black/20 bg-black/[0.02]"
        >
          <span>← BACK</span>
        </Link>

        {/* Center Brand Monogram */}
        <div className="text-xs sm:text-sm md:text-base font-black tracking-[0.35em] sm:tracking-[0.4em] uppercase text-neutral-900">
          BEYOND HUMANS
        </div>

        {/* Right Spacer to keep monogram centered */}
        <div className="w-[74px]" aria-hidden="true" />
      </header>

      {/* ── Center Content Area ── */}
      <main className="relative z-10 w-full max-w-md mx-auto flex-1 flex flex-col items-center justify-center my-auto py-3 sm:py-5">
        
        {!submittedResult ? (
          /* Small Form: Name, Email, Phone */
          <div className="w-full space-y-4 sm:space-y-5">
            <div className="text-center space-y-1.5">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-light tracking-tight text-neutral-950">
                Priority Allocation
              </h1>
              <p className="text-xs sm:text-sm font-light max-w-sm mx-auto text-neutral-600">
                Reserve your numbered piece from the 150-unit physical drop.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest mb-1.5 pl-1 text-neutral-600">
                  Your Name <span className="text-[#580D1A]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Liam Vance"
                  disabled={isLoading}
                  className="w-full border rounded-xl px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-sans tracking-wide focus:outline-none transition-all duration-200 disabled:opacity-50 bg-black/[0.03] hover:bg-black/[0.05] focus:bg-black/[0.06] border-black/15 focus:border-[#851830] focus:ring-1 focus:ring-[#851830]/30 text-neutral-900 placeholder:text-neutral-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest mb-1.5 pl-1 text-neutral-600">
                  Email Address <span className="text-[#580D1A]">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. liam@beyondhumans.in"
                  disabled={isLoading}
                  className="w-full border rounded-xl px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-sans tracking-wide focus:outline-none transition-all duration-200 disabled:opacity-50 bg-black/[0.03] hover:bg-black/[0.05] focus:bg-black/[0.06] border-black/15 focus:border-[#851830] focus:ring-1 focus:ring-[#851830]/30 text-neutral-900 placeholder:text-neutral-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest mb-1.5 pl-1 text-neutral-600">
                  Phone Number <span className="text-[#580D1A]">*</span>
                </label>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center justify-center border rounded-xl px-3 sm:px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm font-mono font-medium select-none bg-black/[0.03] border-black/15 text-neutral-700">
                    +91
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={formData.phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setFormData({ ...formData, phone: digits });
                    }}
                    placeholder="e.g. 9876543210"
                    disabled={isLoading}
                    className="flex-1 border rounded-xl px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-sans tracking-wide focus:outline-none transition-all duration-200 disabled:opacity-50 bg-black/[0.03] hover:bg-black/[0.05] focus:bg-black/[0.06] border-black/15 focus:border-[#851830] focus:ring-1 focus:ring-[#851830]/30 text-neutral-900 placeholder:text-neutral-400"
                    required
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-[11px] font-mono text-rose-600 text-center pt-1" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative w-full flex items-center justify-center space-x-2 py-3 sm:py-3.5 px-6 rounded-xl font-medium text-xs sm:text-sm uppercase tracking-[0.2em] transition-all duration-300 cursor-pointer disabled:opacity-50 active:scale-98 bg-[#580D1A] hover:bg-[#3A0811] text-white shadow-[0_4px_20px_rgba(88,13,26,0.25)] hover:shadow-[0_0_35px_rgba(88,13,26,0.4)]"
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 rounded-full animate-spin border-white/40 border-t-white" />
                  ) : (
                    <>
                      <span>Submit Pre-Order Request</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* ── Slide-Up Text Animation on Successful Submission ── */
          <div className="w-full text-center space-y-5 animate-[slideUp_0.75s_cubic-bezier(0.16,1,0.3,1)_forwards]">
            
            {/* Subtle icon badge */}
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#851830]/40 bg-[#851830]/10 text-[#580D1A] mb-1">
              <Check className="w-5 h-5" />
            </div>

            {/* Heading Line with slide-up reveal */}
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-light tracking-tight leading-tight text-neutral-950">
              Allocation Confirmed.
            </h2>

            {/* Sub-heading Line */}
            <p className="text-xs sm:text-sm font-light max-w-sm mx-auto leading-relaxed text-neutral-700">
              Welcome to the inner circle, {submittedResult.name}. Your private access code and sizing window will be dispatched directly to you prior to the public release.
            </p>

            {/* Passcode snippet with 1-click copy */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(submittedResult.vipCode);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center space-x-2.5 px-5 py-2.5 rounded-full border text-xs font-mono tracking-wider transition-all duration-300 active:scale-95 cursor-pointer bg-black/[0.05] hover:bg-black/[0.08] border-black/10 text-neutral-800"
                title="Click to copy VIP pass code"
              >
                <span className="text-neutral-500">QUEUE #{submittedResult.queueNumber}</span>
                <span className="text-neutral-600">·</span>
                <span className="font-semibold text-neutral-950">
                  {submittedResult.vipCode}
                </span>
                {copied ? (
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60" />
                )}
              </button>
            </div>

            <div className="pt-4">
              <Link
                href="/coming-soon"
                className="inline-flex items-center space-x-2 text-xs font-mono uppercase tracking-[0.2em] transition-colors text-neutral-600 hover:text-neutral-950"
              >
                <span>← Return to Monolith</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

      </main>

      {/* ── Minimal Bottom Provenance ── */}
      <footer className="relative z-10 w-full flex items-center justify-center max-w-5xl py-2 flex-shrink-0 text-[10px] sm:text-[11px] font-mono tracking-widest text-neutral-500 uppercase">
        <span>IN-HOUSE WORKSHOP · BEYOND HUMANS APPAREL</span>
      </footer>

      {/* CSS keyframe for slide-up text animation */}
      <style jsx>{`
        @keyframes slideUp {
          0% {
            opacity: 0;
            transform: translateY(36px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

    </div>
  );
}
