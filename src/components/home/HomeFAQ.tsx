'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Plus, ArrowUpRight } from 'lucide-react';

interface FAQ {
  id: string;
  num: string;
  question: string;
  answer: string;
}

const HOME_FAQS: FAQ[] = [
  {
    id: 'capsule-drops',
    num: '01',
    question: 'How do limited capsule drops work?',
    answer:
      'To eliminate overproduction and deadstock waste, BEYOND HUMANS operates exclusively on disciplined small-batch capsule drops. Each garment is numbered and milled in limited runs at our in-house workshop. Once an archive edition sells out, it is rarely restocked.',
  },
  {
    id: 'shipping-dispatch',
    num: '02',
    question: 'What are the shipping timelines and express coverage?',
    answer:
      'We offer 100% complimentary express shipping across India on every garment with zero minimum order value. Orders are dispatched from our in-house fulfillment hub within 24 hours via express courier networks. Delivery to metro cities arrives within 2 to 3 business days; regional pin codes arrive in 3 to 5 business days with live radar tracking.',
  },
  {
    id: 'garment-fit',
    num: '03',
    question: 'How do BEYOND HUMANS garments fit?',
    answer:
      'We engineer distinct silhouettes across our collections—offering regular, boxy, relaxed, and oversized cuts designed for different styling interests and body types. Each product page specifies its exact silhouette profile and detailed measurements, so you can choose the drape that matches your personal aesthetic. You can also consult our Size Guide or styling team for guidance.',
  },
  {
    id: 'material-integrity',
    num: '04',
    question: 'What makes your heavyweight organic fabric different?',
    answer:
      'Standard commercial hoodies use thin, flimsy fleece that shrinks and loses its silhouette after a few washes. Our custom-twisted organic cotton is knit at maximum density on heavy-gauge circular looms. It provides substantial tactile weight, structured architectural drape that never sags, and natural thermal insulation with zero synthetic polyester blends.',
  },
  {
    id: 'exchange-guarantee',
    num: '05',
    question: 'What is your exchange and damaged goods policy?',
    answer:
      'Because every piece is crafted in small limited editions to ensure you receive an untouched garment, all sales are final. However, if your piece arrives damaged or defective in transit, notify our support team within 48 hours with photos and we will coordinate an immediate complimentary courier pickup and dispatch a pristine replacement.',
  },
  {
    id: 'garment-care',
    num: '06',
    question: 'How should I care for my heavyweight garments?',
    answer:
      'Wash inside-out in cold water (maximum 30°C) with mild detergent. Do not bleach or tumble dry. Reshape while damp and lay flat on a drying rack away from direct harsh sunlight to preserve the organic cotton loop density and deep dye tone.',
  },
];

export default function HomeFAQ() {
  const [openId, setOpenId] = useState<string | null>('capsule-drops');
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const toggleFAQ = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <section
      ref={sectionRef}
      id="homepage-faq"
      className="py-16 sm:py-24 md:py-28 bg-[#FAF9F7] text-neutral-900 border-b border-neutral-200/80 overflow-hidden"
    >
      {/* Schema Injection for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-end transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="lg:col-span-8 space-y-3">
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.25em] sm:tracking-[0.3em] text-[#580D1A] uppercase font-semibold block">
              QUESTIONS & PROTOCOLS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight uppercase leading-[0.98] text-neutral-950">
              FREQUENTLY ASKED
            </h2>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <Link
              href="/faq"
              className="inline-flex items-center space-x-2 text-xs font-mono uppercase tracking-[0.18em] text-[#580D1A] hover:text-[#3a0811] transition-colors group font-semibold"
            >
              <span>View Full FAQ Directory</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Architectural Accordion List */}
        <div className="divide-y divide-neutral-200/90 border-t border-b border-neutral-200/90">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                style={{
                  transitionDelay: inView ? `${Math.min(idx * 60, 360)}ms` : '0ms',
                }}
                className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full py-5 sm:py-6 flex items-start justify-between text-left group cursor-pointer transition-colors duration-200 hover:text-[#580D1A]"
                >
                  <div className="flex items-start space-x-4 sm:space-x-8 pr-4">
                    <span className="font-mono text-xs sm:text-sm font-bold text-[#580D1A]/70 group-hover:text-[#580D1A] tracking-wider pt-0.5 select-none">
                      {faq.num}
                    </span>
                    <h3 className="text-sm sm:text-base md:text-lg font-bold uppercase tracking-tight text-neutral-950 group-hover:text-[#580D1A] transition-colors">
                      {faq.question}
                    </h3>
                  </div>

                  <div className="flex-shrink-0 pt-0.5 pl-2">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-neutral-300 group-hover:border-[#580D1A] transition-all duration-300 ${
                        isOpen
                          ? 'bg-[#580D1A] text-white rotate-45 border-[#580D1A]'
                          : 'bg-white text-neutral-600'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300" />
                    </span>
                  </div>
                </button>

                {/* Collapsible Answer Pane */}
                <div
                  className={`grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
                    isOpen ? 'grid-rows-[1fr] opacity-100 pb-6 sm:pb-7' : 'grid-rows-[0fr] opacity-0 pb-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pl-8 sm:pl-16 pr-4 sm:pr-12 text-xs sm:text-sm text-neutral-600 leading-relaxed font-light max-w-4xl">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Direct Support Prompt */}
        <div
          className={`p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-950">
              Need personal styling or sizing guidance?
            </h4>
            <p className="text-xs text-neutral-500 font-light">
              Our in-house styling team is available Monday through Sunday for real-time sizing consultations.
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-[#580D1A] hover:bg-[#3a0811] text-white text-[11px] font-mono uppercase tracking-[0.18em] rounded-xl transition-all self-start sm:self-auto flex-shrink-0 shadow-xs"
          >
            <span>Contact Support</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

