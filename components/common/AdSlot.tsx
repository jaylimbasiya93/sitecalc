export function AdSlot({
  label = "Advertisement",
  variant = "banner",
}: {
  label?: string;
  variant?: "banner" | "sidebar" | "inline";
}) {
  const heightClass =
    variant === "sidebar" ? "min-h-[250px]" : variant === "inline" ? "min-h-[100px]" : "min-h-[90px]";

  return (
    <aside
      data-ad-slot={variant}
      aria-label={label}
      className={`no-print flex w-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-500 ${heightClass}`}
    >
      <div>
        <p className="font-medium uppercase tracking-wider text-[10px]">{label}</p>
        <p className="mt-0.5 text-[11px] opacity-80">Reserved ad placement (zero layout shift)</p>
      </div>
    </aside>
  );
}
