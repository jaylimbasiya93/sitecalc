import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/calculators/categories";
import { ALL_CALCULATORS, getCalculatorsByCategory } from "@/data/calculators";
import { buildMetadata } from "@/lib/seo";
import { SearchBar } from "@/components/navigation/SearchBar";
import { CategoryIcon } from "@/components/common/CategoryIcon";

export const metadata = buildMetadata({
  title: `All ${ALL_CALCULATORS.length} Construction Calculators & Estimators | BuildCalc Pro`,
  description:
    "Complete directory of 150+ browser-based construction calculators covering concrete, masonry, cement, flooring, paint, roofing, steel, landscaping, electrical, and plumbing.",
  path: "/tools",
});

export default function AllToolsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Complete Construction Calculator Directory ({ALL_CALCULATORS.length} Tools)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Every calculator below runs live in your browser with multi-unit conversion, waste allowances, formula breakdowns, and PDF/CSV export.
        </p>
        <div className="mt-5">
          <SearchBar />
        </div>
      </div>

      <div className="mt-10 space-y-10">
        {CATEGORIES.map((cat) => {
          const tools = getCalculatorsByCategory(cat.slug);
          return (
            <section key={cat.slug} id={cat.slug}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <CategoryIcon name={cat.iconName} className="h-4 w-4" />
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {cat.name}{" "}
                    <span className="ml-1 font-mono text-xs font-medium text-slate-500">
                      ({tools.length})
                    </span>
                  </h2>
                </div>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Category overview <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="card-surface group flex items-center justify-between gap-3 px-4 py-3 transition hover:border-blue-300 dark:hover:border-blue-700"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                        {tool.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {tool.longTailKeyword}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
