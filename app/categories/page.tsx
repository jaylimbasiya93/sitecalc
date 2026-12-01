import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/calculators/categories";
import { getCalculatorsByCategory } from "@/data/calculators";
import { buildMetadata } from "@/lib/seo";
import { CategoryIcon } from "@/components/common/CategoryIcon";

export const metadata = buildMetadata({
  title: "Construction Calculator Categories | BuildCalc Pro",
  description:
    "Browse 11 construction calculator categories including concrete, masonry, cement & aggregates, flooring, painting, roofing, steel, landscaping, electrical, and plumbing.",
  path: "/categories",
});

export default function CategoriesIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Construction Calculator Categories
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
        Select a trade category to view all specialized calculators, formulas, and estimation tools.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const count = getCalculatorsByCategory(cat.slug).length;
          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="card-surface group flex flex-col justify-between p-6 transition hover:border-blue-300 hover:shadow-card-hover dark:hover:border-blue-700"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <CategoryIcon name={cat.iconName} className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {count} tools
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  {cat.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {cat.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Explore {cat.shortName} tools <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
