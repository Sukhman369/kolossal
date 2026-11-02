# Graph Report - kolossal  (2026-11-02)

## Corpus Check
- 107 files · ~45,000 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 666 nodes · 907 edges · 54 communities (37 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Storefront Cart & Checkout Pages
- Commerce Adapter & Cart State
- Backend Monorepo Dependencies
- Medusa Backend Dev Dependencies
- Product Search & Pricing Helpers
- Backend TypeScript & ESLint Config
- Indian Localization & Courier Standards
- Medusa Admin & Core Dependencies
- Storefront UI & Next.js Core Packages
- TypeScript Type Declarations & References
- Admin Dashboard TypeScript Config
- Turborepo Pipeline Configuration
- Medusa App Package Definition
- About & Accessibility Content Pages
- PDF Invoice Generation (Admin & Store)
- Product Catalog Demo Seeding
- Next.js Configuration & Lookbook Page
- Coming Soon 3D Experience
- Interactive Size Guide Matrix
- Homepage 3D Hero Scene
- Coming Soon Lead Capture API
- Creators & Affiliates Application Page
- FAQ Accordion & Help Center
- Medusa Admin Creators API Route
- Storefront Creators API Route
- Early Access Waitlist API Route
- Medusa Admin 3D Login Branding
- Medusa Admin Creators Dashboard Extension
- Contact & Inquiries View
- Order Tracking & Status Form
- 3D Brand Logo Navigation Intro
- Shopify Customer Sync Legacy Utilities
- Admin Order Invoice Widget
- Admin India Standards Widget
- Admin Login Footer Widget
- Early Access Waitlist Page
- Garment Care & Maintenance Page
- Privacy Policy Legal Page
- Shipping & Duties Information Page
- Sustainability & Circularity Page
- Terms & Conditions Page
- Backend Integration Test Setup
- Jest Testing Environment Config
- PostCSS & Tailwind Styling Config

## God Nodes (most connected - your core abstractions)
1. `.next/**` - 22 edges
2. `Cart` - 20 edges
3. `Product` - 19 edges
4. `compilerOptions` - 19 edges
5. `LocalizedClientLink()` - 18 edges
6. `compilerOptions` - 16 edges
7. `compilerOptions` - 16 edges
8. `CommerceAdapter` - 14 edges
9. `MedusaCommerceAdapter` - 13 edges
10. `useCart()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `exclude` --extends--> `node_modules`  [EXTRACTED]
  backend/apps/backend/tsconfig.json → tsconfig.json
- `CollectionsProductGridProps` --references--> `Product`  [EXTRACTED]
  src/components/products/CollectionsProductGrid.tsx → src/lib/commerce/types.ts
- `lib` --extends--> `dom.iterable`  [EXTRACTED]
  backend/apps/backend/src/admin/tsconfig.json → tsconfig.json
- `ProductDetailViewProps` --references--> `Product`  [EXTRACTED]
  src/components/products/ProductDetailView.tsx → src/lib/commerce/types.ts
- `IndianCourierDispatchWidget()` --calls--> `isValidPinCode()`  [EXTRACTED]
  backend/apps/backend/src/admin/widgets/indian-courier-dispatch-widget.tsx → backend/apps/backend/src/admin/utils/india-standards.ts

## Import Cycles
- None detected.

## Communities (54 total, 17 thin omitted)

### Community 0 - "Storefront Cart & Checkout Pages"
Cohesion: 0.06
Nodes (36): CartPage(), CheckoutPage(), COUNTRY_CODE_MAP, COLLECTION_INFO, CollectionPage(), CollectionPageProps, generateMetadata(), resolveCollectionInfo() (+28 more)

### Community 1 - "Commerce Adapter & Cart State"
Cohesion: 0.10
Nodes (15): ProductDetailViewProps, CartContextType, MedusaCommerceAdapter, memoryCart, MockCommerceAdapter, recalculateCart(), MOCK_PRODUCTS, ShopifyCommerceAdapter (+7 more)

### Community 2 - "Backend Monorepo Dependencies"
Cohesion: 0.04
Nodes (47): ajv, react-dom, devDependencies, ajv, eslint, jiti, @medusajs/eslint-plugin, prettier (+39 more)

### Community 3 - "Medusa Backend Dev Dependencies"
Cohesion: 0.04
Nodes (48): devDependencies, jest, @medusajs/test-utils, prop-types, react, @swc/core, @swc/jest, ts-node (+40 more)

### Community 4 - "Product Search & Pricing Helpers"
Cohesion: 0.08
Nodes (31): ProductOptionRow, toOptionValues(), loadPricing(), OnSaleFieldName, PRICE_CURRENCIES, PRICE_GRAPH_FIELDS, PriceCurrency, PricedVariant (+23 more)

### Community 5 - "Backend TypeScript & ESLint Config"
Cohesion: 0.06
Nodes (30): compilerOptions, checkJs, declaration, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, inlineSourceMap (+22 more)

### Community 6 - "Indian Localization & Courier Standards"
Cohesion: 0.10
Nodes (27): CourierPartner, formatIndianPhone(), formatINR(), INDIAN_COURIERS, INDIAN_STATES, IndianState, isValidGstin(), isValidPan() (+19 more)

### Community 7 - "Medusa Admin & Core Dependencies"
Cohesion: 0.06
Nodes (31): dependencies, @medusajs/admin-sdk, @medusajs/admin-shared, @medusajs/caching, @medusajs/cli, @medusajs/dashboard, @medusajs/draft-order, @medusajs/framework (+23 more)

### Community 8 - "Storefront UI & Next.js Core Packages"
Cohesion: 0.07
Nodes (29): clsx, lucide-react, @medusajs/js-sdk, next, dependencies, clsx, lucide-react, @medusajs/js-sdk (+21 more)

### Community 9 - "TypeScript Type Declarations & References"
Cohesion: 0.07
Nodes (27): backend, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, ./src/modules/*, **/*.ts, **/*.tsx (+19 more)

### Community 10 - "Admin Dashboard TypeScript Config"
Cohesion: 0.08
Nodes (25): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+17 more)

### Community 11 - "Turborepo Pipeline Configuration"
Cohesion: 0.11
Nodes (18): dependsOn, outputs, cache, persistent, outputs, $schema, outputs, dependsOn (+10 more)

### Community 12 - "Medusa App Package Definition"
Cohesion: 0.12
Nodes (16): author, description, engines, node, license, name, packageManager, scripts (+8 more)

### Community 13 - "About & Accessibility Content Pages"
Cohesion: 0.19
Nodes (5): metadata, metadata, metadata, metadata, LocalizedClientLink()

### Community 14 - "PDF Invoice Generation (Admin & Store)"
Cohesion: 0.40
Nodes (8): GET(), GET(), formatCurrency(), generateInvoicePdfBuffer(), getSampleInvoiceData(), InvoiceLineItem, InvoiceOrderData, resolveHsnCode()

### Community 15 - "Product Catalog Demo Seeding"
Cohesion: 0.20
Nodes (10): ADJECTIVES, COLLECTIONS, EXTRA_OPTIONS, IMAGES, makeRandom(), MATERIALS, seedDemoProducts(), SharedOption (+2 more)

### Community 16 - "Next.js Configuration & Lookbook Page"
Cohesion: 0.20
Nodes (3): nextConfig, .next/**, metadata

### Community 18 - "Interactive Size Guide Matrix"
Cohesion: 0.25
Nodes (6): metadata, CATEGORIES, CategoryData, SizeGuideMatrix(), SizeMeasurement, Unit

### Community 20 - "Coming Soon Lead Capture API"
Cohesion: 0.36
Nodes (7): DATA_DIR, DATA_FILE, GET(), getSubscribers(), POST(), saveSubscribers(), SubscriberRecord

### Community 22 - "FAQ Accordion & Help Center"
Cohesion: 0.29
Nodes (5): metadata, CATEGORIES, FAQ_DATA, FAQAccordion(), FAQItem

### Community 23 - "Medusa Admin Creators API Route"
Cohesion: 0.62
Nodes (6): DELETE(), GET(), getApplications(), POST(), resolveDataFilePath(), saveApplications()

### Community 24 - "Storefront Creators API Route"
Cohesion: 0.38
Nodes (6): CreatorApplicationParams, DATA_DIR, DATA_FILE, getApplications(), POST(), saveApplications()

### Community 25 - "Early Access Waitlist API Route"
Cohesion: 0.38
Nodes (6): DATA_DIR, DATA_FILE, EarlySubscriber, getSubscribers(), POST(), saveSubscribers()

### Community 27 - "Medusa Admin Creators Dashboard Extension"
Cohesion: 0.40
Nodes (3): sdk, config, CreatorApplication

### Community 28 - "Contact & Inquiries View"
Cohesion: 0.40
Nodes (3): metadata, ContactView(), INQUIRY_TOPICS

### Community 29 - "Order Tracking & Status Form"
Cohesion: 0.40
Nodes (3): metadata, OrderTrackerForm(), TrackingResult

### Community 30 - "3D Brand Logo Navigation Intro"
Cohesion: 0.53
Nodes (5): createBShape(), easeInOutCubic(), easeOutBack(), NavBrand3DIntro(), NavBrand3DIntroProps

## Knowledge Gaps
- **270 isolated node(s):** `CollectionPageProps`, `ProductPageProps`, `SortOption`, `Money`, `ProductImage` (+265 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `.next/**` connect `Next.js Configuration & Lookbook Page` to `Storefront Cart & Checkout Pages`, `Garment Care & Maintenance Page`, `Privacy Policy Legal Page`, `Shipping & Duties Information Page`, `Sustainability & Circularity Page`, `Terms & Conditions Page`, `Turborepo Pipeline Configuration`, `About & Accessibility Content Pages`, `Interactive Size Guide Matrix`, `FAQ Accordion & Help Center`, `Contact & Inquiries View`, `Order Tracking & Status Form`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Medusa Backend Dev Dependencies` to `Backend Monorepo Dependencies`, `Medusa App Package Definition`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `CollectionPageProps`, `ProductPageProps`, `SortOption` to the rest of the system?**
  _270 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Storefront Cart & Checkout Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.06093189964157706 - nodes in this community are weakly interconnected._
- **Should `Commerce Adapter & Cart State` be split into smaller, more focused modules?**
  _Cohesion score 0.0996078431372549 - nodes in this community are weakly interconnected._
- **Should `Backend Monorepo Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `Medusa Backend Dev Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.044326241134751775 - nodes in this community are weakly interconnected._