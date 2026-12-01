import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { CATEGORIES } from "@/data/calculators/categories";
import {
  ALL_CALCULATORS,
  getCalculatorsByCategory,
  getPopularCalculators,
  getRecentlyAddedCalculators,
} from "@/data/calculators";
import { ALL_GUIDES } from "@/data/guides";
import { buildMetadata } from "@/lib/seo";
import { SearchBar } from "@/components/navigation/SearchBar";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { FAQAccordion } from "@/components/common/FAQAccordion";
import { AdSlot } from "@/components/common/AdSlot";
import { RecentAndFavorites } from "@/components/homepage/RecentAndFavorites";

export const metadata = buildMetadata({
  title: "Smart Construction Calculators & Material Estimators | BuildCalc Pro",
  description:
    "Calculate construction materials, estimate project costs and plan building projects with 150+ free professional construction calculators.",
  path: "/",
});

const POPULAR_QUESTIONS = [
  {
    question: "How much concrete do I need for a 10×12 ft slab at 4 inches thick?",
    href: "/tools/concrete-slab-calculator",
    answerPreview: "10 × 12 × (4/12) = 40 cu ft = 1.48 cu yd net (1.63 cu yd with 10% waste).",
  },
  {
    question: "How many bricks do I need for a 10 m² wall?",
    href: "/tools/brick-calculator",
    answerPreview: "Approx. 500–600 standard modular bricks for a half-brick wall depending on regional size.",
  },
  {
    question: "How much paint is needed for a 4×5 m room?",
    href: "/tools/paint-calculator",
    answerPreview: "Around 9–11 litres (2.4–2.9 US gal) for 2 coats after deducting 1 door & 2 windows.",
  },
  {
    question: "How much gravel is needed for a driveway?",
    href: "/tools/gravel-driveway-calculator",
    answerPreview: "Multiply driveway L × W × compacted depth (typically 100–150 mm) plus 10%–15% compaction.",
  },
];

const HOME_FAQS = [
  {
    question: "Are all construction calculations performed locally in my browser?",
    answer:
      "Yes. Every calculator and the Project Estimator run 100% client-side in JavaScript/TypeScript. Your dimensions, custom material prices, and saved projects stay in your browser's localStorage and are never uploaded to a server.",
  },
  {
    question: "Can I switch between metric (m, mm, m³) and imperial (ft, in, cu yd) units?",
    answer:
      "Yes. Every measurement field includes an inline unit selector, and the header region selector switches regional presets (USA, UK, India, Canada, Australia) including cement bag weights and currency symbols.",
  },
  {
    question: "Are hardcoded market prices used for cost estimates?",
    answer:
      "No. Construction material and labour prices vary widely by city and supplier. All cost fields are optional and user-entered so your estimates reflect real local quotes.",
  },
  {
    question: "Can these estimates replace a licensed civil, structural, electrical, or plumbing engineer?",
    answer:
      "No. BuildCalc Pro is a material takeoff and planning utility. Structural reinforcement, concrete mix designs, electrical conductor sizing, and plumbing hydraulics must always be verified by licensed professionals against local building codes.",
  },
];

export default function HomePage() {
  const popular = getPopularCalculators();
  const recentlyAdded = getRecentlyAddedCalculators();

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50/70 py-14 sm:py-20 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              <Calculator className="h-3.5 w-3.5" />
              {ALL_CALCULATORS.length} Free Browser-Based Engineering &amp; Material Tools
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
              Smart Construction Calculators &amp; Material Estimators
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Calculate construction materials, estimate project costs and plan building projects with free professional construction tools.
            </p>

            <div className="mx-auto mt-8 max-w-2xl">
              <SearchBar />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/project-estimator"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Launch Project Estimator
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Browse All {ALL_CALCULATORS.length} Tools
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Local User Recent & Favorites */}
      <RecentAndFavorites />

      {/* Popular Calculators */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Popular Calculators
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Most-used material takeoffs for slabs, brickwork, rebar, tiles, paint, roofing, and budgets.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            View all calculators <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((tool) => {
            const cat = CATEGORIES.find((c) => c.slug === tool.category);
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="card-surface group flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-card-hover dark:hover:border-blue-700"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <CategoryIcon name={cat?.iconName ?? "Box"} className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {cat?.shortName}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.intro}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Open calculator <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Browse Categories */}
      <section className="section-subtle border-y border-slate-200 py-12 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Browse Construction Categories
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                11 specialized trade categories spanning structural, masonry, finishes, MEP, and outdoor works.
              </p>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              All 11 categories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const count = getCalculatorsByCategory(cat.slug).length;
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="card-surface group flex items-start gap-4 p-5 transition hover:border-blue-300 hover:shadow-card-hover dark:hover:border-blue-700"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white dark:bg-slate-800 dark:text-blue-400">
                    <CategoryIcon name={cat.iconName} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {cat.name}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {count}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* AdSense-Ready Placement */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <AdSlot variant="banner" label="Sponsored" />
      </div>

      {/* Recently Added Tools & Popular Calculations */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Recently Added Tools
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Specialized estimators built for modern construction workflows.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {recentlyAdded.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="card-surface flex items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-300 hover:text-blue-600 dark:text-slate-100 dark:hover:border-blue-700"
                >
                  <span className="truncate">{tool.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Popular Construction Calculations
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Quick answers to common jobsite material questions.
            </p>
            <div className="mt-4 space-y-3">
              {POPULAR_QUESTIONS.map((q) => (
                <Link
                  key={q.question}
                  href={q.href}
                  className="card-surface block p-4 transition hover:border-blue-300 dark:hover:border-blue-700"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {q.question}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {q.answerPreview}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Use Our Platform & How It Works */}
      <section className="section-subtle border-y border-slate-200 py-12 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Why Civil Engineers, Contractors &amp; Homeowners Use BuildCalc Pro
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sliders,
                title: "Configurable Assumptions",
                desc: "Edit mix ratios, bulk densities, bag weights, joint widths, and waste percentages instead of relying on hidden magic numbers.",
              },
              {
                icon: Layers,
                title: "Multi-Unit & Regional",
                desc: "Mix feet, inches, meters, and millimeters in the same form, or switch between US, UK, India, Canada, and Australia presets.",
              },
              {
                icon: FileSpreadsheet,
                title: "PDF, CSV & Printable BOQ",
                desc: "Export clean PDF reports, CSV material spreadsheets, and printable summaries directly in your browser.",
              },
              {
                icon: ShieldCheck,
                title: "100% Private Client-Side",
                desc: "Zero account required, zero backend tracking of your project bids, and optional local browser persistence.",
              },
            ].map((item) => (
              <div key={item.title} className="card-surface p-5">
                <item.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* How It Works */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800/70">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">How It Works</h3>
            <div className="mt-4 grid gap-6 md:grid-cols-3">
              {[
                { step: "01", title: "Choose Tool & Region", desc: "Pick your calculator or the Project Estimator and set your preferred measurement units or region preset." },
                { step: "02", title: "Enter Dimensions & Waste", desc: "Input dimensions, deduct openings, adjust material assumptions, and optionally add local supplier prices." },
                { step: "03", title: "Verify Formula & Export", desc: "Inspect the step-by-step formula breakdown, SVG diagram, and download a PDF or CSV report." },
              ].map((s) => (
                <div key={s.step} className="flex gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                    {s.step}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{s.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Educational Construction Guides */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Educational Construction Guides
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Practical walkthroughs explaining formulas, waste factors, and jobsite estimation methods.
            </p>
          </div>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            All {ALL_GUIDES.length} guides <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_GUIDES.slice(0, 6).map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="card-surface group flex flex-col justify-between p-5 transition hover:border-blue-300 dark:hover:border-blue-700"
            >
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  <span>{guide.readTimeMinutes} min read</span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  {guide.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {guide.summary}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Read guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="section-subtle border-t border-slate-200 py-12 dark:border-slate-800">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <FAQAccordion items={HOME_FAQS} />
        </div>
      </section>
    </div>
  );
}
