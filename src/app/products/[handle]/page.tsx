import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { commerce } from '../../../lib/commerce';
import ProductDetailView from '../../../components/products/ProductDetailView';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

interface ProductPageProps {
  params: Promise<{ handle: string }>;
}

const PRODUCT_META: Record<string, { metaTitle: string; metaDescription: string }> = {
  shorts: {
    metaTitle: "Men's Relaxed Fit Cotton Shorts | BEYOND HUMANS",
    metaDescription:
      'Discover premium cotton shorts by BEYOND HUMANS, combining relaxed silhouettes, everyday comfort and distinctive streetwear aesthetics for modern urban styling.',
  },
  sweatpants: {
    metaTitle: "Men's Sweatpants | BEYOND HUMANS",
    metaDescription:
      "Shop men's cotton sweatpants with relaxed fits and contemporary urban styling. Discover premium everyday streetwear essentials by BEYOND HUMANS.",
  },
  sweatshirt: {
    metaTitle: 'Premium Cotton Sweatshirts | BEYOND HUMANS',
    metaDescription:
      'Discover premium cotton sweatshirts by BEYOND HUMANS, combining relaxed silhouettes, everyday comfort and distinctive streetwear aesthetics for modern urban styling.',
  },
  't-shirt': {
    metaTitle: "Men's Cotton Casual T-Shirts | BEYOND HUMANS",
    metaDescription:
      "Shop men's cotton T-shirts featuring comfortable fits and contemporary streetwear styling. Discover premium everyday essentials by BEYOND HUMANS.",
  },
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const cleanHandle = handle.toLowerCase();
  const product = await commerce.getProductByHandle(handle);

  if (!product) {
    return {
      title: 'Product Not Found | BEYOND HUMANS',
    };
  }

  const metaOverride = PRODUCT_META[cleanHandle];
  const pageTitle = metaOverride?.metaTitle || `${product.title} | BEYOND HUMANS`;
  const pageDescription = metaOverride?.metaDescription || product.description;
  const productUrl = `${siteUrl}/products/${product.handle}`;
  const imageUrl = product.images[0]?.url;

  return {
    title: {
      absolute: pageTitle,
    },
    description: pageDescription,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: productUrl,
      images: imageUrl ? [{ url: imageUrl }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params;
  const product = await commerce.getProductByHandle(handle);

  if (!product) {
    notFound();
  }

  const allProducts = await commerce.getProducts({ limit: 6 });
  const relatedProducts = allProducts.filter((p) => p.id !== product.id);

  const productUrl = `${siteUrl}/products/${product.handle}`;
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: product.images?.map((img) => img.url) || [],
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: 'BEYOND HUMANS',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: product.price.currencyCode || 'INR',
      price: product.price.amount,
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'BEYOND HUMANS',
      },
    },
    category: product.category || 'Apparel',
  };

  return (
    <div className="w-full bg-[#FAF9F7] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetailView
        product={product}
        relatedProducts={relatedProducts}
      />
    </div>
  );
}
