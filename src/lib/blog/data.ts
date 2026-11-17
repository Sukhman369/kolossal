import { BlogPost } from './types';

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'post_01',
    slug: 'the-anatomy-of-500-gsm-architectural-cotton',
    title: 'The Anatomy of 500 GSM Architectural Cotton',
    subtitle: 'Why standard luxury streetwear collapses, and how structural double-faced loops engineer enduring boxy drape.',
    excerpt: 'An investigation into fabric density, yarn twist, and brutalist patternmaking. How custom-milling 500 GSM organic cotton in Chandigarh prevents garment fatigue without synthetic blends.',
    category: 'Craft & Materials',
    publishedAt: '2026-11-10',
    readingTime: '6 min read',
    featured: true,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1600&auto=format&fit=crop',
      altText: 'Close up tactile weave of 500 GSM architectural organic cotton',
      caption: 'Specimen A: Custom-milled 500 GSM double-faced French terry under tension testing.',
    },
    author: {
      name: 'Atelier Beyond Humans',
      role: 'Textile Engineering & Pattern Design',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop',
    },
    tags: ['500 GSM', 'Organic Cotton', 'Textile Engineering', 'Drop 01', 'Heavyweight'],
    relatedProductHandles: [
      'beyond-humans-monolith-heavyweight-hoodie',
      'sculpted-monogram-tee',
    ],
    content: {
      leadParagraph:
        'Streetwear has long suffered from an engineered obsolescence disguised as "vintage softness." Garments manufactured with lightweight 280–350 GSM blends rely on artificial silicon washes to simulate richness on the retail hanger, only to lose their silhouette within three machine wash cycles.',
      sections: [
        {
          heading: '01 / The Physics of Non-Collapsing Drape',
          body: [
            'True architectural silhouette requires self-supporting structural weight. When designing the Monolith Hoodie, our primary objective was eliminating the droop that plagues dropped-shoulder patterns when constructed from commercial terry.',
            'By spinning long-staple organic cotton fibers with a high-twist ring-spinning technique, we compacted the loop density on both face and reverse. The result is a double-faced French terry that acts more like architectural upholstery than conventional sportswear.',
          ],
          specBox: {
            title: 'Garment Specification Matrix · 500 GSM Terry',
            specs: [
              { label: 'Fiber Composition', value: '100% GOTS-Certified Organic Combed Cotton' },
              { label: 'Fabric Weight', value: '500 GSM (Grams Per Square Meter)' },
              { label: 'Knit Structure', value: 'High-Density Double-Faced French Terry' },
              { label: 'Yarn Count', value: '16s Ne Ring-Spun Compacted' },
              { label: 'Shrinkage Rate', value: '< 1.8% After Sanforization' },
              { label: 'Tensile Strength', value: '480 N Warp / 440 N Weft' },
            ],
          },
        },
        {
          heading: '02 / Pattern Architecture: Subtraction Over Addition',
          body: [
            'Brutalism is not merely aesthetic roughness—it is the honest revelation of material truth. In our Chandigarh atelier, we eliminated traditional front kangaroo pockets and exposed drawstring eyelets.',
            'A conventional kangaroo pouch introduces seven excess fabric layers over the abdominal plane, creating bulges and disrupting the clean downward drop. Instead, we sculpted subtle side-seam gussets with bar-tack reinforcement, retaining storage functionality without destroying the vertical monolith lines.',
          ],
          quote: {
            text: 'We view clothing as habitable micro-architecture. If a building does not compromise its structural columns for decorative mouldings, a heavyweight garment must not sacrifice silhouette for convenience.',
            author: 'Design Director, BEYOND HUMANS Atelier',
          },
        },
        {
          heading: '03 / In-House Handcrafted Finishing in Industrial Area, Chandigarh',
          body: [
            'Every single piece in Drop 01 is individually cut, sewn, and numbered in our dedicated atelier in Industrial Area, Chandigarh. By controlling the milling, cutting, and assembly under one roof, we eliminate overseas supply chain anomalies.',
            'Each seam is finished with twin-needle flatlock stitching using German Gutermann threads rated for over a decade of tensile resistance. This is not temporary fashion; it is built to survive ephemeral trend cycles.',
          ],
        },
      ],
      conclusion:
        'When you invest in architectural heavyweight clothing, you are rejecting the fast-fashion loop of seasonal discarding. The garment conforms to your body over years of continuous wear while maintaining its structural dignity.',
    },
    seo: {
      title: 'The Anatomy of 500 GSM Architectural Cotton | BEYOND HUMANS',
      description:
        'Explore how BEYOND HUMANS engineers custom-milled 500 GSM organic cotton double-faced French terry in Chandigarh for structural, non-collapsing streetwear silhouettes.',
    },
  },
  {
    id: 'post_02',
    slug: 'the-refusal-of-fast-fashion-cycles',
    title: 'The Refusal of Ephemeral Fast-Fashion Cycles',
    subtitle: 'Why Drop 01 is strictly capped at 150 numbered garments, and why infinite restocking devalues genuine craft.',
    excerpt: 'A brand manifesto outlining why Beyond Humans operates on disciplined scarcity, seasonal patient drops, and fair-wage artisanal production in Northern India.',
    category: 'Culture & Manifesto',
    publishedAt: '2026-11-04',
    readingTime: '4 min read',
    featured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1600&auto=format&fit=crop',
      altText: 'Atmospheric monochrome shot of atelier workspace with tailored silhouettes',
      caption: 'Archive Record: Monolith prototyping series, Chandigarh Studio.',
    },
    author: {
      name: 'Vikramaditya S.',
      role: 'Creative Director & Founder',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop',
    },
    tags: ['Manifesto', 'Limited Edition', 'Drop Culture', 'Chandigarh', 'Slow Fashion'],
    relatedProductHandles: [
      'beyond-humans-monolith-heavyweight-hoodie',
      'architectural-wide-pleated-cargo',
    ],
    content: {
      leadParagraph:
        'The modern fashion system produces over 100 billion garments annually. An estimated 85% end up incinerated or decaying in oceanic landfills within twelve months of initial checkout. Fast fashion is not an accident—it is an economic model predicated on emotional dissatisfaction.',
      sections: [
        {
          heading: '01 / The Discipline of Strict Allocation',
          body: [
            'When BEYOND HUMANS announced Drop 01, we established an unalterable production boundary: exactly 150 individually numbered garments across the entire capsule.',
            'Scarcity in fast-fashion hype culture is frequently synthetic—brands artificially drip-feed mass-produced garments from anonymous warehouses. In our case, 150 pieces is the physical limit of what our in-house master tailors can produce with uncompromising stitch precision across a three-month development window.',
          ],
        },
        {
          heading: '02 / Living With Garments, Not Storing Them',
          body: [
            'Our garments are designed to be lived in daily. Heavyweight cotton develops a subtle patina with age—creases soften around natural movement pivots, while the boxy drape stays unyielding.',
            'We encourage our community to wear Drop 01 relentlessly. In the event of a snag or stitch separation, our complimentary repair concierge in Tricity guarantees lifecycle restoration.',
          ],
          quote: {
            text: 'Luxury is not price; luxury is intentionality. A piece that commands respect after a decade of continuous wear is infinitely more luxurious than a disposable logo on a poly-blend sweater.',
            author: 'BEYOND HUMANS Founding Principles',
          },
        },
      ],
      conclusion:
        'We do not design for the trend algorithm of the week. We build garments that stand as silent monoliths against the noise of disposable apparel.',
    },
    seo: {
      title: 'The Refusal of Fast-Fashion Cycles | BEYOND HUMANS Manifesto',
      description:
        'Discover the BEYOND HUMANS manifesto: why Drop 01 is capped at 150 numbered pieces handcrafted in Chandigarh and why we reject ephemeral trend cycles.',
    },
  },
  {
    id: 'post_03',
    slug: 'tactical-ripstop-and-sub-zero-drape',
    title: 'Tactical Ripstop and Sub-Zero Drape',
    subtitle: 'Balancing brutalist silhouette geometry with functional weatherproofing and 90/10 European down insulation.',
    excerpt: 'Inside the development of the Tactical Down Oversized Puffer: Japanese micro-ripstop textiles, internal storm harnesses, and down baffles that do not balloon.',
    category: 'Craft & Materials',
    publishedAt: '2026-10-28',
    readingTime: '5 min read',
    featured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=1600&auto=format&fit=crop',
      altText: 'Technical down puffer jacket hanging in architectural concrete setting',
      caption: 'The Tactical Down Oversized Puffer: Engineered for extreme wind resistance.',
    },
    author: {
      name: 'Atelier Beyond Humans',
      role: 'Outerwear Lab & Technical Development',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop',
    },
    tags: ['Outerwear', 'Ripstop', 'Goose Down', 'Technical Streetwear', 'Weatherproof'],
    relatedProductHandles: [
      'tactical-down-oversized-puffer',
      'monolith-oversized-wool-overcoat',
    ],
    content: {
      leadParagraph:
        'Traditional winter outerwear presents a recurring dilemma: technical performance gear looks aggressively utilitarian and sporty, while designer fashion outerwear freezes the wearer the moment temperatures drop below zero.',
      sections: [
        {
          heading: '01 / The Shell: High-Density Japanese Ripstop',
          body: [
            'For our outerwear program, we sourced an ultra-fine 40D Japanese ripstop with a fluorocarbon-free hydrophobic finish. It provides a dry, tactile matte handfeel that does not emit the cheap plastic swish characteristic of commercial nylon jackets.',
            'The grid reinforcement prevents punctures from migrating, ensuring that even under severe friction against urban concrete, the fabric maintains its structural skin.',
          ],
        },
        {
          heading: '02 / Baffle Geometry Without The Michelin Effect',
          body: [
            'Most down puffers puff horizontally, turning the silhouette into an amorphous cylinder. Our pattern team engineered vertical architectural chambers with varied fill densities.',
            'By packing 750+ fill power 90/10 goose down in tapered channels, the jacket maintains an aggressive, broad-shouldered monolithic posture that drops straight to the hip without bulging at the midsection.',
          ],
          specBox: {
            title: 'Thermal & Fabric Specifications',
            specs: [
              { label: 'Outer Shell', value: '40D Japanese Hydrophobic Matte Ripstop' },
              { label: 'Insulation', value: '90/10 Responsible Down Standard (RDS) Goose Down' },
              { label: 'Fill Power', value: '750+ Loft Rating' },
              { label: 'Temperature Rating', value: 'Tested Comfort to -15°C' },
              { label: 'Hardware', value: 'Two-Way Matte Gunmetal YKK Vislon Zips' },
            ],
          },
        },
      ],
      conclusion:
        'The Tactical Down Puffer proves that warmth does not necessitate the surrender of brutalist geometry.',
    },
    seo: {
      title: 'Tactical Ripstop and Sub-Zero Drape | BEYOND HUMANS Outerwear',
      description:
        'Explore the engineering behind BEYOND HUMANS technical outerwear: Japanese matte ripstop, 750+ fill power RDS goose down, and non-ballooning architectural baffles.',
    },
  },
  {
    id: 'post_04',
    slug: 'conscious-luxury-botanic-dyeing-and-traceability',
    title: 'Conscious Luxury: Botanic Dyeing & Complete Traceability',
    subtitle: 'How closed-loop dye baths and farm-level transparency redefine modern luxury apparel.',
    excerpt: 'Examining the hidden toxicity of fast-fashion dyeing and our transition to GOTS-certified low-impact botanical pigments that preserve river ecosystems in Punjab.',
    category: 'Sustainability',
    publishedAt: '2026-10-18',
    readingTime: '5 min read',
    featured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1600&auto=format&fit=crop',
      altText: 'Raw organic cotton bolls and earthy mineral dye swatches',
      caption: 'Mineral and botanic pigment exploration for the Core Collection.',
    },
    author: {
      name: 'Priya Mehra',
      role: 'Sustainability & Supply Chain Lead',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=300&auto=format&fit=crop',
    },
    tags: ['Sustainability', 'GOTS Certified', 'Botanic Dyeing', 'Traceability', 'Eco Luxury'],
    relatedProductHandles: [
      'sculpted-monogram-tee',
      'beyond-humans-monolith-heavyweight-hoodie',
    ],
    content: {
      leadParagraph:
        'Over 20% of global industrial water pollution originates from textile dyeing and finishing. When you wear an intensely pigmented garment from a fast-fashion conglomerate, the likelihood that untreated synthetic chemicals flowed into a rural waterway is overwhelming.',
      sections: [
        {
          heading: '01 / The Raw Palette: Earth & Mineral Saturation',
          body: [
            'Our colour palette—Obsidian Black, Raw Bone, Cement Grey, and Terre Verte—derives from non-toxic, low-impact dyestuffs adhering strictly to GOTS Version 7.0 standards.',
            'These pigments bond naturally to our long-staple organic cotton fibers without heavy metal mordants like chromium or synthetic formaldehyde fixatives.',
          ],
        },
        {
          heading: '02 / Closed-Loop Water Recirculation',
          body: [
            'In partnership with our regional dyeing facility in Punjab, 96% of process water is recovered through multi-stage membrane filtration and returned to the boil cycle. The remaining solid organic residue is neutralised and composted.',
            'This guarantees that no toxic effluent is discharged into northern Indian agricultural waterways.',
          ],
          quote: {
            text: 'Conscious luxury is not a marketing badge; it is an uncompromising audit of where water flows and who breathes the air next to your dye facility.',
            author: 'Supply Chain Audit, BEYOND HUMANS 2026',
          },
        },
      ],
      conclusion:
        'Wearing BEYOND HUMANS is an intentional alignment with transparent craft and environmental responsibility.',
    },
    seo: {
      title: 'Conscious Luxury: Botanic Dyeing & Traceability | BEYOND HUMANS',
      description:
        'Discover BEYOND HUMANS closed-loop non-toxic dyeing and complete farm-to-garment organic cotton traceability standards in Northern India.',
    },
  },
  {
    id: 'post_05',
    slug: 'the-art-of-proportions-styling-wide-leg-cargos',
    title: 'The Art of Proportions: Styling Wide-Leg Architectural Cargos',
    subtitle: 'Mastering the dialogue between cropped upper layers and double-pleated voluminous trousers.',
    excerpt: 'A styling manifesto examining the balance of heavyweight volume: how double-pleated waistbands, 3D articulated bellows, and bungee cuffs create sculpted modern silhouettes.',
    category: 'Editorial & Drops',
    publishedAt: '2026-10-05',
    readingTime: '4 min read',
    featured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1600&auto=format&fit=crop',
      altText: 'Full length street style architectural silhouette with wide pleated cargo trousers',
      caption: 'Look 04: Architectural Wide Pleated Cargo paired with Monolith Cropped Hoodie.',
    },
    author: {
      name: 'Vikramaditya S.',
      role: 'Creative Director',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop',
    },
    tags: ['Styling', 'Cargos', 'Lookbook', 'Streetwear Proportions', 'Silhouette'],
    relatedProductHandles: [
      'architectural-wide-pleated-cargo',
      'sculpted-monogram-tee',
      'beyond-humans-sterling-chain',
    ],
    content: {
      leadParagraph:
        'Volume in contemporary streetwear is frequently misunderstood as simply "buying two sizes larger." Upsizing an ill-constructed trouser merely produces sagging at the crotch and excess pooling at the shoe, destroying the wearer’s natural posture.',
      sections: [
        {
          heading: '01 / The Foundation: Double Inward Pleats',
          body: [
            'Our Architectural Wide Pleated Cargo trousers feature twin deep inward pleats directly below the waistband. This structural fold introduces immediate volume across the thigh while keeping the waist fitted and sharp.',
            'As you walk, the pleat expands dynamically, providing total freedom of movement without billowing sideways.',
          ],
        },
        {
          heading: '02 / The Bungee Crossover: Transforming The Stance',
          body: [
            'At the hem, hidden shock-cord bungee adjusters permit an immediate transition from an ultra-wide floor-skimming drape to a structured stacked taper over high-top leather sneakers or heavy lug-sole boots.',
            'Pairing this voluminous lower architecture with a slightly cropped, heavyweight boxy upper layer (such as the Monolith Hoodie) creates an elongated, poised visual proportion.',
          ],
        },
      ],
      conclusion:
        'Clothing should alter the space you inhabit. Precision volume creates presence without needing flashy logos.',
    },
    seo: {
      title: 'Styling Wide-Leg Architectural Cargos | BEYOND HUMANS Editorial',
      description:
        'Learn how to master modern streetwear proportions with BEYOND HUMANS double-pleated architectural cargo trousers, 3D bellows, and bungee hem conversions.',
    },
  },
];

// Helper Query Functions
export function getAllPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getFeaturedPost(): BlogPost {
  return BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getPostsByCategory(category: string): BlogPost[] {
  if (category === 'All' || category === 'ALL') return getAllPosts();
  return BLOG_POSTS.filter(
    (p) => p.category.toLowerCase() === category.toLowerCase()
  );
}

export function getCategories(): string[] {
  const cats = Array.from(new Set(BLOG_POSTS.map((p) => p.category)));
  return ['All', ...cats];
}

export function getRelatedPosts(currentSlug: string, limit = 2): BlogPost[] {
  const current = getPostBySlug(currentSlug);
  return BLOG_POSTS.filter((p) => p.slug !== currentSlug)
    .sort((a, b) => {
      // Prioritize same category
      if (current && a.category === current.category && b.category !== current.category) return -1;
      if (current && b.category === current.category && a.category !== current.category) return 1;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    })
    .slice(0, limit);
}

