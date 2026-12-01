# BuildCalc Pro — Construction Calculators & Project Estimator

A complete, browser-based construction toolkit built with **Next.js App Router**, **TypeScript (strict mode)**, **Tailwind CSS**, and **Lucide React**. Every calculation runs 100% client-side with zero backend, zero database, and zero external calculation APIs.

## Key Features

- **153 Working Construction Calculators** across 11 categories:
  - Concrete (18 tools)
  - Brick & Masonry (14 tools)
  - Cement, Sand & Aggregate (15 tools)
  - Flooring & Tiling (14 tools)
  - Paint & Wall Covering (12 tools)
  - Roofing (11 tools)
  - Steel & Rebar (14 tools including `/tools/rebar-calculator`)
  - Landscaping & Outdoor (13 tools)
  - Electrical (10 tools)
  - Plumbing & Hydraulics (11 tools including `/tools/water-tank-calculator`)
  - General Construction & Cost (21 tools including `/tools/construction-cost-calculator`)
- **Flagship Project Estimator Workspace (`/project-estimator`)**:
  - Multi-trade material BOQ (concrete, cement, sand, aggregate, masonry, steel, flooring, paint, roofing, labour).
  - Local `localStorage` project saving and side-by-side estimate comparison.
  - Downloadable PDF reports (`jsPDF`), CSV spreadsheets, and print-ready styles.
- **Multi-Unit & Regional Presets**:
  - Inline metric/imperial unit selectors (`mm`, `cm`, `m`, `in`, `ft`, `yd`, `m³`, `cu yd`, `cu ft`, `L`).
  - Region presets for **USA, UK, India, Canada, and Australia**.
- **SEO & Educational Guides**:
  - 20 original construction estimation guides (`/guides/[slug]`) linked to calculators.
  - Dynamic `sitemap.xml`, `robots.txt`, Open Graph, Twitter cards, BreadcrumbList, WebApplication, and Article JSON-LD structured data.
- **Privacy & Legal Pages**:
  - `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, plus CLS-safe AdSense placeholder slots.

## Scripts

```bash
pnpm dev        # Start development server
pnpm test       # Run Vitest unit & catalog tests
pnpm typecheck  # TypeScript strict mode check
pnpm lint       # ESLint check
pnpm build      # Production static/SSG build
```

## Disclaimer

All calculators and project estimates are for preliminary planning and educational use only. They do not substitute for certified structural, civil, electrical, or hydraulic engineering design or local building code compliance.
