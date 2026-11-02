# Graph Report - kolossal  (2026-11-02)

## Corpus Check
- 123 files · ~64,444 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 756 nodes · 973 edges · 69 communities (45 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d0c33ac`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- commerce/index.ts
- Commerce Adapter & Cart State
- backend/package.json
- devDependencies
- Product Search & Pricing Helpers
- compilerOptions
- Indian Localization & Courier Standards
- Medusa Admin & Core Dependencies
- dependencies
- compilerOptions
- compilerOptions
- Turborepo Pipeline Configuration
- apps/backend/package.json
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
- NavBrand3DIntro.tsx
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
- devDependencies
- backend/AGENTS.md
- Beyond Humans — MedusaJS v2 Backend Setup Guide
- Custom Module
- Medusa DTC Starter
- apps/backend/README.md
- Custom API Routes
- Admin Customizations
- Custom subscribers
- Custom Workflows
- AGENTS.md
- i18n/README.md
- jobs/README.md
- links/README.md

## God Nodes (most connected - your core abstractions)
1. `.next/**` - 22 edges
2. `Cart` - 20 edges
3. `compilerOptions` - 19 edges
4. `Product` - 19 edges
5. `LocalizedClientLink()` - 18 edges
6. `compilerOptions` - 16 edges
7. `compilerOptions` - 16 edges
8. `CommerceAdapter` - 14 edges
9. `useCart()` - 13 edges
10. `MedusaCommerceAdapter` - 13 edges

## Surprising Connections (you probably didn't know these)
- `CollectionsProductGridProps` --references--> `Product`  [EXTRACTED]
  src/components/products/CollectionsProductGrid.tsx → src/lib/commerce/types.ts
- `IndianCourierDispatchWidget()` --calls--> `isValidPinCode()`  [EXTRACTED]
  backend/apps/backend/src/admin/widgets/indian-courier-dispatch-widget.tsx → backend/apps/backend/src/admin/utils/india-standards.ts
- `ProductDetailViewProps` --references--> `Product`  [EXTRACTED]
  src/components/products/ProductDetailView.tsx → src/lib/commerce/types.ts
- `IndianCustomerComplianceWidget()` --calls--> `resolveGstState()`  [EXTRACTED]
  backend/apps/backend/src/admin/widgets/indian-customer-compliance-widget.tsx → backend/apps/backend/src/admin/utils/india-standards.ts
- `IndianOrderGstWidget()` --calls--> `resolveGstState()`  [EXTRACTED]
  backend/apps/backend/src/admin/widgets/indian-order-gst-widget.tsx → backend/apps/backend/src/admin/utils/india-standards.ts

## Import Cycles
- None detected.

## Communities (69 total, 24 thin omitted)

### Community 0 - "commerce/index.ts"
Cohesion: 0.06
Nodes (35): CartPage(), CheckoutPage(), COUNTRY_CODE_MAP, COLLECTION_INFO, CollectionPage(), CollectionPageProps, generateMetadata(), resolveCollectionInfo() (+27 more)

### Community 1 - "Commerce Adapter & Cart State"
Cohesion: 0.10
Nodes (15): ProductDetailViewProps, CartContextType, MedusaCommerceAdapter, memoryCart, MockCommerceAdapter, recalculateCart(), MOCK_PRODUCTS, ShopifyCommerceAdapter (+7 more)

### Community 2 - "backend/package.json"
Cohesion: 0.04
Nodes (44): ajv, devDependencies, ajv, eslint, jiti, @medusajs/eslint-plugin, prettier, react (+36 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (31): devDependencies, jest, @medusajs/test-utils, prop-types, react, react-dom, @swc/core, @swc/jest (+23 more)

### Community 4 - "Product Search & Pricing Helpers"
Cohesion: 0.08
Nodes (31): ProductOptionRow, toOptionValues(), loadPricing(), OnSaleFieldName, PRICE_CURRENCIES, PRICE_GRAPH_FIELDS, PriceCurrency, PricedVariant (+23 more)

### Community 5 - "compilerOptions"
Cohesion: 0.06
Nodes (31): compilerOptions, checkJs, declaration, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, inlineSourceMap (+23 more)

### Community 6 - "Indian Localization & Courier Standards"
Cohesion: 0.10
Nodes (27): CourierPartner, formatIndianPhone(), formatINR(), INDIAN_COURIERS, INDIAN_STATES, IndianState, isValidGstin(), isValidPan() (+19 more)

### Community 7 - "Medusa Admin & Core Dependencies"
Cohesion: 0.06
Nodes (31): dependencies, @medusajs/admin-sdk, @medusajs/admin-shared, @medusajs/caching, @medusajs/cli, @medusajs/dashboard, @medusajs/draft-order, @medusajs/framework (+23 more)

### Community 8 - "dependencies"
Cohesion: 0.10
Nodes (21): clsx, lucide-react, @medusajs/js-sdk, next, dependencies, clsx, lucide-react, @medusajs/js-sdk (+13 more)

### Community 9 - "compilerOptions"
Cohesion: 0.06
Nodes (31): backend, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, ./src/modules/*, **/*.ts (+23 more)

### Community 10 - "compilerOptions"
Cohesion: 0.09
Nodes (22): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+14 more)

### Community 11 - "Turborepo Pipeline Configuration"
Cohesion: 0.11
Nodes (18): dependsOn, outputs, cache, persistent, outputs, $schema, outputs, dependsOn (+10 more)

### Community 12 - "apps/backend/package.json"
Cohesion: 0.08
Nodes (23): author, description, engines, node, keywords, license, name, packageManager (+15 more)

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

### Community 30 - "NavBrand3DIntro.tsx"
Cohesion: 0.43
Nodes (6): NavBrand3DIntro, createBShape(), easeInOutCubic(), easeOutBack(), NavBrand3DIntro(), NavBrand3DIntroProps

### Community 54 - "devDependencies"
Cohesion: 0.07
Nodes (29): concurrently, eslint-config-next, devDependencies, concurrently, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss (+21 more)

### Community 55 - "backend/AGENTS.md"
Cohesion: 0.11
Nodes (14): Build, Code Style, Commands, Common Mistakes, Conventions, Database, Development, Directory Structure (+6 more)

### Community 56 - "Beyond Humans — MedusaJS v2 Backend Setup Guide"
Cohesion: 0.12
Nodes (14): 1. Quick Architecture Overview, 2. Booting a Medusa v2 Backend, 3. Creating a Publishable API Key, 4. Configuring CORS in Medusa Backend, 5. Connecting the Storefront, 6. Verifying In Medusa Admin, Beyond Humans — MedusaJS v2 Backend Setup Guide, 1. Install Dependencies (+6 more)

### Community 57 - "Custom Module"
Cohesion: 0.25
Nodes (7): 1. Create a Data Model, 2. Create a Service, 3. Export Module Definition, 4. Add Module to Medusa's Configurations, 5. Generate and Run Migrations, Custom Module, Use Module

### Community 58 - "Medusa DTC Starter"
Cohesion: 0.25
Nodes (7): Configuration, Deploy with Medusa Cloud, Features, Getting Started, Local Installation, Medusa DTC Starter, Resources

### Community 59 - "apps/backend/README.md"
Cohesion: 0.33
Nodes (5): Community & Contributions, Compatibility, Getting Started, Other channels, What is Medusa

### Community 60 - "Custom API Routes"
Cohesion: 0.33
Nodes (5): Custom API Routes, Middleware, Parameters, Supported HTTP methods, Using the container

## Knowledge Gaps
- **339 isolated node(s):** `{ MetadataStorage }`, `{ loadEnv }`, `name`, `version`, `description` (+334 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `.next/**` connect `Next.js Configuration & Lookbook Page` to `commerce/index.ts`, `Garment Care & Maintenance Page`, `Privacy Policy Legal Page`, `Shipping & Duties Information Page`, `Sustainability & Circularity Page`, `Terms & Conditions Page`, `Turborepo Pipeline Configuration`, `About & Accessibility Content Pages`, `Interactive Size Guide Matrix`, `FAQ Accordion & Help Center`, `Contact & Inquiries View`, `Order Tracking & Status Form`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `outputs` connect `Turborepo Pipeline Configuration` to `Next.js Configuration & Lookbook Page`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `{ MetadataStorage }`, `{ loadEnv }`, `name` to the rest of the system?**
  _339 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `commerce/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06240084611316764 - nodes in this community are weakly interconnected._
- **Should `Commerce Adapter & Cart State` be split into smaller, more focused modules?**
  _Cohesion score 0.0996078431372549 - nodes in this community are weakly interconnected._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._