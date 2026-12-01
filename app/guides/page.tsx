import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { ALL_GUIDES } from "@/data/guides";
import { CATEGORY_MAP } from "@/data/calculators/categories";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Construction Material Estimation Guides & Formulas | BuildCalc Pro",
  description:
    "20 original educational construction guides covering concrete volume, bricks, cement bags, sand, tiles, paint, roof area, steel weight, rebar, stairs, and budgets.",
  path: "/guides",
});

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Educational Construction Guides ({ALL_GUIDES.length} Articles)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Step-by-step engineering formulas, material density assumptions, and jobsite waste allowances linked directly to interactive calculators.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_GUIDES.map((guide) => {
          const cat = CATEGORY_MAP.get(guide.category);
          return (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="card-surface group flex flex-col justify-between p-6 transition hover:border-blue-300 hover:shadow-card-hover dark:hover:border-blue-700"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <BookOpen className="h-3.5 w-3.5" />
                    {cat?.shortName}
                  </span>
                  <span className="text-slate-400">{guide.readTimeMinutes} min read</span>
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  {guide.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {guide.summary}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Read article <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
