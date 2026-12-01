"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, X } from "lucide-react";
import { searchCalculators } from "@/data/calculators";
import { CATEGORY_MAP } from "@/data/calculators/categories";

export function SearchBar({
  placeholder = "Search 150+ construction calculators (e.g. concrete slab, brick, rebar, tile, voltage drop)...",
  compact = false,
}: {
  placeholder?: string;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => searchCalculators(query, 8), [query]);
  const showDropdown = focused && query.trim().length > 0;

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          placeholder={placeholder}
          aria-label="Search construction calculators"
          className={`w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 ${
            compact ? "py-2" : "py-3"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
          {results.length === 0 ? (
            <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
              No calculators matched &ldquo;{query}&rdquo;. Try{" "}
              <Link href="/tools" className="font-medium text-blue-600 underline dark:text-blue-400">
                browsing all tools
              </Link>
              .
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {results.map((tool) => {
                const cat = CATEGORY_MAP.get(tool.category);
                return (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-700/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {tool.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {cat?.shortName} · {tool.longTailKeyword}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
