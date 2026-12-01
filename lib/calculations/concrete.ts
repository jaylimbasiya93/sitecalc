import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface ConcreteMixSpec {
  id: string;
  label: string;
  cementPart: number;
  sandPart: number;
  aggregatePart: number;
  waterCementRatio: number;
}

export const CONCRETE_MIXES: Record<string, ConcreteMixSpec> = {
  M10: { id: "M10", label: "M10 (1 : 3 : 6) — Lean / Levelling", cementPart: 1, sandPart: 3, aggregatePart: 6, waterCementRatio: 0.6 },
  M15: { id: "M15", label: "M15 (1 : 2 : 4) — Footings / Patios", cementPart: 1, sandPart: 2, aggregatePart: 4, waterCementRatio: 0.55 },
  M20: { id: "M20", label: "M20 (1 : 1.5 : 3) — Slabs / Columns / Beams", cementPart: 1, sandPart: 1.5, aggregatePart: 3, waterCementRatio: 0.5 },
  M25: { id: "M25", label: "M25 (1 : 1 : 2) — High Strength", cementPart: 1, sandPart: 1, aggregatePart: 2, waterCementRatio: 0.45 },
};

export interface ConcreteInput {
  variant?: string;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  thickness: number;
  thicknessUnit: LengthUnit;
  diameter?: number;
  diameterUnit?: LengthUnit;
  quantity: number;
  wastePercent: number;
  mixGrade: string;
  customCementPart?: number;
  customSandPart?: number;
  customAggPart?: number;
  dryVolumeFactor: number; // default 1.54
  cementDensityKgPerCum: number; // default 1440
  sandDensityKgPerCum: number; // default 1600
  aggDensityKgPerCum: number; // default 1500
  cementBagWeightKg: number;
  premixBagWeightKg: number;
  premixBagYieldCum: number;
  // Staircase specifics
  steps?: number;
  riser?: number;
  riserUnit?: LengthUnit;
  tread?: number;
  treadUnit?: LengthUnit;
  stairWidth?: number;
  stairWidthUnit?: LengthUnit;
  waistThickness?: number;
  waistThicknessUnit?: LengthUnit;
  // Cost inputs
  readyMixCostPerCum?: number;
  cementCostPerBag?: number;
  sandCostPerCum?: number;
  aggCostPerCum?: number;
  region: RegionCode;
}

export function calculateConcrete(input: ConcreteInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const qty = Math.max(1, Math.round(sanitizePositive(input.quantity, 1)));
  const wastePct = Math.min(50, sanitizePositive(input.wastePercent, 10));
  const dryFactor = Math.max(1.2, Math.min(1.8, sanitizePositive(input.dryVolumeFactor, 1.54)));
  const cemDens = sanitizePositive(input.cementDensityKgPerCum, 1440) || 1440;
  const sandDens = sanitizePositive(input.sandDensityKgPerCum, 1600) || 1600;
  const aggDens = sanitizePositive(input.aggDensityKgPerCum, 1500) || 1500;
  const cemBagKg = sanitizePositive(input.cementBagWeightKg, preset.cementBagWeightKg) || preset.cementBagWeightKg;
  const premixYield = sanitizePositive(input.premixBagYieldCum, preset.concreteBagYieldCum) || preset.concreteBagYieldCum;

  let baseVolumeCum = 0;
  let areaSqm = 0;
  let formulaLabel = "Rectangular Volume";
  let formulaExpr = "V = L × W × T × N";
  let formulaSubstituted = "";
  const diagramDims: { label: string; value: string }[] = [];

  const variant = input.variant ?? "slab";

  if (variant === "column-round") {
    const dM = toMeters(sanitizePositive(input.diameter ?? input.width), input.diameterUnit ?? input.widthUnit);
    const hM = toMeters(sanitizePositive(input.thickness || input.length), input.thicknessUnit || input.lengthUnit);
    const rM = dM / 2;
    areaSqm = Math.PI * rM * rM * qty;
    baseVolumeCum = areaSqm * hM;
    formulaLabel = "Cylindrical Column Volume";
    formulaExpr = "V = π × (D / 2)² × H × N";
    formulaSubstituted = `π × (${formatNum(rM, 3)} m)² × ${formatNum(hM, 3)} m × ${qty}`;
    diagramDims.push({ label: "Diameter", value: `${formatNum(dM, 3)} m` }, { label: "Height", value: `${formatNum(hM, 3)} m` });
  } else if (variant === "staircase") {
    const steps = Math.max(1, Math.round(sanitizePositive(input.steps, 12)));
    const riserM = toMeters(sanitizePositive(input.riser, 0.175), input.riserUnit ?? "m");
    const treadM = toMeters(sanitizePositive(input.tread, 0.275), input.treadUnit ?? "m");
    const wM = toMeters(sanitizePositive(input.stairWidth, 1.1), input.stairWidthUnit ?? "m");
    const waistM = toMeters(sanitizePositive(input.waistThickness, 0.15), input.waistThicknessUnit ?? "m");
    // Step triangles: steps * 0.5 * riser * tread * width
    const stepsVol = steps * 0.5 * riserM * treadM * wM;
    // Inclined waist slab length = steps * sqrt(riser^2 + tread^2)
    const stepHyp = Math.sqrt(riserM * riserM + treadM * treadM);
    const waistVol = steps * stepHyp * waistM * wM;
    baseVolumeCum = (stepsVol + waistVol) * qty;
    areaSqm = steps * treadM * wM * qty;
    formulaLabel = "Staircase Steps + Waist Slab";
    formulaExpr = "V = [n × (0.5 × R × T) + n × √(R² + T²) × t_waist] × W × N";
    formulaSubstituted = `[${steps}×(0.5×${formatNum(riserM, 3)}×${formatNum(treadM, 3)}) + ${steps}×${formatNum(stepHyp, 3)}×${formatNum(waistM, 3)}] × ${formatNum(wM, 2)} m`;
    diagramDims.push(
      { label: "Steps", value: `${steps}` },
      { label: "Riser", value: `${formatNum(riserM * 1000, 0)} mm` },
      { label: "Tread", value: `${formatNum(treadM * 1000, 0)} mm` },
      { label: "Width", value: `${formatNum(wM, 2)} m` },
    );
  } else {
    const lM = toMeters(sanitizePositive(input.length), input.lengthUnit);
    const wM = toMeters(sanitizePositive(input.width), input.widthUnit);
    const tM = toMeters(sanitizePositive(input.thickness), input.thicknessUnit);
    areaSqm = lM * wM * qty;
    baseVolumeCum = areaSqm * tM;
    formulaExpr = "V = L × W × T × N";
    formulaSubstituted = `${formatNum(lM, 3)} m × ${formatNum(wM, 3)} m × ${formatNum(tM, 3)} m × ${qty}`;
    diagramDims.push(
      { label: "Length", value: `${formatNum(lM, 2)} m` },
      { label: "Width", value: `${formatNum(wM, 2)} m` },
      { label: "Thickness", value: `${formatNum(tM * 1000, 0)} mm` },
    );
  }

  const wasteVolCum = baseVolumeCum * (wastePct / 100);
  const totalVolCum = baseVolumeCum + wasteVolCum;
  const totalVolCuft = totalVolCum / 0.028316846592;
  const totalVolCuyd = totalVolCum / 0.764554857984;

  // Mix ratio calculation
  const mix =
    input.mixGrade === "CUSTOM"
      ? {
          id: "CUSTOM",
          label: "Custom Mix",
          cementPart: sanitizePositive(input.customCementPart, 1) || 1,
          sandPart: sanitizePositive(input.customSandPart, 2),
          aggregatePart: sanitizePositive(input.customAggPart, 4),
          waterCementRatio: 0.5,
        }
      : CONCRETE_MIXES[input.mixGrade] ?? CONCRETE_MIXES.M20!;

  const totalParts = mix.cementPart + mix.sandPart + mix.aggregatePart;
  const dryVolCum = totalVolCum * dryFactor;

  const cementVolCum = totalParts > 0 ? dryVolCum * (mix.cementPart / totalParts) : 0;
  const sandVolCum = totalParts > 0 ? dryVolCum * (mix.sandPart / totalParts) : 0;
  const aggVolCum = totalParts > 0 ? dryVolCum * (mix.aggregatePart / totalParts) : 0;

  const cementKg = cementVolCum * cemDens;
  const cementBags = Math.ceil(cementKg / cemBagKg);
  const sandKg = sandVolCum * sandDens;
  const aggKg = aggVolCum * aggDens;
  const waterLitres = cementKg * mix.waterCementRatio;

  const premixBags = Math.ceil(totalVolCum / premixYield);

  // Cost calculation
  const readyMixCostPerCum = sanitizePositive(input.readyMixCostPerCum, 0);
  const cementCostPerBag = sanitizePositive(input.cementCostPerBag, 0);
  const sandCostPerCum = sanitizePositive(input.sandCostPerCum, 0);
  const aggCostPerCum = sanitizePositive(input.aggCostPerCum, 0);

  const readyMixTotal = readyMixCostPerCum > 0 ? totalVolCum * readyMixCostPerCum : 0;
  const siteMixCementCost = cementCostPerBag > 0 ? cementBags * cementCostPerBag : 0;
  const siteMixSandCost = sandCostPerCum > 0 ? sandVolCum * sandCostPerCum : 0;
  const siteMixAggCost = aggCostPerCum > 0 ? aggVolCum * aggCostPerCum : 0;
  const siteMixTotal = siteMixCementCost + siteMixSandCost + siteMixAggCost;
  const totalEstimatedCost = readyMixTotal > 0 ? readyMixTotal : siteMixTotal;

  const primaryMetrics = [
    {
      label: "Total Wet Volume (with waste)",
      value: formatNum(totalVolCum, 3),
      unit: "m³",
      highlight: true,
      sublabel: `${formatNum(totalVolCuyd, 2)} cu yd | ${formatNum(totalVolCuft, 1)} cu ft`,
    },
    {
      label: "Cubic Yards",
      value: formatNum(totalVolCuyd, 2),
      unit: "cu yd",
      sublabel: "Standard ready-mix order unit",
    },
    {
      label: `Cement Required (${formatNum(cemBagKg, 1)} kg/bag)`,
      value: `${cementBags}`,
      unit: "bags",
      sublabel: `${formatNum(cementKg, 0)} kg total (${mix.id})`,
    },
    {
      label: `Premix Concrete Bags (${formatNum(input.premixBagWeightKg, 0)} kg)`,
      value: `${premixBags}`,
      unit: "bags",
      sublabel: `Based on ${formatNum(premixYield, 4)} m³/bag yield`,
    },
  ];

  const secondaryMetrics = [
    { label: "Base Volume (Net)", value: formatNum(baseVolumeCum, 3), unit: "m³" },
    { label: `Waste Allowance (${wastePct}%)`, value: formatNum(wasteVolCum, 3), unit: "m³" },
    { label: "Dry Volume (× " + dryFactor + ")", value: formatNum(dryVolCum, 3), unit: "m³" },
    { label: "Surface / Footprint Area", value: formatNum(areaSqm, 2), unit: "m²" },
    { label: "Sand Required", value: formatNum(sandVolCum, 3), unit: "m³" },
    { label: "Aggregate Required", value: formatNum(aggVolCum, 3), unit: "m³" },
    { label: "Estimated Mixing Water", value: formatNum(waterLitres, 0), unit: "L" },
    ...(totalEstimatedCost > 0
      ? [{ label: "Estimated Material Cost", value: formatCurrency(totalEstimatedCost, preset.currencySymbol), unit: preset.currencyCode }]
      : []),
  ];

  const materialTable = [
    {
      item: `Cement (${mix.id})`,
      quantity: `${cementBags} bags (${formatNum(cementKg, 1)} kg)`,
      unit: `${formatNum(cementVolCum, 3)} m³`,
      notes: `Density ${cemDens} kg/m³, ${formatNum(cemBagKg, 1)} kg/bag`,
      estimatedCost: siteMixCementCost > 0 ? siteMixCementCost : undefined,
    },
    {
      item: "Fine Aggregate (Sand)",
      quantity: `${formatNum(sandVolCum, 3)} m³ (${formatNum(sandVolCum / 0.0283168, 1)} cu ft)`,
      unit: `${formatNum(sandKg / 1000, 2)} metric tons`,
      notes: `Bulk density ${sandDens} kg/m³`,
      estimatedCost: siteMixSandCost > 0 ? siteMixSandCost : undefined,
    },
    {
      item: "Coarse Aggregate (Gravel/Stone)",
      quantity: `${formatNum(aggVolCum, 3)} m³ (${formatNum(aggVolCum / 0.0283168, 1)} cu ft)`,
      unit: `${formatNum(aggKg / 1000, 2)} metric tons`,
      notes: `Bulk density ${aggDens} kg/m³`,
      estimatedCost: siteMixAggCost > 0 ? siteMixAggCost : undefined,
    },
    {
      item: "Water (Approximate)",
      quantity: `${formatNum(waterLitres, 0)} L`,
      unit: `${formatNum(waterLitres * 0.264172, 1)} US gal`,
      notes: `Water-cement ratio ~${mix.waterCementRatio} (adjust for aggregate moisture)`,
    },
    {
      item: "Alternative: Ready-Mix Concrete",
      quantity: `${formatNum(totalVolCum, 3)} m³`,
      unit: `${formatNum(totalVolCuyd, 2)} cu yd`,
      notes: "Order rounded up to nearest 0.25 m³ or 0.5 cu yd per supplier",
      estimatedCost: readyMixTotal > 0 ? readyMixTotal : undefined,
    },
  ];

  const formulaSteps = [
    {
      label: formulaLabel,
      formula: formulaExpr,
      substituted: formulaSubstituted,
      result: `${formatNum(baseVolumeCum, 4)} m³`,
    },
    {
      label: "Add Wastage Allowance",
      formula: "V_total = V_net × (1 + Waste% / 100)",
      substituted: `${formatNum(baseVolumeCum, 4)} × (1 + ${wastePct} / 100)`,
      result: `${formatNum(totalVolCum, 4)} m³ (${formatNum(totalVolCuyd, 2)} cu yd)`,
    },
    {
      label: "Convert Wet to Dry Volume",
      formula: "V_dry = V_total × Dry_Factor",
      substituted: `${formatNum(totalVolCum, 4)} × ${dryFactor}`,
      result: `${formatNum(dryVolCum, 4)} m³`,
    },
    {
      label: `Material Proportioning (${mix.cementPart}:${mix.sandPart}:${mix.aggregatePart})`,
      formula: "V_part = V_dry × (Part / Sum_of_Parts)",
      substituted: `Sum = ${totalParts}; Cement = ${formatNum(dryVolCum, 3)} × (${mix.cementPart}/${totalParts})`,
      result: `Cement ${cementBags} bags, Sand ${formatNum(sandVolCum, 2)} m³, Agg ${formatNum(aggVolCum, 2)} m³`,
    },
  ];

  return {
    primaryMetrics,
    secondaryMetrics,
    materialTable,
    formulaSteps,
    assumptions: [
      `Mix ratio ${mix.label} (by nominal volume) with dry-to-wet bulking/void factor of ${dryFactor}.`,
      `Assumed bulk densities: Cement ${cemDens} kg/m³, Sand ${sandDens} kg/m³, Aggregate ${aggDens} kg/m³.`,
      `Cement bag weight set to ${formatNum(cemBagKg, 2)} kg; premix concrete yield set to ${formatNum(premixYield, 4)} m³ per bag.`,
      "Rounded up bag counts to whole bags; ready-mix orders typically round to the supplier's minimum increment.",
    ],
    disclaimer:
      "Volume and material estimates are for project planning only. Structural concrete grade, reinforcement, slump, and mix design must be specified by a licensed civil or structural engineer.",
    diagramDimensions: diagramDims,
    totalEstimatedCost: totalEstimatedCost > 0 ? totalEstimatedCost : undefined,
    wasteImpact: {
      baseQuantity: `${formatNum(baseVolumeCum, 3)} m³`,
      wasteQuantity: `${formatNum(wasteVolCum, 3)} m³`,
      totalWithWaste: `${formatNum(totalVolCum, 3)} m³`,
      wastePercent: wastePct,
    },
  };
}
