import Link from "next/link";
import { Building2 } from "lucide-react";
import { CATEGORIES } from "@/data/calculators/categories";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 text-slate-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Building2 className="h-4 w-4" />
              </span>
              <span className="text-base font-bold">BuildCalc Pro</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free browser-based construction calculators, material estimators, and project planning utilities. All calculations run locally in your browser with zero data transmission.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Popular Calculators
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/tools/concrete-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Concrete Calculator</Link></li>
              <li><Link href="/tools/brick-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Brick Calculator</Link></li>
              <li><Link href="/tools/cement-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Cement Calculator</Link></li>
              <li><Link href="/tools/steel-weight-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Steel Weight Calculator</Link></li>
              <li><Link href="/tools/tile-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Tile Calculator</Link></li>
              <li><Link href="/tools/paint-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Paint Calculator</Link></li>
              <li><Link href="/tools/roofing-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Roofing Calculator</Link></li>
              <li><Link href="/tools/construction-cost-calculator" className="hover:text-blue-600 dark:hover:text-blue-400">Construction Cost Calculator</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Categories
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-600 dark:text-slate-400">
              {CATEGORIES.slice(0, 8).map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/categories/${cat.slug}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                    {cat.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Platform &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/project-estimator" className="font-medium text-blue-600 hover:underline dark:text-blue-400">Project Estimator Workspace</Link></li>
              <li><Link href="/guides" className="hover:text-blue-600 dark:hover:text-blue-400">Construction Guides</Link></li>
              <li><Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">Contact</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-blue-600 dark:hover:text-blue-400">Terms &amp; Conditions</Link></li>
              <li><Link href="/disclaimer" className="hover:text-blue-600 dark:hover:text-blue-400">Engineering Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} BuildCalc Pro. All calculations run client-side for planning estimation only.</p>
          <p>Not a substitute for certified structural, electrical, or hydraulic engineering design.</p>
        </div>
      </div>
    </footer>
  );
}
