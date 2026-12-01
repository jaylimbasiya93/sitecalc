import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Engineering & Estimation Disclaimer | BuildCalc Pro",
  description:
    "Important engineering limitations and assumptions for concrete, masonry, steel, electrical, plumbing, and building cost estimates.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Engineering &amp; Estimation Disclaimer
      </h1>

      <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          BuildCalc Pro calculators are intended for preliminary material estimation, educational study, and project budgeting only.
        </p>
        <ul className="list-disc space-y-2.5 pl-5">
          <li>
            <strong>Structural Concrete &amp; Reinforcement:</strong> Mix ratios, slab thicknesses, footing sizes, retaining wall heights, and rebar quantities shown here do not verify structural load capacity, soil bearing pressure, seismic detailing, or concrete cover requirements.
          </li>
          <li>
            <strong>Electrical Tools:</strong> Voltage drop, wire sizing, Ohm&apos;s law, and lighting load calculators use simplified steady-state resistive approximations and do not replace licensed compliance calculations under NEC, BS 7671, CEC, AS/NZS 3000, or IS standards.
          </li>
          <li>
            <strong>Plumbing &amp; Hydraulics:</strong> Pipe continuity, static head pressure, and drainage slope calculators do not perform full dynamic friction-loss modeling or sanitary fixture-unit code sizing.
          </li>
          <li>
            <strong>Cost &amp; Procurement:</strong> Material prices, bulk densities, bag yields, and waste allowances must be confirmed with your local suppliers and contractors before placing orders.
          </li>
        </ul>
      </div>
    </div>
  );
}
