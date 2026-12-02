import type { Metadata } from 'next';
import HeroBrandBanner from '../components/hero/HeroBrandBanner';
import FeaturedDrop from '../components/products/FeaturedDrop';
import HomeDropStatus from '../components/home/HomeDropStatus';
import HomeComparison from '../components/home/HomeComparison';
import HomeReviews from '../components/home/HomeReviews';
import HomeFAQ from '../components/home/HomeFAQ';
import HomeStory from '../components/home/HomeStory';
import { commerce } from '../lib/commerce';
import { getLiveBanners } from '../lib/banners/medusa-banners';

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

export const revalidate = 30;

export default async function HomePage() {
  const [products, banners] = await Promise.all([
    commerce.getProducts({ limit: 12 }),
    getLiveBanners(),
  ]);

  return (
    <div className="w-full bg-white">
      {/* Editorial Brand Hero Banner / Dynamic Admin Carousel */}
      <HeroBrandBanner banners={banners} />

      {/* Curated Drop Catalog Grid */}
      <FeaturedDrop products={products} />

      {/* Kolossal Collection Capsule Allocation Telemetry */}
      <HomeDropStatus dropName="KOLOSSAL COLLECTION" totalUnits={380} claimedUnits={222} />

      {/* Technical Material & Fabric Comparison Benchmark */}
      <HomeComparison />

      {/* Verified Patron Google Reviews */}
      <HomeReviews />

      {/* Curated Editorial FAQs */}
      <HomeFAQ />

      {/* Our Story & Workshop Origins Finale */}
      <HomeStory />
    </div>
  );
}
