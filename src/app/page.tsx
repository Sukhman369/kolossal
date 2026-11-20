import type { Metadata } from 'next';
import HeroBrandBanner from '../components/hero/HeroBrandBanner';
import FeaturedDrop from '../components/products/FeaturedDrop';
import HomeDropStatus from '../components/home/HomeDropStatus';
import BrandManifesto from '../components/editorial/BrandManifesto';
import HomeComparison from '../components/home/HomeComparison';
import HomeUGC from '../components/home/HomeUGC';
import HomeReviews from '../components/home/HomeReviews';
import HomeFAQ from '../components/home/HomeFAQ';
import HomeStory from '../components/home/HomeStory';
import { commerce } from '../lib/commerce';

export const metadata: Metadata = {
  title: {
    absolute: 'BEYOND HUMANS | Beyond Ordinary Beyond Limits',
  },
  description:
    'BEYOND HUMANS, an independent & home grown streetwear label creating heavyweight garments beyond conventional fashion. Explore a new perspective on modern clothing.',
  alternates: {
    canonical: 'https://beyondhumansshop.com/',
  },
  openGraph: {
    title: 'BEYOND HUMANS | Beyond Ordinary Beyond Limits',
    description:
      'BEYOND HUMANS, an independent & home grown streetwear label creating heavyweight garments beyond conventional fashion. Explore a new perspective on modern clothing.',
    url: 'https://beyondhumansshop.com/',
    type: 'website',
  },
};

export default async function HomePage() {
  const products = await commerce.getProducts({ limit: 12 });

  return (
    <div className="w-full bg-white">
      {/* Editorial Brand Hero Banner */}
      <HeroBrandBanner />

      {/* Curated Drop Catalog Grid */}
      <FeaturedDrop products={products} />

      {/* Kolossal Collection Capsule Allocation Telemetry */}
      <HomeDropStatus dropName="KOLOSSAL COLLECTION" totalUnits={380} claimedUnits={222} />

      {/* Brand Manifesto Editorial */}
      <BrandManifesto />

      {/* Technical Material & Fabric Comparison Benchmark */}
      <HomeComparison />

      {/* Community UGC Reels (9:16 Video Showcase) */}
      <HomeUGC />

      {/* Verified Patron Google Reviews */}
      <HomeReviews />

      {/* Curated Editorial FAQs */}
      <HomeFAQ />

      {/* Our Story & Workshop Origins Finale */}
      <HomeStory />
    </div>
  );
}
