export function WasteImpactBar({
  baseQuantity,
  wasteQuantity,
  totalWithWaste,
  wastePercent,
}: {
  baseQuantity: string;
  wasteQuantity: string;
  totalWithWaste: string;
  wastePercent: number;
}) {
  const basePct = Math.round((100 / (100 + wastePercent)) * 100);
  const wasteBarPct = Math.max(0, 100 - basePct);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/70">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
        <span>Waste Allowance Impact ({wastePercent}%)</span>
        <span className="font-mono text-emerald-600 dark:text-emerald-400">Total: {totalWithWaste}</span>
      </div>

      <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div
          className="bg-blue-600 transition-all duration-300"
          style={{ width: `${basePct}%` }}
          title={`Net: ${baseQuantity}`}
        />
        {wasteBarPct > 0 && (
          <div
            className="bg-emerald-500 transition-all duration-300"
            style={{ width: `${wasteBarPct}%` }}
            title={`Waste: ${wasteQuantity}`}
          />
        )}
      </div>

      <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
          Net Required: <strong>{baseQuantity}</strong>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Waste Buffer: <strong>{wasteQuantity}</strong>
        </span>
      </div>
    </div>
  );
}
