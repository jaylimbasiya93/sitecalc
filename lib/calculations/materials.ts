import type { CalculationOutput, LengthUnit, RegionCode, VolumeUnit } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toCuMeters, toMeters } from "@/lib/units";

export interface MaterialsInput {
  variant?: string;
  inputMode: "dimensions" | "volume";
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  depth: number;
  depthUnit: LengthUnit;
  directVolume: number;
  directVolumeUnit: VolumeUnit;
  mixGrade: "M10" | "M15" | "M20" | "M25" | "MORTAR_1_4" | "MORTAR_1_6" | "SINGLE_MATERIAL";
  dryFactor: number;
  densityKgPerCum: number;
  bagWeightKg: number;
  wastePercent: number;
  costPerBag?: number;
  costPerCum?: number;
  costPerTon?: number;
  region: RegionCode;
}

const MIX_RATIOS: Record<string, { label: string; c: number; s: number; a: number }> = {
  M10: { label: "1 : 3 : 6 (Concrete M10)", c: 1, s: 3, a: 6 },
  M15: { label: "1 : 2 : 4 (Concrete M15)", c: 1, s: 2, a: 4 },
  M20: { label: "1 : 1.5 : 3 (Concrete M20)", c: 1, s: 1.5, a: 3 },
  M25: { label: "1 : 1 : 2 (Concrete M25)", c: 1, s: 1, a: 2 },
  MORTAR_1_4: { label: "1 : 4 (Cement Mortar)", c: 1, s: 4, a: 0 },
  MORTAR_1_6: { label: "1 : 6 (Masonry Mortar)", c: 1, s: 6, a: 0 },
  SINGLE_MATERIAL: { label: "Direct Bulk Material (100%)", c: 0, s: 1, a: 0 },
};

export function calculateMaterials(input: MaterialsInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const wastePct = Math.min(50, sanitizePositive(input.wastePercent, 5));
  const dryFactor = Math.max(1, Math.min(1.8, sanitizePositive(input.dryFactor, 1.54)));
  const bagWeightKg = sanitizePositive(input.bagWeightKg, preset.cementBagWeightKg) || preset.cementBagWeightKg;

  let baseVolCum = 0;
  let dimSummary = "";
  if (input.inputMode === "volume") {
    baseVolCum = toCuMeters(sanitizePositive(input.directVolume), input.directVolumeUnit);
    dimSummary = `${formatNum(sanitizePositive(input.directVolume), 3)} ${input.directVolumeUnit}`;
  } else {
    const lM = toMeters(sanitizePositive(input.length), input.lengthUnit);
    const wM = toMeters(sanitizePositive(input.width), input.widthUnit);
    const dM = toMeters(sanitizePositive(input.depth), input.depthUnit);
    baseVolCum = lM * wM * dM;
    dimSummary = `${formatNum(lM, 2)} m × ${formatNum(wM, 2)} m × ${formatNum(dM, 3)} m`;
  }

  const wasteVolCum = baseVolCum * (wastePct / 100);
  const totalWetCum = baseVolCum + wasteVolCum;
  const variant = input.variant ?? "cement";

  // Single bulk material mode (sand, gravel, aggregate, stone)
  const isSingleBulk = ["sand", "gravel", "aggregate", "stone", "sand-volume", "aggregate-volume", "sand-cost", "aggregate-cost"].includes(
    variant,
  );

  if (isSingleBulk) {
    const defaultDensity = variant.includes("sand") ? 1600 : 1520;
    const density = sanitizePositive(input.densityKgPerCum, defaultDensity) || defaultDensity;
    const massKg = totalWetCum * density;
    const metricTons = massKg / 1000;
    const shortTons = massKg / 907.18474;
    const cuyd = totalWetCum / 0.764554857984;
    const cuft = totalWetCum / 0.028316846592;

    const costPerCum = sanitizePositive(input.costPerCum, 0);
    const costPerTon = sanitizePositive(input.costPerTon, 0);
    const totalCost = costPerTon > 0 ? metricTons * costPerTon : totalWetCum * costPerCum;

    const materialLabel = variant.includes("sand")
      ? "Sand"
      : variant.includes("gravel")
        ? "Gravel"
        : variant.includes("stone")
          ? "Crushed Stone"
          : "Coarse Aggregate";

    return {
      primaryMetrics: [
        {
          label: `${materialLabel} Volume (with ${wastePct}% waste)`,
          value: formatNum(totalWetCum, 3),
          unit: "m³",
          highlight: true,
          sublabel: `${formatNum(cuyd, 2)} cu yd | ${formatNum(cuft, 1)} cu ft`,
        },
        {
          label: "Estimated Weight (Metric)",
          value: formatNum(metricTons, 2),
          unit: "metric tons",
          sublabel: `${formatNum(massKg, 0)} kg at ${density} kg/m³`,
        },
        {
          label: "Estimated Weight (US Short Tons)",
          value: formatNum(shortTons, 2),
          unit: "US tons",
          sublabel: `${formatNum(massKg * 2.20462, 0)} lb`,
        },
        ...(totalCost > 0
          ? [
              {
                label: "Estimated Cost",
                value: formatCurrency(totalCost, preset.currencySymbol),
                unit: preset.currencyCode,
                sublabel: costPerTon > 0 ? "Based on price per metric ton" : "Based on price per m³",
              },
            ]
          : []),
      ],
      secondaryMetrics: [
        { label: "Net Volume", value: formatNum(baseVolCum, 3), unit: "m³" },
        { label: `Waste Volume (${wastePct}%)`, value: formatNum(wasteVolCum, 3), unit: "m³" },
        { label: "Assumed Bulk Density", value: `${density}`, unit: "kg/m³" },
      ],
      materialTable: [
        {
          item: materialLabel,
          quantity: `${formatNum(totalWetCum, 3)} m³ (${formatNum(cuyd, 2)} cu yd)`,
          unit: `${formatNum(metricTons, 2)} metric tons`,
          notes: `Bulk density assumption: ${density} kg/m³ (loose dry/damp standard)`,
          estimatedCost: totalCost > 0 ? totalCost : undefined,
        },
      ],
      formulaSteps: [
        {
          label: "Net Volume",
          formula: input.inputMode === "volume" ? "V_net = Direct Volume" : "V_net = L × W × D",
          substituted: dimSummary,
          result: `${formatNum(baseVolCum, 4)} m³`,
        },
        {
          label: "Apply Wastage / Compaction Allowance",
          formula: "V_total = V_net × (1 + Waste% / 100)",
          substituted: `${formatNum(baseVolCum, 4)} × (1 + ${wastePct} / 100)`,
          result: `${formatNum(totalWetCum, 4)} m³ (${formatNum(cuyd, 2)} cu yd)`,
        },
        {
          label: "Convert Volume to Mass",
          formula: "Mass = V_total × Bulk_Density",
          substituted: `${formatNum(totalWetCum, 4)} m³ × ${density} kg/m³`,
          result: `${formatNum(massKg, 0)} kg (${formatNum(metricTons, 2)} metric tons)`,
        },
      ],
      assumptions: [
        `Assumed bulk density of ${density} kg/m³. Actual weight varies with moisture content, gradation, and compaction.`,
        "Compaction of gravel or crushed stone typically reduces loose volume by 10–15%; add extra allowance via the waste field if compacting in lifts.",
      ],
      diagramDimensions: [
        { label: "Total Volume", value: `${formatNum(totalWetCum, 2)} m³` },
        { label: "Density", value: `${density} kg/m³` },
      ],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: {
        baseQuantity: `${formatNum(baseVolCum, 3)} m³`,
        wasteQuantity: `${formatNum(wasteVolCum, 3)} m³`,
        totalWithWaste: `${formatNum(totalWetCum, 3)} m³`,
        wastePercent: wastePct,
      },
    };
  }

  // Mix breakdown mode (cement, mix, material quantity, concrete material breakdown)
  const mix = MIX_RATIOS[input.mixGrade] ?? MIX_RATIOS.M20!;
  const sumParts = mix.c + mix.s + mix.a;
  const dryVolCum = totalWetCum * dryFactor;

  const cemVol = sumParts > 0 ? dryVolCum * (mix.c / sumParts) : 0;
  const sandVol = sumParts > 0 ? dryVolCum * (mix.s / sumParts) : 0;
  const aggVol = sumParts > 0 ? dryVolCum * (mix.a / sumParts) : 0;

  const cemDens = 1440;
  const sandDens = 1600;
  const aggDens = 1500;

  const cemKg = cemVol * cemDens;
  const cemBags = Math.ceil(cemKg / bagWeightKg);
  const sandTons = (sandVol * sandDens) / 1000;
  const aggTons = (aggVol * aggDens) / 1000;

  const costPerBag = sanitizePositive(input.costPerBag, 0);
  const totalCost = costPerBag > 0 ? cemBags * costPerBag : 0;

  return {
    primaryMetrics: [
      {
        label: `Cement Bags (${formatNum(bagWeightKg, 1)} kg/bag)`,
        value: `${cemBags}`,
        unit: "bags",
        highlight: true,
        sublabel: `${formatNum(cemKg, 1)} kg (${formatNum(cemVol, 3)} m³)`,
      },
      {
        label: "Sand Required",
        value: formatNum(sandVol, 3),
        unit: "m³",
        sublabel: `${formatNum(sandTons, 2)} metric tons | ${formatNum(sandVol / 0.0283168, 1)} cu ft`,
      },
      ...(mix.a > 0
        ? [
            {
              label: "Aggregate Required",
              value: formatNum(aggVol, 3),
              unit: "m³",
              sublabel: `${formatNum(aggTons, 2)} metric tons | ${formatNum(aggVol / 0.0283168, 1)} cu ft`,
            },
          ]
        : []),
      {
        label: "Total Wet / Dry Volume",
        value: formatNum(totalWetCum, 3),
        unit: "m³",
        sublabel: `Dry volume: ${formatNum(dryVolCum, 3)} m³ (×${dryFactor})`,
      },
    ],
    secondaryMetrics: [
      { label: "Mix Ratio", value: mix.label, unit: "" },
      { label: "Net Volume", value: formatNum(baseVolCum, 3), unit: "m³" },
      { label: `Waste Allowance (${wastePct}%)`, value: formatNum(wasteVolCum, 3), unit: "m³" },
      ...(totalCost > 0
        ? [{ label: "Estimated Cement Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
        : []),
    ],
    materialTable: [
      {
        item: "Portland Cement",
        quantity: `${cemBags} bags (${formatNum(cemKg, 1)} kg)`,
        unit: `${formatNum(cemVol, 3)} m³`,
        notes: `Density ${cemDens} kg/m³, ${formatNum(bagWeightKg, 1)} kg/bag`,
        estimatedCost: totalCost > 0 ? totalCost : undefined,
      },
      {
        item: "Sand (Fine Aggregate)",
        quantity: `${formatNum(sandVol, 3)} m³`,
        unit: `${formatNum(sandTons, 2)} metric tons`,
        notes: `Density ${sandDens} kg/m³`,
      },
      ...(mix.a > 0
        ? [
            {
              item: "Crushed Stone / Gravel",
              quantity: `${formatNum(aggVol, 3)} m³`,
              unit: `${formatNum(aggTons, 2)} metric tons`,
              notes: `Density ${aggDens} kg/m³`,
            },
          ]
        : []),
    ],
    formulaSteps: [
      {
        label: "Total Wet Volume",
        formula: "V_wet = V_net × (1 + Waste% / 100)",
        substituted: `${formatNum(baseVolCum, 4)} × (1 + ${wastePct} / 100)`,
        result: `${formatNum(totalWetCum, 4)} m³`,
      },
      {
        label: "Dry Volume Conversion",
        formula: "V_dry = V_wet × Dry_Factor",
        substituted: `${formatNum(totalWetCum, 4)} × ${dryFactor}`,
        result: `${formatNum(dryVolCum, 4)} m³`,
      },
      {
        label: "Cement Weight & Bag Count",
        formula: "Bags = ceil((V_dry × (C / Sum) × 1440) / Bag_Weight)",
        substituted: `ceil((${formatNum(dryVolCum, 3)} × (${mix.c}/${sumParts}) × 1440) / ${formatNum(bagWeightKg, 1)})`,
        result: `${cemBags} bags (${formatNum(cemKg, 1)} kg)`,
      },
    ],
    assumptions: [
      `Nominal mix ${mix.label} with dry volume factor ${dryFactor}.`,
      "Standard bulk densities used: Cement 1440 kg/m³, Sand 1600 kg/m³, Coarse Aggregate 1500 kg/m³.",
      `Cement bag weight set to ${formatNum(bagWeightKg, 2)} kg (${preset.name} default; editable).`,
    ],
    diagramDimensions: [
      { label: "Wet Vol", value: `${formatNum(totalWetCum, 2)} m³` },
      { label: "Dry Vol", value: `${formatNum(dryVolCum, 2)} m³` },
      { label: "Cement", value: `${cemBags} bags` },
    ],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
    wasteImpact: {
      baseQuantity: `${formatNum(baseVolCum, 3)} m³`,
      wasteQuantity: `${formatNum(wasteVolCum, 3)} m³`,
      totalWithWaste: `${formatNum(totalWetCum, 3)} m³`,
      wastePercent: wastePct,
    },
  };
}
