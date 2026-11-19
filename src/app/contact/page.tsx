import { Metadata } from "next"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ContactView from "@modules/contact/components/contact-view"

export const metadata: Metadata = {
  title: {
    absolute: "Contact Us @ BEYOND HUMANS",
  },
  description:
    "Get in touch with BEYOND HUMANS for order inquiries, product information, customer support and brand-related questions. Connect with our team directly.",
  alternates: {
    canonical: "https://beyondhumansshop.com/contact",
  },
  openGraph: {
    title: "Contact Us @ BEYOND HUMANS",
    description:
      "Get in touch with BEYOND HUMANS for order inquiries, product information, customer support and brand-related questions. Connect with our team directly.",
    url: "https://beyondhumansshop.com/contact",
    type: "website",
  },
}

export default async function ContactPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://beyondhumans.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Customer Support",
        item: "https://beyondhumans.com/contact",
      },
    ],
  }

  const contactPointSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BEYOND HUMANS",
    url: "https://beyondhumans.com",
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-98765-43210",
        contactType: "customer support",
        email: "concierge@beyondhumans.com",
        areaServed: ["IN", "FR", "US", "GB", "AE"],
        availableLanguage: ["English", "French", "Hindi", "Punjabi"],
      },
    ],
  }

  return (
    <div className="bg-snoov-canvas text-snoov-charcoal min-h-screen">
      {/* Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPointSchema) }}
      />

      {/* ── Page Header / Editorial Masthead ── */}
      <section className="border-b border-snoov-border pt-36 sm:pt-40 pb-12 sm:pb-16">
        <div className="content-container">
          
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-snoov-muted mb-6">
            <LocalizedClientLink href="/" className="hover:text-snoov-green transition-colors">
              Home
            </LocalizedClientLink>
            <span>/</span>
            <span className="text-snoov-charcoal font-semibold">Support & Contact</span>
          </nav>

          <div className="max-w-4xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 text-[10px] font-mono tracking-widest uppercase bg-snoov-charcoal text-snoov-canvas rounded-sm font-semibold">
                CUSTOMER SUPPORT DESK
              </span>
              <span className="text-[11px] font-mono text-snoov-green font-semibold uppercase tracking-wider">
                REAL HUMANS · ZERO CHATBOTS
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-light tracking-tight text-snoov-charcoal leading-[1.05]">
              Direct Transmission.
            </h1>

            <p className="text-sm sm:text-base text-snoov-muted leading-relaxed max-w-2xl font-sans">
              Have questions regarding sizing, fit advice, your active order, or pitching a creative collaboration? Drop us a line below or reach out on our direct VIP lines.
            </p>
          </div>
        </div>
      </section>

      {/* ── Interactive Contact Experience ── */}
      <section className="content-container py-12 sm:py-20">
        <ContactView />
      </section>
    </div>
  )
}
