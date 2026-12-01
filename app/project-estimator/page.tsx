import { buildMetadata } from "@/lib/seo";
import { ProjectEstimatorWorkspace } from "@/components/project-estimator/ProjectEstimatorWorkspace";

export const metadata = buildMetadata({
  title: "Construction Project Estimator — Full Material BOQ & Cost Workspace | BuildCalc Pro",
  description:
    "Create, save, and compare whole-building construction estimates locally in your browser. Calculate concrete, cement, sand, aggregate, bricks, steel, tiles, paint, roofing, and labour with PDF & CSV exports.",
  path: "/project-estimator",
});

export default function ProjectEstimatorPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-3xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Construction Project Estimator Workspace
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Estimate complete building material quantities, labour budgets, and wastage across structural and finishing packages. Save multiple estimates locally in your browser, compare options side-by-side, and export PDF or CSV Bills of Quantities.
        </p>
      </div>

      <ProjectEstimatorWorkspace />
    </div>
  );
}
