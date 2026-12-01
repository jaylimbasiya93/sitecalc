"use client";

import Link from "next/link";
import { Clock, Star, ArrowRight } from "lucide-react";
import { useToolkit } from "@/hooks/useToolkitContext";
import { CALCULATOR_MAP } from "@/data/calculators";

export function RecentAndFavorites() {
  const { recentSlugs, favoriteSlugs } = useToolkit();

  const recentTools = recentSlugs
    .map((s) => CALCULATOR_MAP.get(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const favTools = favoriteSlugs
    .map((s) => CALCULATOR_MAP.get(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  if (recentTools.length === 0 && favTools.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-2">
        {favTools.length > 0 && (
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>Your Favourite Calculators</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {favTools.map((t) => (
                <Link
                  key={t.slug}
                  href={`/tools/${t.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span>{t.shortTitle}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {recentTools.length > 0 && (
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>Recently Used Calculators</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {recentTools.map((t) => (
                <Link
                  key={t.slug}
                  href={`/tools/${t.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span>{t.shortTitle}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
