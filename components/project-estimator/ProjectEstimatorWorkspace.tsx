"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Download,
  FileSpreadsheet,
  FolderPlus,
  Printer,
  Save,
  Trash2,
} from "lucide-react";
import type { RegionCode, SavedProjectEstimate } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { computeProjectEstimate } from "@/lib/calculations/project-estimator";
import { exportProjectCSV, exportProjectPDF } from "@/lib/export";
import { formatCurrency, formatNum } from "@/lib/units";
import { useToolkit } from "@/hooks/useToolkitContext";

const PROJECTS_STORAGE_KEY = "buildcalc_saved_projects_v1";

function createDefaultProject(region: RegionCode, index = 1): SavedProjectEstimate {
  const now = new Date().toISOString();
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: index === 1 ? "Residential House Plan A" : `Project Estimate #${index}`,
    buildingType: "residential",
    region,
    createdAt: now,
    updatedAt: now,
    floors: 1,
    builtUpAreaSqm: 120,
    rooms: 5,
    wallLengthM: 48,
    wallHeightM: 3.0,
    wallThicknessM: 0.2,
    floorLengthM: 12,
    floorWidthM: 10,
    ceilingAreaSqm: 120,
    foundationVolumeCum: 18,
    roofAreaSqm: 135,
    roofPitchDeg: 20,
    concreteGrade: "M20",
    masonryType: "clay-brick",
    flooringType: "porcelain-tile",
    roofingType: "asphalt-shingle",
    wastageConcretePct: 8,
    wastageMasonryPct: 5,
    wastageTilePct: 10,
    wastagePaintPct: 5,
    wastageSteelPct: 5,
    wastageRoofPct: 10,
    steelKgPerSqm: 35,
    prices: {
      cementPerBag: 0,
      sandPerCum: 0,
      aggregatePerCum: 0,
      brickPerUnit: 0,
      steelPerKg: 0,
      tilePerSqm: 0,
      paintPerLitre: 0,
      roofingPerSqm: 0,
      labourPerSqm: 0,
      concreteReadyMixPerCum: 0,
    },
  };
}

export function ProjectEstimatorWorkspace() {
  const { region } = useToolkit();
  const [projects, setProjects] = useState<SavedProjectEstimate[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [compareId, setCompareId] = useState<string>("");
  const [showCompare, setShowCompare] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string>("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedProjectEstimate[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProjects(parsed);
          setActiveId(parsed[0]!.id);
          if (parsed.length > 1) setCompareId(parsed[1]!.id);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    const starter = createDefaultProject(region, 1);
    setProjects([starter]);
    setActiveId(starter.id);
  }, [region]);

  const persistProjects = (next: SavedProjectEstimate[], notice = "") => {
    setProjects(next);
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(next));
      if (notice) {
        setSaveNotice(notice);
        setTimeout(() => setSaveNotice(""), 2500);
      }
    } catch {
      // ignore
    }
  };

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeId) ?? projects[0],
    [projects, activeId],
  );

  const compareProject = useMemo(
    () => projects.find((p) => p.id === compareId),
    [projects, compareId],
  );

  const summary = useMemo(
    () => (activeProject ? computeProjectEstimate(activeProject) : null),
    [activeProject],
  );

  const compareSummary = useMemo(
    () => (compareProject ? computeProjectEstimate(compareProject) : null),
    [compareProject],
  );

  if (!activeProject || !summary) return null;

  const preset = REGION_PRESETS[activeProject.region];

  const updateProject = (patch: Partial<SavedProjectEstimate>) => {
    const next = projects.map((p) =>
      p.id === activeProject.id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
    );
    persistProjects(next);
  };

  const updatePrice = (key: keyof SavedProjectEstimate["prices"], val: number) => {
    updateProject({
      prices: {
        ...activeProject.prices,
        [key]: Number.isFinite(val) && val >= 0 ? val : 0,
      },
    });
  };

  const handleNewProject = () => {
    const newProj = createDefaultProject(region, projects.length + 1);
    const next = [...projects, newProj];
    setActiveId(newProj.id);
    if (!compareId) setCompareId(activeProject.id);
    persistProjects(next, "New project created locally");
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const next = projects.filter((p) => p.id !== id);
    if (activeId === id) setActiveId(next[0]!.id);
    if (compareId === id) setCompareId(next[0]?.id ?? "");
    persistProjects(next, "Project deleted");
  };

  // Breakdown bars for visual cost distribution
  const maxItemCost = Math.max(1, ...summary.lineItems.map((i) => i.totalCost));

  return (
    <div className="space-y-6">
      {/* Engineering Planning Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <p className="font-semibold">Planning Estimator Notice — Local Browser Storage Only</p>
          <p className="mt-0.5 leading-relaxed">
            This workspace generates preliminary material and budget estimates from your entered dimensions and unit prices. It is not a certified structural engineering design system and does not transmit any project data off your device.
          </p>
        </div>
      </div>

      {/* Saved Projects Toolbar */}
      <div className="no-print card-surface flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="saved-project-select" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Active Project:
          </label>
          <select
            id="saved-project-select"
            value={activeProject.id}
            onChange={(e) => setActiveId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.builtUpAreaSqm * p.floors} m²)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleNewProject}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <FolderPlus className="h-3.5 w-3.5 text-blue-600" />
            New Project
          </button>

          {projects.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setShowCompare((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  showCompare
                    ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Compare Estimates
              </button>
              <button
                type="button"
                onClick={() => handleDeleteProject(activeProject.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-slate-800 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {saveNotice && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{saveNotice}</span>
          )}
          <button
            type="button"
            onClick={() => persistProjects(projects, "Saved to browser localStorage")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            <Save className="h-3.5 w-3.5" />
            Save Locally
          </button>
          <button
            type="button"
            onClick={() => exportProjectPDF(activeProject.name, preset.currencySymbol, summary)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => exportProjectCSV(activeProject.name, preset.currencySymbol, summary)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison Drawer */}
      {showCompare && projects.length > 1 && (
        <div className="card-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Compare Two Local Project Estimates
            </h2>
            <select
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
              aria-label="Project to compare against"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  Compare with: {p.name}
                </option>
              ))}
            </select>
          </div>

          {compareProject && compareSummary && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="px-3 py-2">Metric</th>
                    <th className="px-3 py-2">{activeProject.name}</th>
                    <th className="px-3 py-2">{compareProject.name}</th>
                    <th className="px-3 py-2">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="px-3 py-2 font-medium">Total Built-Up Area</td>
                    <td className="px-3 py-2 font-mono">{formatNum(summary.totalBuiltUpAreaSqm, 1)} m²</td>
                    <td className="px-3 py-2 font-mono">{formatNum(compareSummary.totalBuiltUpAreaSqm, 1)} m²</td>
                    <td className="px-3 py-2 font-mono">{formatNum(summary.totalBuiltUpAreaSqm - compareSummary.totalBuiltUpAreaSqm, 1)} m²</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Concrete Volume</td>
                    <td className="px-3 py-2 font-mono">{formatNum(summary.totalConcreteCum, 2)} m³</td>
                    <td className="px-3 py-2 font-mono">{formatNum(compareSummary.totalConcreteCum, 2)} m³</td>
                    <td className="px-3 py-2 font-mono">{formatNum(summary.totalConcreteCum - compareSummary.totalConcreteCum, 2)} m³</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Cement Bags</td>
                    <td className="px-3 py-2 font-mono">{summary.cementBags} bags</td>
                    <td className="px-3 py-2 font-mono">{compareSummary.cementBags} bags</td>
                    <td className="px-3 py-2 font-mono">{summary.cementBags - compareSummary.cementBags} bags</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Steel Allowance</td>
                    <td className="px-3 py-2 font-mono">{formatNum(summary.steelKg, 0)} kg</td>
                    <td className="px-3 py-2 font-mono">{formatNum(compareSummary.steelKg, 0)} kg</td>
                    <td className="px-3 py-2 font-mono">{formatNum(summary.steelKg - compareSummary.steelKg, 0)} kg</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold">Estimated Grand Total</td>
                    <td className="px-3 py-2 font-mono font-bold">{formatCurrency(summary.grandTotal, preset.currencySymbol)}</td>
                    <td className="px-3 py-2 font-mono font-bold">{formatCurrency(compareSummary.grandTotal, preset.currencySymbol)}</td>
                    <td className="px-3 py-2 font-mono font-bold">{formatCurrency(summary.grandTotal - compareSummary.grandTotal, preset.currencySymbol)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Main Editor & Summary Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Project Configuration Inputs */}
        <div className="space-y-5 lg:col-span-5">
          {/* Building Profile */}
          <div className="card-surface p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              1. Project &amp; Building Dimensions
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Project Name
                </label>
                <input
                  type="text"
                  value={activeProject.name}
                  onChange={(e) => updateProject({ name: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Building Type
                </label>
                <select
                  value={activeProject.buildingType}
                  onChange={(e) => updateProject({ buildingType: e.target.value as SavedProjectEstimate["buildingType"] })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="residential">Residential House</option>
                  <option value="commercial">Commercial Building</option>
                  <option value="renovation">Renovation / Remodel</option>
                  <option value="extension">Extension / Annex</option>
                  <option value="industrial">Warehouse / Industrial</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Region Preset
                </label>
                <select
                  value={activeProject.region}
                  onChange={(e) => updateProject({ region: e.target.value as RegionCode })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  {Object.values(REGION_PRESETS).map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.name} ({r.currencySymbol})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Built-Up Area / Floor (m²)
                </label>
                <input
                  type="number"
                  min={1}
                  value={activeProject.builtUpAreaSqm}
                  onChange={(e) => updateProject({ builtUpAreaSqm: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Number of Floors
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={activeProject.floors}
                  onChange={(e) => updateProject({ floors: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Floor Length (m)
                </label>
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={activeProject.floorLengthM}
                  onChange={(e) => updateProject({ floorLengthM: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Floor Width (m)
                </label>
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={activeProject.floorWidthM}
                  onChange={(e) => updateProject({ floorWidthM: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Total Wall Length / Floor (m)
                </label>
                <input
                  type="number"
                  min={1}
                  value={activeProject.wallLengthM}
                  onChange={(e) => updateProject({ wallLengthM: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Wall Height (m)
                </label>
                <input
                  type="number"
                  min={1}
                  step={0.1}
                  value={activeProject.wallHeightM}
                  onChange={(e) => updateProject({ wallHeightM: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Foundation Concrete (m³)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={activeProject.foundationVolumeCum}
                  onChange={(e) => updateProject({ foundationVolumeCum: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Roof Footprint (m²) &amp; Pitch (°)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    value={activeProject.roofAreaSqm}
                    onChange={(e) => updateProject({ roofAreaSqm: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={activeProject.roofPitchDeg}
                    onChange={(e) => updateProject({ roofPitchDeg: Number(e.target.value) })}
                    className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Material Specs & Wastage */}
          <div className="card-surface p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              2. Materials &amp; Configurable Assumptions
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Concrete Mix Grade
                </label>
                <select
                  value={activeProject.concreteGrade}
                  onChange={(e) => updateProject({ concreteGrade: e.target.value as SavedProjectEstimate["concreteGrade"] })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="M15">M15 (1:2:4)</option>
                  <option value="M20">M20 (1:1.5:3)</option>
                  <option value="M25">M25 (1:1:2)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Masonry Unit
                </label>
                <select
                  value={activeProject.masonryType}
                  onChange={(e) => updateProject({ masonryType: e.target.value as SavedProjectEstimate["masonryType"] })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="clay-brick">Clay Bricks</option>
                  <option value="aac-block">AAC Blocks (600×200×200)</option>
                  <option value="concrete-block">Concrete Blocks (400×200×200)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Steel Allowance (kg/m²)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={activeProject.steelKgPerSqm}
                  onChange={(e) => updateProject({ steelKgPerSqm: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Concrete Waste (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={activeProject.wastageConcretePct}
                  onChange={(e) => updateProject({ wastageConcretePct: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Local Material & Labour Prices */}
          <div className="card-surface p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              3. Local Material &amp; Labour Prices ({preset.currencyCode})
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Enter your local supplier quotes (zero hardcoded market prices).
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { key: "cementPerBag" as const, label: `Cement / Bag (${preset.cementBagWeightKg} kg)` },
                { key: "sandPerCum" as const, label: "Sand / m³" },
                { key: "aggregatePerCum" as const, label: "Aggregate / m³" },
                { key: "brickPerUnit" as const, label: "Brick or Block / unit" },
                { key: "steelPerKg" as const, label: "Steel / kg" },
                { key: "tilePerSqm" as const, label: "Flooring / m²" },
                { key: "paintPerLitre" as const, label: "Paint / Litre" },
                { key: "roofingPerSqm" as const, label: "Roofing / m²" },
                { key: "labourPerSqm" as const, label: "Labour / m² built-up" },
              ].map((item) => (
                <div key={item.key}>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {item.label}
                  </label>
                  <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                    <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                      {preset.currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={activeProject.prices[item.key]}
                      onChange={(e) => updatePrice(item.key, Number(e.target.value))}
                      className="w-full bg-transparent px-2.5 py-1.5 text-sm outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Project Summary, Visual Bars & BOQ */}
        <div className="space-y-5 lg:col-span-7">
          {/* Summary Cards */}
          <div className="card-surface p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Project Estimate Summary — {activeProject.name}
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-800 dark:bg-blue-950/40">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Total Estimated Cost</p>
                <p className="mt-1 font-mono text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {formatCurrency(summary.grandTotal, preset.currencySymbol)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {formatCurrency(summary.costPerSqm, preset.currencySymbol)} / m²
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Materials Subtotal</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(summary.materialSubtotal, preset.currencySymbol)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {formatNum(summary.totalBuiltUpAreaSqm, 0)} m² total built-up
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Labour Estimate</p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400">
                  {formatCurrency(summary.labourTotal, preset.currencySymbol)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  At {formatCurrency(activeProject.prices.labourPerSqm, preset.currencySymbol)} / m²
                </p>
              </div>
            </div>

            {/* Key Material Quantities Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Concrete", val: `${formatNum(summary.totalConcreteCum, 1)} m³` },
                { label: "Cement", val: `${summary.cementBags} bags` },
                { label: "Sand", val: `${formatNum(summary.sandCum, 1)} m³` },
                { label: "Aggregate", val: `${formatNum(summary.aggregateCum, 1)} m³` },
                { label: "Masonry", val: `${summary.masonryUnits.toLocaleString()} pcs` },
                { label: "Steel", val: `${formatNum(summary.steelKg, 0)} kg` },
                { label: "Flooring", val: `${formatNum(summary.tileSqm, 1)} m²` },
                { label: "Paint / Roof", val: `${formatNum(summary.paintLitres, 0)} L / ${formatNum(summary.roofingSqm, 0)} m²` },
              ].map((q) => (
                <div
                  key={q.label}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{q.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-slate-800 dark:text-slate-100">{q.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Cost Distribution Chart */}
          {summary.grandTotal > 0 && (
            <div className="card-surface p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Cost Allocation by Package
              </h3>
              <div className="mt-3 space-y-2.5">
                {summary.lineItems.map((row) => (
                  <div key={row.material} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{row.category}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(row.totalCost, preset.currencySymbol)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${Math.round((row.totalCost / maxItemCost) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Complete BOQ & Cost Table */}
          <div className="card-surface overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-700">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Bill of Quantities (BOQ) &amp; Cost Breakdown
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Material / Scope</th>
                    <th className="px-4 py-2.5">Total Qty (incl. waste)</th>
                    <th className="px-4 py-2.5 text-right">Unit Rate</th>
                    <th className="px-4 py-2.5 text-right">Total Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {summary.lineItems.map((row) => (
                    <tr key={row.material}>
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{row.material}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.notes}</p>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                        {row.totalQuantity.toLocaleString()} {row.unit}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-600 dark:text-slate-300">
                        {formatCurrency(row.unitPrice, preset.currencySymbol)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(row.totalCost, preset.currencySymbol)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
