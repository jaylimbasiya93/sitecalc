import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ALL_GUIDES, getGuideBySlug } from "@/data/guides";
import { CALCULATOR_MAP } from "@/data/calculators";
import { buildArticleSchema, buildBreadcrumbSchema, buildMetadata } from "@/lib/seo";
import { FAQAccordion } from "@/components/common/FAQAccordion";
import { AdSlot } from "@/components/common/AdSlot";

export async function generateStaticParams() {
  return ALL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return buildMetadata({
    title: guide.seoTitle,
    description: guide.seoDescription,
    path: `/guides/${guide.slug}`,
    type: "article",
  });
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const tools = guide.relatedCalculatorSlugs
    .map((s) => CALCULATOR_MAP.get(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Guides", url: "/guides" },
    { name: guide.title, url: `/guides/${guide.slug}` },
  ]);

  const articleSchema = buildArticleSchema({
    headline: guide.title,
    description: guide.seoDescription,
    url: `/guides/${guide.slug}`,
    dateModified: guide.updatedDate,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/guides" className="hover:text-blue-600">Guides</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{guide.title}</span>
      </nav>

      <article>
        <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>{guide.readTimeMinutes} min read</span>
            <span>·</span>
            <span>Updated {guide.updatedDate}</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {guide.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {guide.summary}
          </p>
        </header>

        <div className="my-6">
          <AdSlot variant="banner" label="Advertisement" />
        </div>

        <div className="space-y-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{sec.heading}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {sec.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {sec.bullets && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {sec.formulaBox && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-800 dark:bg-blue-950/30">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                    {sec.formulaBox.title}
                  </p>
                  <p className="mt-1.5 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    {sec.formulaBox.formula}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {sec.formulaBox.explanation}
                  </p>
                </div>
              )}
            </section>
          ))}
        </div>

        {tools.length > 0 && (
          <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-800/60">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Try the Interactive Calculators
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {tools.map((t) => (
                <Link
                  key={t.slug}
                  href={`/tools/${t.slug}`}
                  className="card-surface flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-600 dark:text-slate-100"
                >
                  <span>{t.title}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {guide.faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <FAQAccordion items={guide.faqs} />
          </section>
        )}
      </article>
    </div>
  );
}
