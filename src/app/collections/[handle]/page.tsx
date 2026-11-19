import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { commerce, Product } from '../../../lib/commerce';
import ProductCard from '../../../components/products/ProductCard';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';

interface CollectionPageProps {
  params: Promise<{ handle: string }>;
}

const COLLECTION_INFO: Record<string, { title: string; subtitle: string; description: string }> = {
  all: {
    title: 'All Styles',
    subtitle: 'Drop 001 Complete Archive',
    description: 'The full architectural collection: heavyweight hoodies, heavyweight outerwear, pleated trousers, and sterling silver.',
  },
  outerwear: {
    title: 'Outerwear',
    subtitle: 'High-Volume Down & Technical Wool',
    description: 'Engineered for sub-zero climates with Japanese waterproof ripstop and 90/10 goose down insulation.',
  },
  hoodies: {
    title: 'Heavyweight Hoodies',
    subtitle: 'Heavyweight French Terry Architecture',
    description: 'Custom milled double-faced organic cotton with structural non-collapsing boxy drape and drop shoulders.',
  },
  pants: {
    title: 'Cargo & Relaxed Pants',
    subtitle: 'Origami Cargo & Gabardine Pleats',
    description: 'Double-pleated waistbands with 3D articulated bellows and adjustable bungee conversion cuffs.',
  },
  tees: {
    title: 'Sculpted Tees',
    subtitle: 'Heavyweight Combed Ring-Spun Cotton',
    description: 'High-density ribbed collars and reinforced boxy drape that maintains architectural form.',
  },
  accessories: {
    title: 'Hardware & Jewelry',
    subtitle: 'Solid 925 Sterling Silver',
    description: 'Industrial curb chains and oxidized monogram signet rings hand-finished in our in-house workshop to meet our exacting quality standards.',
  },
};

function resolveCollectionInfo(handle: string, allProducts: Product[]) {
  const cleanHandle = handle.toLowerCase();
  if (COLLECTION_INFO[cleanHandle]) {
    return COLLECTION_INFO[cleanHandle];
  }

  const matching = allProducts.filter(
    (p) =>
      p.category.toLowerCase().replace(/[\s_]+/g, '-') === cleanHandle ||
      p.category.toLowerCase() === cleanHandle ||
      p.tags.some((t) => t.toLowerCase().replace(/[\s_]+/g, '-') === cleanHandle)
  );

  if (matching.length > 0) {
    const categoryName = matching[0].category;
    return {
      title: categoryName,
      subtitle: `${categoryName.toUpperCase()} ARCHIVE`,
      description: `Architectural ${categoryName.toLowerCase()} garments engineered with premium textiles by Beyond Humans.`,
    };
  }

  return null;
}

const COLLECTION_META: Record<string, { metaTitle: string; metaDescription: string }> = {
  all: {
    metaTitle: 'All Collections | BEYOND HUMANS',
    metaDescription:
      'Shop the BEYOND HUMANS collection of t-shirts, hoodies, shirts, trousers and contemporary streetwear.',
  },
  hoodies: {
    metaTitle: 'Organic Cotton Hoodies | BEYOND HUMANS',
    metaDescription:
      'Shop heavyweight organic cotton hoodies with boxy & oversized fits and premium fabrics. Discover BEYOND HUMANS streetwear.',
  },
  outerwear: {
    metaTitle: 'Waterproof Jackets & Insulated Outerwear | BEYOND HUMANS',
    metaDescription:
      'Shop technical outerwear featuring Japanese waterproof ripstop and 90/10 goose down insulation. Discover premium cold-weather streetwear by BEYOND HUMANS.',
  },
  tees: {
    metaTitle: 'T-Shirts | BEYOND HUMANS',
    metaDescription:
      'Explore luxury streetwear tees with sculpted silhouettes, reinforced boxy drapes and premium construction. Redefine everyday style with BEYOND HUMANS.',
  },
  pants: {
    metaTitle: 'Pants & Trousers | BEYOND HUMANS',
    metaDescription:
      'Explore premium cargo and baggy pants by BEYOND HUMANS, featuring double-pleated waistbands, 3D articulated detailing and adjustable conversion cuffs.',
  },
  accessories: {
    metaTitle: 'Premium Accessories & Jewelry | BEYOND HUMANS',
    metaDescription:
      'Explore premium accessories by BEYOND HUMANS, featuring industrial curb chains and oxidized monogram signet rings with distinctive urban styling.',
  },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { handle } = await params;
  const cleanHandle = handle.toLowerCase();
  const allProducts = await commerce.getProducts({ limit: 100 });
  const info = resolveCollectionInfo(cleanHandle, allProducts);
  const metaOverride = COLLECTION_META[cleanHandle];

  const collectionUrl = `${siteUrl}/collections/${cleanHandle}`;
  const pageTitle = metaOverride?.metaTitle || (info ? `${info.title} | BEYOND HUMANS` : 'Collection | BEYOND HUMANS');
  const pageDescription = metaOverride?.metaDescription || info?.description || 'Curated architectural streetwear by BEYOND HUMANS.';

  return {
    title: {
      absolute: pageTitle,
    },
    description: pageDescription,
    alternates: {
      canonical: collectionUrl,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: collectionUrl,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
    },
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { handle } = await params;
  const cleanHandle = handle.toLowerCase();
  const allProducts = await commerce.getProducts({ limit: 100 });
  const info = resolveCollectionInfo(cleanHandle, allProducts);

  if (!info) {
    notFound();
  }

  let products: Product[];
  if (cleanHandle === 'all') {
    products = allProducts;
  } else {
    products = allProducts.filter(
      (p) =>
        p.category.toLowerCase().replace(/[\s_]+/g, '-') === cleanHandle ||
        p.category.toLowerCase() === cleanHandle ||
        p.tags.some((t) => t.toLowerCase().replace(/[\s_]+/g, '-') === cleanHandle)
    );
  }

  const collectionUrl = `${siteUrl}/collections/${cleanHandle}`;
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${info.title} | BEYOND HUMANS`,
    description: info.description,
    url: collectionUrl,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: products.map((product, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${siteUrl}/products/${product.handle}`,
        name: product.title,
      })),
    },
  };

  return (
    <div className="pt-28 sm:pt-36 pb-20 sm:pb-32 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500 mb-6 sm:mb-10">
        <Link href="/" className="hover:text-[#580D1A] transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        <Link href="/collections" className="hover:text-[#580D1A] transition-colors">Collections</Link>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        <span className="text-neutral-900 font-medium">{info.title}</span>
      </nav>

      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-neutral-200/80 pb-8 sm:pb-12 mb-8 sm:mb-14 gap-6">
        <div className="space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#580D1A] font-semibold">
            {info.subtitle}
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950">
            {info.title}
          </h1>
          <p className="text-xs sm:text-sm font-light text-neutral-600 max-w-xl leading-relaxed">
            {info.description}
          </p>
        </div>

        {/* Total styles count and filter indicator */}
        <div className="flex items-center space-x-4 text-xs font-mono text-neutral-600">
          <div className="flex items-center space-x-1.5 px-4 py-2 rounded-full border border-[#580D1A]/20 bg-[#580D1A]/5 text-[#580D1A] font-semibold shadow-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#580D1A]" />
            <span>{products.length} {products.length === 1 ? 'Style' : 'Styles'} Available</span>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="py-28 text-center space-y-4">
          <p className="text-sm font-mono uppercase tracking-widest text-neutral-500">
            No styles currently available in this category
          </p>
          <Link
            href="/collections"
            className="inline-block px-6 py-3 border border-[#580D1A] text-xs font-mono uppercase tracking-widest text-[#580D1A] rounded-full hover:bg-[#580D1A] hover:text-white transition-colors"
          >
            Explore Other Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
