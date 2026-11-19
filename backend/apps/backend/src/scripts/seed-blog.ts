import { BLOG_MODULE } from "../modules/blog"
import BlogModuleService from "../modules/blog/service"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

const SEED_POSTS = [
  {
    id: "post_01",
    slug: "the-anatomy-of-500-gsm-architectural-cotton",
    title: "The Anatomy of 500 GSM Architectural Cotton",
    subtitle: "Why standard luxury streetwear collapses, and how structural double-faced loops engineer enduring boxy drape.",
    excerpt: "An investigation into fabric density, yarn twist, and brutalist patternmaking. How custom-milling 500 GSM organic cotton in Chandigarh prevents garment fatigue without synthetic blends.",
    category: "Craft & Materials",
    status: "published" as const,
    published_at: new Date("2026-11-10T00:00:00.000Z"),
    reading_time: "6 min read",
    featured: true,
    cover_image: {
      url: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1600&auto=format&fit=crop",
      altText: "Close up tactile weave of 500 GSM architectural organic cotton",
      caption: "Specimen A: Custom-milled 500 GSM double-faced French terry under tension testing.",
    },
    author: {
      name: "Atelier Beyond Humans",
      role: "Textile Engineering & Pattern Design",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    },
    tags: ["500 GSM", "Organic Cotton", "Textile Engineering", "Drop 01", "Heavyweight"],
    related_products: [
      "beyond-humans-monolith-heavyweight-hoodie",
      "sculpted-monogram-tee",
    ],
    content: {
      leadParagraph:
        'Streetwear has long suffered from an engineered obsolescence disguised as "vintage softness." Garments manufactured with lightweight 280–350 GSM blends rely on artificial silicon washes to simulate richness on the retail hanger, only to lose their silhouette within three machine wash cycles.',
      sections: [
        {
          heading: "01 / The Physics of Non-Collapsing Drape",
          body: [
            "True architectural silhouette requires self-supporting structural weight. When designing the Monolith Hoodie, our primary objective was eliminating the droop that plagues dropped-shoulder patterns when constructed from commercial terry.",
            "By spinning long-staple organic cotton fibers with a high-twist ring-spinning technique, we compacted the loop density on both face and reverse. The result is a double-faced French terry that acts more like architectural upholstery than conventional sportswear.",
          ],
          specBox: {
            title: "Garment Specification Matrix · 500 GSM Terry",
            specs: [
              { label: "Fiber Composition", value: "100% GOTS-Certified Organic Combed Cotton" },
              { label: "Fabric Weight", value: "500 GSM (Grams Per Square Meter)" },
              { label: "Knit Structure", value: "High-Density Double-Faced French Terry" },
              { label: "Yarn Count", value: "16s Ne Ring-Spun Compacted" },
              { label: "Shrinkage Rate", value: "< 1.8% After Sanforization" },
              { label: "Tensile Strength", value: "480 N Warp / 440 N Weft" },
            ],
          },
        },
        {
          heading: "02 / Pattern Architecture: Subtraction Over Addition",
          body: [
            "Brutalism is not merely aesthetic roughness—it is the honest revelation of material truth. In our Chandigarh atelier, we eliminated traditional front kangaroo pockets and exposed drawstring eyelets.",
            "A conventional kangaroo pouch introduces seven excess fabric layers over the abdominal plane, creating bulges and disrupting the clean downward drop. Instead, we sculpted subtle side-seam gussets with bar-tack reinforcement, retaining storage functionality without destroying the vertical monolith lines.",
          ],
          quote: {
            text: "We view clothing as habitable micro-architecture. If a building does not compromise its structural columns for decorative mouldings, a heavyweight garment must not sacrifice silhouette for convenience.",
            author: "Design Director, BEYOND HUMANS Atelier",
          },
        },
        {
          heading: "03 / In-House Handcrafted Finishing in Industrial Area, Chandigarh",
          body: [
            "Every single piece in Drop 01 is individually cut, sewn, and numbered in our dedicated atelier in Industrial Area, Chandigarh. By controlling the milling, cutting, and assembly under one roof, we eliminate overseas supply chain anomalies.",
            "Each seam is finished with twin-needle flatlock stitching using German Gutermann threads rated for over a decade of tensile resistance. This is not temporary fashion; it is built to survive ephemeral trend cycles.",
          ],
        },
      ],
      conclusion:
        "When you invest in architectural heavyweight clothing, you are rejecting the fast-fashion loop of seasonal discarding. The garment conforms to your body over years of continuous wear while maintaining its structural dignity.",
    },
    seo: {
      title: "The Anatomy of 500 GSM Architectural Cotton | BEYOND HUMANS",
      description:
        "Explore how BEYOND HUMANS engineers custom-milled 500 GSM organic cotton double-faced French terry in Chandigarh for structural, non-collapsing streetwear silhouettes.",
    },
  },
  {
    id: "post_02",
    slug: "the-refusal-of-fast-fashion-cycles",
    title: "The Refusal of Ephemeral Fast-Fashion Cycles",
    subtitle: "Why Drop 01 is strictly capped at 150 numbered garments, and why infinite restocking devalues genuine craft.",
    excerpt: "A brand manifesto outlining why Beyond Humans operates on disciplined scarcity, seasonal patient drops, and fair-wage artisanal production in Northern India.",
    category: "Culture & Manifesto",
    status: "published" as const,
    published_at: new Date("2026-11-04T00:00:00.000Z"),
    reading_time: "4 min read",
    featured: false,
    cover_image: {
      url: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1600&auto=format&fit=crop",
      altText: "Atmospheric monochrome shot of atelier workspace with tailored silhouettes",
      caption: "Archive Record: Monolith prototyping series, Chandigarh Studio.",
    },
    author: {
      name: "Vikramaditya S.",
      role: "Creative Director & Founder",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
    },
    tags: ["Manifesto", "Limited Edition", "Drop Culture", "Chandigarh", "Slow Fashion"],
    related_products: [
      "beyond-humans-monolith-heavyweight-hoodie",
      "architectural-wide-pleated-cargo",
    ],
    content: {
      leadParagraph:
        "The modern fashion system produces over 100 billion garments annually. An estimated 85% end up incinerated or decaying in oceanic landfills within twelve months of initial checkout. Fast fashion is not an accident—it is an economic model predicated on emotional dissatisfaction.",
      sections: [
        {
          heading: "01 / The Discipline of Strict Allocation",
          body: [
            "When BEYOND HUMANS announced Drop 01, we established an unalterable production boundary: exactly 150 individually numbered garments across the entire capsule.",
            "Scarcity in fast-hype culture is frequently synthetic—brands artificially drip-feed mass-produced garments from anonymous warehouses. In our case, 150 pieces is the physical limit of what our in-house master tailors can produce with uncompromising stitch precision across a three-month development window.",
          ],
        },
        {
          heading: "02 / Living With Garments, Not Storing Them",
          body: [
            "Our garments are designed to be lived in daily. Heavyweight cotton develops a subtle patina with age—creases soften around natural movement pivots, while the boxy drape stays unyielding.",
            "We encourage our community to wear Drop 01 relentlessly. In the event of a snag or stitch separation, our complimentary repair concierge in Tricity guarantees lifecycle restoration.",
          ],
        },
      ],
      conclusion:
        "True luxury is not about buying more things; it is about finding the few garments that become your perpetual armor.",
    },
    seo: {
      title: "The Refusal of Ephemeral Fast-Fashion Cycles | BEYOND HUMANS",
      description:
        "Discover the BEYOND HUMANS philosophy of strict numbered allocations, intentional production scarcity, and enduring brutalist streetwear garments.",
    },
  },
  {
    id: "post_03",
    slug: "tactical-ripstop-and-sub-zero-drape",
    title: "Tactical Ripstop and Sub-Zero Drape Dynamics",
    subtitle: "Engineered wind resistance meets relaxed brutalist tailoring in our inaugural wide-leg cargo pant.",
    excerpt: "Examining the intersection of utility military textiles with high-fashion tailoring proportions. Why we paired cross-hatch nylon reinforcement with deep double front pleats.",
    category: "Design & Silhouettes",
    status: "published" as const,
    published_at: new Date("2026-10-28T00:00:00.000Z"),
    reading_time: "5 min read",
    featured: false,
    cover_image: {
      url: "https://images.unsplash.com/photo-1517445312882-bc9910d016b7?q=80&w=1600&auto=format&fit=crop",
      altText: "Low-angle architectural shot of tailored cargo pant over brutalist concrete steps",
      caption: "Field Test: Drop 01 Pleated Cargo Pant worn in Sector 17, Chandigarh.",
    },
    author: {
      name: "Rhea Kapoor",
      role: "Lead Patternmaker & Ergonomics",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop",
    },
    tags: ["Cargo Pant", "Tactical", "Ripstop", "Patternmaking", "Brutalist"],
    related_products: [
      "architectural-wide-pleated-cargo",
      "minimalist-atelier-boxy-tee",
    ],
    content: {
      leadParagraph:
        "Cargo pants have historically been plagued by two extremes: shapeless military surplus that swallows the wearer's proportions, or hyper-tapered techwear that sacrifices breathability and natural movement.",
      sections: [
        {
          heading: "01 / The Mathematical Pleat: Volume Controlled",
          body: [
            "To achieve an imposing architectural volume without sagging at the ankle hem, we incorporated 4.5cm inward knife pleats along the front waistband.",
            "These pleats act like expansion bellows: standing still, the pant falls in a crisp monolithic column; when walking, the pleats release volume to maintain continuous aerodynamic airflow.",
          ],
        },
      ],
      conclusion:
        "A garment that merges brutalist volume with tactical durability proves that functional utility does not require aesthetic compromise.",
    },
    seo: {
      title: "Tactical Ripstop and Sub-Zero Drape Dynamics | BEYOND HUMANS",
      description:
        "Technical breakdown of the BEYOND HUMANS Architectural Pleated Cargo Pant, featuring reinforced tactical ripstop and brutalist pleating.",
    },
  },
  {
    id: "post_04",
    slug: "sustainable-botanic-dyeing-chandigarh",
    title: "Raw Pigment Ecology: Sustainable Botanic Dyeing",
    subtitle: "How our closed-loop botanical baths replace heavy-metal synthetic mordants with temple marigold and raw charcoal wash.",
    excerpt: "Inside our natural dyeing trials in Punjab. Exploring why synthetic black dyes bleed toxic runoff, and how organic charcoal extraction delivers deep matte shades safely.",
    category: "Sustainability",
    status: "published" as const,
    published_at: new Date("2026-10-18T00:00:00.000Z"),
    reading_time: "7 min read",
    featured: false,
    cover_image: {
      url: "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?q=80&w=1600&auto=format&fit=crop",
      altText: "Natural dye baths with earthen pigments and organic cotton skeins",
      caption: "Chromatography Trial: Natural charcoal extraction yields velvety deep greys without synthetic sulfur.",
    },
    author: {
      name: "Atelier Beyond Humans",
      role: "Textile Engineering & Pattern Design",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    },
    tags: ["Botanic Dye", "Eco-Friendly", "Charcoal", "Punjab", "Low-Impact"],
    related_products: [
      "sculpted-monogram-tee",
      "beyond-humans-monolith-heavyweight-hoodie",
    ],
    content: {
      leadParagraph:
        "Conventional fashion dyeing accounts for nearly 20% of global industrial wastewater pollution. Deep blacks and pitch-charcoals are the most hazardous, relying heavily on sulfur salts and heavy-metal fixatives.",
      sections: [
        {
          heading: "01 / Transforming Temple Waste into Textile Pigments",
          body: [
            "In collaboration with community sanctuaries across Chandigarh and Mohali, our atelier collects discarded ceremonial marigolds and raw coconut shells.",
            "Through a slow pyrolysis process, coconut husks are transformed into high-purity activated biochar. When milled to under 5 microns, this organic pigment bonds naturally with pre-mordanted cotton fibers.",
          ],
        },
      ],
      conclusion:
        "Conscious streetwear must be non-toxic from field to skin. The slight, living irregularities of botanical pigment remind us that clothing is an organic companion.",
    },
    seo: {
      title: "Raw Pigment Ecology: Sustainable Botanic Dyeing | BEYOND HUMANS",
      description:
        "Discover how BEYOND HUMANS uses closed-loop organic biochar and temple floral waste to naturally dye luxury heavyweight streetwear in Punjab.",
    },
  },
  {
    id: "post_05",
    slug: "brutalist-spaces-monolithic-garments",
    title: "Brutalist Spaces & Monolithic Garments: A Visual Essay",
    subtitle: "A photographic journey through Le Corbusier's Capitol Complex in Sector 1, Chandigarh, framed alongside Drop 01 silhouettes.",
    excerpt: "Celebrating raw cast concrete, honest geometric shadows, and unadorned structural honesty. Why Pierre Jeanneret and Le Corbusier inspire every seam we draft.",
    category: "Culture & Manifesto",
    status: "published" as const,
    published_at: new Date("2026-10-05T00:00:00.000Z"),
    reading_time: "3 min read",
    featured: false,
    cover_image: {
      url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop",
      altText: "Dramatic brutalist concrete architecture with sharp diagonal shadows",
      caption: "Sector 1, Chandigarh: Monolithic concrete brise-soleil under afternoon autumn sun.",
    },
    author: {
      name: "Vikramaditya S.",
      role: "Creative Director & Founder",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
    },
    tags: ["Chandigarh", "Le Corbusier", "Brutalism", "Architecture", "Lookbook"],
    related_products: [
      "beyond-humans-monolith-heavyweight-hoodie",
      "minimalist-atelier-boxy-tee",
    ],
    content: {
      leadParagraph:
        "Chandigarh is one of the world's few realized utopian modern cities—a masterstroke of brutalist monumentalism conceived in reinforced concrete by Le Corbusier, Pierre Jeanneret, and Jane Drew in the 1950s.",
      sections: [
        {
          heading: "01 / The Raw Language of Béton Brut",
          body: [
            "Béton brut—raw concrete that bears the imperfect grain impressions of wooden formwork—inspired our approach to unbrushed cotton.",
            "Just as Le Corbusier refused to polish away structural seamlines, we deliberately celebrate raw selvage edges and bar-tack reinforcements.",
          ],
        },
      ],
      conclusion:
        "When clothing and spatial design speak the same language of disciplined subtraction, fashion transforms into an enduring personal sanctuary.",
    },
    seo: {
      title: "Brutalist Spaces & Monolithic Garments | BEYOND HUMANS",
      description:
        "A visual and architectural essay exploring Chandigarh's brutalist heritage and its direct influence on BEYOND HUMANS streetwear silhouettes.",
    },
  },
]

export default async function seedBlog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const blogModuleService: BlogModuleService = container.resolve(BLOG_MODULE)

  logger.info("Starting blog posts seed...")

  for (const postData of SEED_POSTS) {
    try {
      // Check if post already exists by slug
      const [existing] = await blogModuleService.listPosts({ slug: postData.slug })
      if (existing) {
        logger.info(`Post "${postData.title}" (${postData.slug}) already exists. Updating...`)
        const { id, ...updateData } = postData
        await blogModuleService.updatePosts({
          id: existing.id,
          ...updateData,
        })
      } else {
        logger.info(`Creating post "${postData.title}" (${postData.slug})...`)
        await blogModuleService.createPosts(postData)
      }
    } catch (err: any) {
      logger.error(`Failed to seed post ${postData.slug}: ${err.message}`)
    }
  }

  logger.info("Blog posts seed completed successfully.")
}
