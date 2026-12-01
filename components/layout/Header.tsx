"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { REGION_LIST } from "@/data/units/presets";
import { useToolkit } from "@/hooks/useToolkitContext";
import { SearchBar } from "@/components/navigation/SearchBar";
import type { RegionCode } from "@/types";

export function Header() {
  const { region, setRegion, theme, toggleTheme } = useToolkit();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 text-slate-900 dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight">BuildCalc Pro</span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Engineering Toolkit
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            <Link
              href="/tools"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              All Tools
            </Link>
            <Link
              href="/categories"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              Categories
            </Link>
            <Link
              href="/project-estimator"
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
            >
              Project Estimator
            </Link>
            <Link
              href="/guides"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              Guides
            </Link>
          </nav>
        </div>

        <div className="hidden max-w-xs flex-1 md:block lg:max-w-sm">
          <SearchBar compact placeholder="Search calculators..." />
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="region-selector">
            Regional unit preset
          </label>
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800">
            <Globe className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <select
              id="region-selector"
              value={region}
              onChange={(e) => setRegion(e.target.value as RegionCode)}
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none dark:text-slate-200"
              title="Region preset (units, bag sizes, currency)"
            >
              {REGION_LIST.map((r) => (
                <option key={r.code} value={r.code} className="bg-white text-slate-900 dark:bg-slate-800 dark:text-white">
                  {r.code} ({r.currencySymbol})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 md:hidden">
            <SearchBar compact placeholder="Search calculators..." />
          </div>
          <nav className="grid gap-1.5" aria-label="Mobile navigation">
            <Link
              href="/tools"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              All Calculators (150+)
            </Link>
            <Link
              href="/categories"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Browse Categories
            </Link>
            <Link
              href="/project-estimator"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
            >
              Project Estimator Workspace
            </Link>
            <Link
              href="/guides"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Educational Guides
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
