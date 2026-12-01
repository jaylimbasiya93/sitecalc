import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { ALL_CALCULATORS, CALCULATOR_MAP, getCalculatorBySlug } from "@/data/calculators";
import { CATEGORY_MAP } from "@/data/calculators/categories";
import { getGuideBySlug } from "@/data/guides";
import { buildBreadcrumbSchema, buildMetadata, buildWebAppSchema } from "@/lib/seo";
import { CalculatorWorkspace } from "@/components/calculators/CalculatorWorkspace";
import { FAQAccordion } from "@/components/common/FAQAccordion";
import { AdSlot } from "@/components/common/AdSlot";

export async function generateStaticParams() {
  return ALL_CALCULATORS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getCalculatorBySlug(slug);
  if (!tool) return {};
  return buildMetadata({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: `/tools/${tool.slug}`,
  });
}

export default async function CalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getCalculatorBySlug(slug);
  if (!tool) notFound();

  const category = CATEGORY_MAP.get(tool.category);
  const relatedTools = tool.relatedSlugs
    .map((s) => CALCULATOR_MAP.get(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const relatedGuide = tool.relatedGuideSlug ? getGuideBySlug(tool.relatedGuideSlug) : undefined;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: category?.name ?? "Categories", url: `/categories/${tool.category}` },
    { name: tool.title, url: `/tools/${tool.slug}` },
  ]);

  const webAppSchema = buildWebAppSchema({
    name: tool.title,
    description: tool.seoDescription,
    url: `/tools/${tool.slug}`,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="no-print mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/categories/${tool.category}`} className="hover:text-blue-600 dark:hover:text-blue-400">
          {category?.name ?? tool.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{tool.title}</span>
      </nav>

      {/* H1 & Intro */}
      <div className="max-w-4xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {tool.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {tool.intro}
        </p>
      </div>

      {/* Ad Placement below calculator introduction (outside input/result areas) */}
      <div className="my-6">
        <AdSlot variant="banner" label="Advertisement" />
      </div>

      {/* Interactive Calculator Workspace */}
      <CalculatorWorkspace def={tool} />

      {/* Educational / SEO Content & Sidebar Ad */}
      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* How to Use */}
          <section className="card-surface p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              How to Use the {tool.title}
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tool.howToUse.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {/* Formula Explanation */}
          <section className="card-surface p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Formula &amp; Calculation Method
            </h2>
            <p className="mt-2 rounded-lg bg-slate-50 p-3.5 font-mono text-xs text-blue-700 dark:bg-slate-900 dark:text-blue-300">
              {tool.formulaSummary}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <strong>Assumptions &amp; Limitations:</strong> {tool.assumptionsNote}
            </p>
          </section>

          {/* Worked Example */}
          <section className="card-surface p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tool.example.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {tool.example.scenario}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/60">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Inputs</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {tool.example.inputsSummary.map((inp) => (
                    <li key={inp}>• {inp}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-emerald-50/70 p-4 dark:bg-emerald-950/30">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Result
                </p>
                <p className="mt-2 text-xs font-medium leading-relaxed text-slate-800 dark:text-slate-200">
                  {tool.example.resultSummary}
                </p>
              </div>
            </div>
          </section>

          {/* Ad Placement between long educational sections */}
          <AdSlot variant="inline" label="Advertisement" />

          {/* FAQs */}
          <section>
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <FAQAccordion items={tool.faqs} />
          </section>
        </div>

        {/* Sidebar: Related Tools, Guide & Desktop Ad Slot */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="hidden lg:block">
            <AdSlot variant="sidebar" label="Advertisement" />
          </div>

          {relatedTools.length > 0 && (
            <div className="card-surface p-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Related Calculators
              </h2>
              <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {relatedTools.map((rt) => (
                  <li key={rt.slug}>
                    <Link
                      href={`/tools/${rt.slug}`}
                      className="flex items-center justify-between py-2.5 text-xs font-semibold text-slate-700 transition hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
                    >
                      <span>{rt.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedGuide && (
            <div className="card-surface p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <BookOpen className="h-4 w-4" />
                <span>Related Guide</span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                {relatedGuide.title}
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                {relatedGuide.summary}
              </p>
              <Link
                href={`/guides/${relatedGuide.slug}`}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Read step-by-step guide <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <div className="card-surface bg-blue-50/50 p-5 dark:bg-blue-950/20">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Estimating a Whole Building?
            </h3>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              Combine concrete, masonry, steel, tiles, paint, roofing, and labour in one exportable Bill of Quantities.
            </p>
            <Link
              href="/project-estimator"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Open Project Estimator <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      </div>

      {/* Bottom Ad Slot */}
      <div className="mt-10">
        <AdSlot variant="banner" label="Advertisement" />
      </div>
    </div>
  );
}
