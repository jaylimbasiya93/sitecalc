import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface PaintingInput {
  variant?: string;
  roomLength: number;
  roomLengthUnit: LengthUnit;
  roomWidth: number;
  roomWidthUnit: LengthUnit;
  wallHeight: number;
  wallHeightUnit: LengthUnit;
  includeCeiling: boolean;
  doorsCount: number;
  doorAreaSqm: number; // default 1.9 m² per door
  windowsCount: number;
  windowAreaSqm: number; // default 1.5 m² per window
  coats: number;
  includePrimer: boolean;
  coverageSqmPerLitre: number; // default 10 m²/L (~400 sq ft/gal)
  primerCoverageSqmPerLitre: number; // default 11 m²/L
  wastePercent: number;
  // Wallpaper fields
  rollWidthM: number;
  rollLengthM: number;
  costPerLitre?: number;
  primerCostPerLitre?: number;
  costPerRoll?: number;
  region: RegionCode;
}

export function calculatePainting(input: PaintingInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const lM = toMeters(sanitizePositive(input.roomLength), input.roomLengthUnit);
  const wM = toMeters(sanitizePositive(input.roomWidth), input.roomWidthUnit);
  const hM = toMeters(sanitizePositive(input.wallHeight), input.wallHeightUnit);
  const variant = input.variant ?? "paint";

  const isCeilingOnly = variant === "ceiling-paint";
  const grossWallAreaSqm = isCeilingOnly ? 0 : 2 * (lM + wM) * hM;
  const doorsDeduct = isCeilingOnly ? 0 : sanitizePositive(input.doorsCount, 0) * sanitizePositive(input.doorAreaSqm, 1.9);
  const windowsDeduct = isCeilingOnly ? 0 : sanitizePositive(input.windowsCount, 0) * sanitizePositive(input.windowAreaSqm, 1.5);
  const totalDeduct = Math.min(grossWallAreaSqm, doorsDeduct + windowsDeduct);
  const netWallAreaSqm = Math.max(0, grossWallAreaSqm - totalDeduct);

  const ceilingAreaSqm = isCeilingOnly || input.includeCeiling ? lM * wM : 0;
  const totalPaintableAreaSqm = netWallAreaSqm + ceilingAreaSqm;

  const wastePct = Math.min(40, sanitizePositive(input.wastePercent, 5));
  const coats = Math.max(1, Math.min(6, Math.round(sanitizePositive(input.coats, 2))));

  if (variant === "wallpaper") {
    const rollW = Math.max(0.2, sanitizePositive(input.rollWidthM, 0.53));
    const rollL = Math.max(1, sanitizePositive(input.rollLengthM, 10.05));
    const rollAreaSqm = rollW * rollL;
    const effectiveAreaSqm = netWallAreaSqm * (1 + wastePct / 100);
    const rollsNeeded = Math.ceil(effectiveAreaSqm / rollAreaSqm);
    const baseRolls = Math.ceil(netWallAreaSqm / rollAreaSqm);
    const costPerRoll = sanitizePositive(input.costPerRoll, 0);
    const totalCost = rollsNeeded * costPerRoll;

    return {
      primaryMetrics: [
        {
          label: `Wallpaper Rolls Needed (${wastePct}% allowance)`,
          value: `${rollsNeeded}`,
          unit: "rolls",
          highlight: true,
          sublabel: `Roll size ${rollW} m × ${rollL} m (${formatNum(rollAreaSqm, 2)} m²/roll)`,
        },
        {
          label: "Net Wall Area",
          value: formatNum(netWallAreaSqm, 2),
          unit: "m²",
          sublabel: `${formatNum(netWallAreaSqm / 0.09290304, 1)} sq ft`,
        },
        {
          label: "Openings Deducted",
          value: formatNum(totalDeduct, 2),
          unit: "m²",
          sublabel: `${input.doorsCount} doors, ${input.windowsCount} windows`,
        },
        ...(totalCost > 0
          ? [{ label: "Estimated Wallpaper Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
          : []),
      ],
      secondaryMetrics: [
        { label: "Gross Wall Area", value: formatNum(grossWallAreaSqm, 2), unit: "m²" },
        { label: "Area With Waste / Pattern Repeat", value: formatNum(effectiveAreaSqm, 2), unit: "m²" },
      ],
      materialTable: [
        {
          item: "Wallpaper Rolls",
          quantity: `${rollsNeeded} rolls`,
          unit: `${formatNum(rollsNeeded * rollAreaSqm, 1)} m² total roll area`,
          notes: `Standard Euro roll 0.53×10.05 m or custom size; includes ${wastePct}% repeat allowance`,
          estimatedCost: totalCost > 0 ? totalCost : undefined,
        },
        {
          item: "Wallpaper Adhesive / Paste",
          quantity: `${formatNum(netWallAreaSqm * 0.2, 1)} kg`,
          unit: "approx. ready-mixed",
          notes: "Typical ~200 g/m² coverage (verify product label)",
        },
      ],
      formulaSteps: [
        {
          label: "Net Wall Area",
          formula: "A_net = 2 × (L + W) × H - (Doors + Windows)",
          substituted: `2 × (${formatNum(lM, 2)} + ${formatNum(wM, 2)}) × ${formatNum(hM, 2)} - ${formatNum(totalDeduct, 2)}`,
          result: `${formatNum(netWallAreaSqm, 2)} m²`,
        },
        {
          label: "Rolls Required",
          formula: "Rolls = ceil((A_net × (1 + Waste%/100)) / (W_roll × L_roll))",
          substituted: `ceil((${formatNum(netWallAreaSqm, 2)} × ${formatNum(1 + wastePct / 100, 2)}) / ${formatNum(rollAreaSqm, 2)})`,
          result: `${rollsNeeded} rolls`,
        },
      ],
      assumptions: [
        `Pattern repeat and top/bottom trimming handled via ${wastePct}% waste allowance (increase to 15–20% for large drop-match patterns).`,
      ],
      diagramDimensions: [
        { label: "Perimeter", value: `${formatNum(2 * (lM + wM), 2)} m` },
        { label: "Height", value: `${formatNum(hM, 2)} m` },
      ],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: {
        baseQuantity: `${baseRolls} rolls`,
        wasteQuantity: `${rollsNeeded - baseRolls} rolls`,
        totalWithWaste: `${rollsNeeded} rolls`,
        wastePercent: wastePct,
      },
    };
  }

  const coverage = Math.max(1, sanitizePositive(input.coverageSqmPerLitre, 10));
  const primerCov = Math.max(1, sanitizePositive(input.primerCoverageSqmPerLitre, 11));

  const baseLitres = (totalPaintableAreaSqm * coats) / coverage;
  const totalLitres = baseLitres * (1 + wastePct / 100);
  const totalUsGallons = totalLitres / 3.785411784;

  const primerLitres = input.includePrimer ? (totalPaintableAreaSqm / primerCov) * (1 + wastePct / 100) : 0;
  const primerUsGallons = primerLitres / 3.785411784;

  const paintCost = totalLitres * sanitizePositive(input.costPerLitre, 0);
  const primerCost = primerLitres * sanitizePositive(input.primerCostPerLitre, 0);
  const totalCost = paintCost + primerCost;

  // Suggest optimal can pack (4L / 1L or 1 gal / quart)
  const fourLitreCans = Math.floor(totalLitres / 4);
  const remainderAfter4L = Math.ceil(totalLitres - fourLitreCans * 4);

  return {
    primaryMetrics: [
      {
        label: `Paint Required (${coats} coat${coats > 1 ? "s" : ""})`,
        value: formatNum(totalLitres, 2),
        unit: "L",
        highlight: true,
        sublabel: `${formatNum(totalUsGallons, 2)} US gal | ${formatNum(totalLitres / 4.54609, 2)} UK gal`,
      },
      {
        label: "Total Paintable Area",
        value: formatNum(totalPaintableAreaSqm, 2),
        unit: "m²",
        sublabel: `${formatNum(totalPaintableAreaSqm / 0.09290304, 1)} sq ft`,
      },
      {
        label: input.includePrimer ? "Primer Required (1 coat)" : "Recommended Can Split",
        value: input.includePrimer ? formatNum(primerLitres, 2) : `${fourLitreCans}×4L + ${remainderAfter4L}×1L`,
        unit: input.includePrimer ? "L" : "",
        sublabel: input.includePrimer ? `${formatNum(primerUsGallons, 2)} US gal` : `${Math.ceil(totalUsGallons)} × 1-gal cans`,
      },
      ...(totalCost > 0
        ? [{ label: "Estimated Paint Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
        : []),
    ],
    secondaryMetrics: [
      { label: "Net Wall Area", value: formatNum(netWallAreaSqm, 2), unit: "m²" },
      { label: "Ceiling Area Included", value: formatNum(ceilingAreaSqm, 2), unit: "m²" },
      { label: "Doors & Windows Deducted", value: formatNum(totalDeduct, 2), unit: "m²" },
      { label: "Coverage Rate Used", value: formatNum(coverage, 1), unit: "m²/L" },
    ],
    materialTable: [
      {
        item: `Topcoat Paint (${coats} coats)`,
        quantity: `${formatNum(totalLitres, 2)} L`,
        unit: `${formatNum(totalUsGallons, 2)} US gal`,
        notes: `${coverage} m²/L coverage (${formatNum(coverage * 40.7458, 0)} sq ft/gal) + ${wastePct}% margin`,
        estimatedCost: paintCost > 0 ? paintCost : undefined,
      },
      ...(input.includePrimer
        ? [
            {
              item: "Primer / Undercoat (1 coat)",
              quantity: `${formatNum(primerLitres, 2)} L`,
              unit: `${formatNum(primerUsGallons, 2)} US gal`,
              notes: `${primerCov} m²/L coverage + ${wastePct}% margin`,
              estimatedCost: primerCost > 0 ? primerCost : undefined,
            },
          ]
        : []),
    ],
    formulaSteps: [
      {
        label: "Net Paintable Surface Area",
        formula: "A_paint = (2(L+W)×H - Deductions) + A_ceiling",
        substituted: `(${formatNum(grossWallAreaSqm, 2)} - ${formatNum(totalDeduct, 2)}) + ${formatNum(ceilingAreaSqm, 2)}`,
        result: `${formatNum(totalPaintableAreaSqm, 2)} m²`,
      },
      {
        label: "Paint Volume Required",
        formula: "Litres = ((A_paint × Coats) / Coverage) × (1 + Waste%/100)",
        substituted: `((${formatNum(totalPaintableAreaSqm, 2)} × ${coats}) / ${coverage}) × ${formatNum(1 + wastePct / 100, 2)}`,
        result: `${formatNum(totalLitres, 2)} L (${formatNum(totalUsGallons, 2)} US gal)`,
      },
    ],
    assumptions: [
      `Assumed paint spreading rate of ${coverage} m²/L (${formatNum(coverage * 40.75, 0)} sq ft/US gal). Porous, textured, or exterior stucco surfaces require 15–30% lower coverage rates.`,
      `Standard door deduction ${input.doorAreaSqm} m² and window deduction ${input.windowAreaSqm} m² applied.`,
    ],
    diagramDimensions: [
      { label: "Length", value: `${formatNum(lM, 2)} m` },
      { label: "Width", value: `${formatNum(wM, 2)} m` },
      { label: "Height", value: `${formatNum(hM, 2)} m` },
    ],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
    wasteImpact: {
      baseQuantity: `${formatNum(baseLitres, 2)} L`,
      wasteQuantity: `${formatNum(totalLitres - baseLitres, 2)} L`,
      totalWithWaste: `${formatNum(totalLitres, 2)} L`,
      wastePercent: wastePct,
    },
  };
}
