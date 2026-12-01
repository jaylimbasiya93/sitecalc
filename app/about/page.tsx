import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { ALL_CALCULATORS } from "@/data/calculators";

export const metadata = buildMetadata({
  title: "About BuildCalc Pro — Construction Calculation Platform",
  description:
    "Learn about BuildCalc Pro, our browser-based construction calculators, transparent calculation assumptions, and privacy-first architecture.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        About BuildCalc Pro
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          BuildCalc Pro is a free, browser-based construction calculation and material estimation platform built for civil engineers, contractors, builders, architects, estimators, tradespeople, students, and homeowners.
        </p>
        <p>
          Across {ALL_CALCULATORS.length} specialized calculators and our multi-trade Project Estimator workspace, every computation runs directly inside your browser using TypeScript mathematical models. We separate calculation logic cleanly from UI components and expose every underlying formula, density assumption, mix ratio, and rounding rule so you can verify numbers instead of trusting black-box estimates.
        </p>
        <h2 className="pt-2 text-lg font-bold text-slate-900 dark:text-white">Core Engineering Principles</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>No hardcoded market prices:</strong> You enter local supplier quotes for concrete, cement, bricks, steel, paint, tiles, and labour.</li>
          <li><strong>Full metric &amp; imperial parity:</strong> Mix meters, millimeters, feet, inches, cubic yards, and cubic meters smoothly, with regional presets for the USA, UK, India, Canada, and Australia.</li>
          <li><strong>Zero backend data collection:</strong> Your project dimensions, prices, and saved estimates stay in your browser&apos;s localStorage unless you choose to export a PDF or CSV report.</li>
        </ul>
        <p className="pt-2">
          Ready to get started? Explore the{" "}
          <Link href="/tools" className="font-semibold text-blue-600 underline dark:text-blue-400">
            full calculator directory
          </Link>{" "}
          or launch the{" "}
          <Link href="/project-estimator" className="font-semibold text-blue-600 underline dark:text-blue-400">
            Project Estimator Workspace
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
