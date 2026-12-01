"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Info,
  Printer,
  RotateCcw,
  Star,
} from "lucide-react";
import type { CalculatorDefinition, CalculatorField, LengthUnit, VolumeUnit } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { runCalculatorEngine } from "@/lib/calculations/dispatcher";
import { exportCalculationCSV, exportCalculationPDF } from "@/lib/export";
import { formatCurrency } from "@/lib/units";
import { useToolkit } from "@/hooks/useToolkitContext";
import { ToolDiagram } from "@/components/diagrams/ToolDiagram";
import { WasteImpactBar } from "@/components/charts/WasteImpactBar";

const LENGTH_OPTIONS: { label: string; value: LengthUnit }[] = [
  { label: "m", value: "m" },
  { label: "cm", value: "cm" },
  { label: "mm", value: "mm" },
  { label: "ft", value: "ft" },
  { label: "in", value: "in" },
  { label: "yd", value: "yd" },
];

const VOLUME_OPTIONS: { label: string; value: VolumeUnit }[] = [
  { label: "m³", value: "cum" },
  { label: "cu yd", value: "cuyd" },
  { label: "cu ft", value: "cuft" },
  { label: "L", value: "L" },
];

function buildInitialState(def: CalculatorDefinition, regionLength: LengthUnit, regionSmall: LengthUnit, regionVol: VolumeUnit) {
  const values: Record<string, number | string> = {};
  const units: Record<string, string> = {};
  for (const f of def.fields) {
    values[f.key] = f.defaultValue;
    if (f.type === "length") units[f.key] = regionLength === "ft" ? "m" : regionLength;
    if (f.type === "small-length") units[f.key] = "mm";
    if (f.type === "volume") units[f.key] = regionVol;
  }
  return { values, units };
}

export function CalculatorWorkspace({ def }: { def: CalculatorDefinition }) {
  const { region, recordRecentTool, isFavorite, toggleFavorite } = useToolkit();
  const preset = REGION_PRESETS[region];

  const [values, setValues] = useState<Record<string, number | string>>(() => {
    const init: Record<string, number | string> = {};
    for (const f of def.fields) init[f.key] = f.defaultValue;
    return init;
  });

  const [units, setUnits] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of def.fields) {
      if (f.type === "length") init[f.key] = "m";
      if (f.type === "small-length") init[f.key] = "mm";
      if (f.type === "volume") init[f.key] = "cum";
    }
    return init;
  });

  // Record tool visit once on mount
  useEffect(() => {
    recordRecentTool(def.slug);
  }, [def.slug, recordRecentTool]);

  // Adapt bag weight & voltage defaults gracefully when region switches
  useEffect(() => {
    setValues((prev) => {
      const next = { ...prev };
      if ("cementBagWeightKg" in next && Number(next.cementBagWeightKg) === 50) {
        next.cementBagWeightKg = preset.cementBagWeightKg;
      }
      if ("bagWeightKg" in next && Number(next.bagWeightKg) === 50) {
        next.bagWeightKg = preset.cementBagWeightKg;
      }
      if ("voltage" in next && (Number(next.voltage) === 120 || Number(next.voltage) === 230)) {
        next.voltage = preset.electricalVoltage;
      }
      return next;
    });
  }, [preset]);

  const handleFieldChange = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleUnitChange = (key: string, unit: string) => {
    setUnits((prev) => ({ ...prev, [key]: unit }));
  };

  const handleReset = () => {
    const fresh = buildInitialState(def, preset.lengthUnit, preset.smallLengthUnit, preset.volumeUnit);
    setValues(fresh.values);
    setUnits(fresh.units);
  };

  const isFieldVisible = (f: CalculatorField) => {
    if (!f.showWhen) return true;
    const depVal = String(values[f.showWhen.key] ?? "");
    return Array.isArray(f.showWhen.value)
      ? f.showWhen.value.includes(depVal)
      : depVal === f.showWhen.value;
  };

  const visibleFields = def.fields.filter(isFieldVisible);

  // Validation check for negative numbers
  const invalidFields = visibleFields.filter((f) => {
    if (f.type === "select") return false;
    const v = Number(values[f.key]);
    return Number.isNaN(v) || v < 0;
  });

  const output = useMemo(() => {
    return runCalculatorEngine(def, values, units, region);
  }, [def, values, units, region]);

  const fav = isFavorite(def.slug);

  const inputsSummaryForExport = visibleFields.map((f) => ({
    label: f.label,
    value: `${values[f.key] ?? ""} ${units[f.key] ?? f.unitLabel ?? ""}`.trim(),
  }));

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            Region: {preset.name} ({preset.currencySymbol})
          </span>
          <span>All calculations run locally in your browser.</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(def.slug)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              fav
                ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${fav ? "fill-amber-400 text-amber-500" : ""}`} />
            {fav ? "Saved" : "Favorite"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Split Grid: Inputs (left) & Results (right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Form Panel */}
        <section
          aria-label="Calculator Inputs"
          className="card-surface p-5 sm:p-6 lg:col-span-5"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Input Parameters
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Adjust measurements, units, waste percentage, and optional local pricing.
          </p>

          {invalidFields.length > 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Negative or non-numeric values are treated as 0. Please enter valid positive measurements.</span>
            </div>
          )}

          <div className="mt-5 space-y-4">
            {visibleFields.map((field) => {
              const hasLengthUnit = field.type === "length" || field.type === "small-length";
              const hasVolUnit = field.type === "volume";
              return (
                <div key={field.key}>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor={`field-${field.key}`}
                      className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {field.label}
                    </label>
                    {field.group === "cost" && (
                      <span className="text-[11px] font-medium text-slate-400">
                        {preset.currencyCode}
                      </span>
                    )}
                  </div>

                  {field.type === "select" ? (
                    <select
                      id={`field-${field.key}`}
                      value={String(values[field.key] ?? field.defaultValue)}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900">
                      <input
                        id={`field-${field.key}`}
                        type="number"
                        min={field.min ?? 0}
                        max={field.max}
                        step={field.step ?? "any"}
                        value={values[field.key] ?? ""}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full bg-transparent px-3 py-2 text-sm font-medium text-slate-900 outline-none dark:text-slate-100"
                      />
                      {(hasLengthUnit || hasVolUnit) && (
                        <select
                          aria-label={`${field.label} unit`}
                          value={units[field.key] ?? (hasVolUnit ? "cum" : "m")}
                          onChange={(e) => handleUnitChange(field.key, e.target.value)}
                          className="border-l border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {(hasVolUnit ? VOLUME_OPTIONS : LENGTH_OPTIONS).map((u) => (
                            <option key={u.value} value={u.value}>
                              {u.label}
                            </option>
                          ))}
                        </select>
                      )}
                      {!hasLengthUnit && !hasVolUnit && field.unitLabel && (
                        <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                          {field.unitLabel}
                        </span>
                      )}
                    </div>
                  )}

                  {field.helpText && (
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{field.helpText}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Results Panel */}
        <section
          aria-label="Calculation Results"
          className="space-y-5 lg:col-span-7"
        >
          {output.warnings && output.warnings.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="space-y-1">
                {output.warnings.map((w) => (
                  <p key={w} className="font-medium">
                    {w}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Primary Result Cards */}
          <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Estimated Results
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Live calculation updates automatically as you edit values.
                </p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => exportCalculationPDF(def.title, output, preset.currencySymbol, inputsSummaryForExport)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF Report
                </button>
                <button
                  type="button"
                  onClick={() => exportCalculationCSV(def.title, output, preset.currencySymbol)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {output.primaryMetrics.map((m) => (
                <div
                  key={m.label}
                  className={`rounded-xl border p-4 ${
                    m.highlight
                      ? "border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/40"
                      : "border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-900/50"
                  }`}
                >
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{m.label}</p>
                  <p className="mt-1 flex items-baseline gap-1.5">
                    <span
                      className={`font-mono text-2xl font-bold tracking-tight ${
                        m.highlight ? "text-blue-700 dark:text-blue-300" : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {m.value}
                    </span>
                    {m.unit && (
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {m.unit}
                      </span>
                    )}
                  </p>
                  {m.sublabel && (
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{m.sublabel}</p>
                  )}
                </div>
              ))}
            </div>

            {output.secondaryMetrics.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {output.secondaryMetrics.map((sm) => (
                  <div
                    key={sm.label}
                    className="rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{sm.label}</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {sm.value}{" "}
                      {sm.unit && <span className="text-xs font-normal text-slate-500">{sm.unit}</span>}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Waste Impact Visualization */}
          {output.wasteImpact && output.wasteImpact.wastePercent > 0 && (
            <WasteImpactBar {...output.wasteImpact} />
          )}

          {/* SVG Visual Diagram */}
          <ToolDiagram type={def.diagramType} dimensions={output.diagramDimensions} />

          {/* Material Breakdown Table */}
          {output.materialTable.length > 0 && (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Material &amp; Quantity Breakdown
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Item</th>
                      <th className="px-4 py-2.5 font-semibold">Quantity</th>
                      <th className="px-4 py-2.5 font-semibold">Equivalent</th>
                      <th className="px-4 py-2.5 font-semibold">Notes</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Est. Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {output.materialTable.map((row) => (
                      <tr key={row.item} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100">
                          {row.item}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                          {row.quantity}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300">
                          {row.unit}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                          {row.notes ?? "—"}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-100">
                          {row.estimatedCost !== undefined
                            ? formatCurrency(row.estimatedCost, preset.currencySymbol)
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Step-by-Step Formula Explanation */}
          {output.formulaSteps.length > 0 && (
            <div className="card-surface p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Formula &amp; Step-by-Step Calculation
              </h3>
              <div className="mt-3 space-y-3">
                {output.formulaSteps.map((step, i) => (
                  <div
                    key={step.label}
                    className="rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      {i + 1}. {step.label}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-blue-700 dark:text-blue-400">
                      {step.formula}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      = {step.substituted} → <strong className="text-emerald-700 dark:text-emerald-400">{step.result}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assumptions & Disclaimers */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Assumptions &amp; Rounding Rules
            </div>
            <ul className="mt-2 space-y-1.5">
              {output.assumptions.map((a) => (
                <li key={a} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            {output.disclaimer && (
              <p className="mt-3 border-t border-slate-200 pt-2.5 text-[11px] leading-relaxed text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <strong>Engineering Limitation:</strong> {output.disclaimer}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
