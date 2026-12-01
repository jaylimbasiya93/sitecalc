import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface MasonryInput {
  variant?: string;
  wallLength: number;
  wallLengthUnit: LengthUnit;
  wallHeight: number;
  wallHeightUnit: LengthUnit;
  wallThickness: number;
  wallThicknessUnit: LengthUnit;
  unitLengthMm: number;
  unitWidthMm: number;
  unitHeightMm: number;
  mortarJointMm: number;
  openingsAreaSqm: number;
  mortarRatioSand: number; // 1 : N (e.g., 4, 5, 6)
  dryMortarFactor: number; // default 1.33
  wastePercent: number;
  cementBagWeightKg: number;
  unitCostPerPiece?: number;
  cementCostPerBag?: number;
  sandCostPerCum?: number;
  region: RegionCode;
}

export function calculateMasonry(input: MasonryInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const wallLenM = toMeters(sanitizePositive(input.wallLength), input.wallLengthUnit);
  const wallHtM = toMeters(sanitizePositive(input.wallHeight), input.wallHeightUnit);
  const wallThickM = toMeters(sanitizePositive(input.wallThickness), input.wallThicknessUnit);

  const unitLM = sanitizePositive(input.unitLengthMm, preset.standardBrickMm.length) / 1000;
  const unitWM = sanitizePositive(input.unitWidthMm, preset.standardBrickMm.width) / 1000;
  const unitHM = sanitizePositive(input.unitHeightMm, preset.standardBrickMm.height) / 1000;
  const jointM = sanitizePositive(input.mortarJointMm, preset.mortarJointMm) / 1000;

  const grossWallAreaSqm = wallLenM * wallHtM;
  const openings = Math.min(grossWallAreaSqm, sanitizePositive(input.openingsAreaSqm, 0));
  const netWallAreaSqm = Math.max(0, grossWallAreaSqm - openings);
  const netWallVolumeCum = netWallAreaSqm * wallThickM;

  const wastePct = Math.min(50, sanitizePositive(input.wastePercent, 5));
  const dryFactor = Math.max(1.1, Math.min(1.6, sanitizePositive(input.dryMortarFactor, 1.33)));
  const sandRatio = Math.max(1, sanitizePositive(input.mortarRatioSand, 5));
  const cemBagKg = sanitizePositive(input.cementBagWeightKg, preset.cementBagWeightKg) || preset.cementBagWeightKg;

  // Volume-based masonry calculation (handles half-brick, full-brick, and block walls accurately)
  const unitWithMortarVol = (unitLM + jointM) * (unitWM + jointM) * (unitHM + jointM);
  const netUnitVol = unitLM * unitWM * unitHM;

  const baseUnitsExact = unitWithMortarVol > 0 ? netWallVolumeCum / unitWithMortarVol : 0;
  const baseUnits = Math.ceil(baseUnitsExact);
  const wasteUnits = Math.ceil(baseUnitsExact * (wastePct / 100));
  const totalUnits = Math.ceil(baseUnitsExact * (1 + wastePct / 100));

  // Wet mortar volume = Wall volume - actual solid units volume
  const solidUnitsVolumeCum = baseUnitsExact * netUnitVol;
  const wetMortarCum = Math.max(0, netWallVolumeCum - solidUnitsVolumeCum) * (1 + wastePct / 100);
  const dryMortarCum = wetMortarCum * dryFactor;

  const totalMortarParts = 1 + sandRatio;
  const cementVolCum = dryMortarCum * (1 / totalMortarParts);
  const sandVolCum = dryMortarCum * (sandRatio / totalMortarParts);

  const cementKg = cementVolCum * 1440;
  const cementBags = Math.ceil(cementKg / cemBagKg);
  const sandKg = sandVolCum * 1600;

  // Costing
  const unitCost = sanitizePositive(input.unitCostPerPiece, 0);
  const cemCost = sanitizePositive(input.cementCostPerBag, 0);
  const sandCost = sanitizePositive(input.sandCostPerCum, 0);

  const unitsTotalCost = unitCost * totalUnits;
  const cementTotalCost = cemCost * cementBags;
  const sandTotalCost = sandCost * sandVolCum;
  const totalEstimatedCost = unitsTotalCost + cementTotalCost + sandTotalCost;

  const unitName =
    input.variant === "aac-block"
      ? "AAC Blocks"
      : input.variant === "cinder-block" || input.variant === "concrete-block" || input.variant === "block-cost"
        ? "Concrete / Cinder Blocks"
        : "Bricks";

  const primaryMetrics = [
    {
      label: `${unitName} Needed (with ${wastePct}% waste)`,
      value: totalUnits.toLocaleString("en-US"),
      unit: "units",
      highlight: true,
      sublabel: `${baseUnits.toLocaleString("en-US")} net + ${wasteUnits.toLocaleString("en-US")} waste allowance`,
    },
    {
      label: "Net Wall Area",
      value: formatNum(netWallAreaSqm, 2),
      unit: "m²",
      sublabel: `${formatNum(netWallAreaSqm / 0.09290304, 1)} sq ft (after openings)`,
    },
    {
      label: "Wet Mortar Volume",
      value: formatNum(wetMortarCum, 3),
      unit: "m³",
      sublabel: `Dry volume: ${formatNum(dryMortarCum, 3)} m³ (1:${sandRatio})`,
    },
    {
      label: `Cement Bags (${formatNum(cemBagKg, 1)} kg)`,
      value: `${cementBags}`,
      unit: "bags",
      sublabel: `${formatNum(cementKg, 0)} kg total for mortar`,
    },
  ];

  const secondaryMetrics = [
    { label: "Gross Wall Area", value: formatNum(grossWallAreaSqm, 2), unit: "m²" },
    { label: "Openings Deducted", value: formatNum(openings, 2), unit: "m²" },
    { label: "Masonry Wall Volume", value: formatNum(netWallVolumeCum, 3), unit: "m³" },
    { label: "Mortar Sand Required", value: formatNum(sandVolCum, 3), unit: "m³" },
    { label: "Sand Weight (~1600 kg/m³)", value: formatNum(sandKg / 1000, 2), unit: "metric tons" },
    ...(totalEstimatedCost > 0
      ? [{ label: "Estimated Material Cost", value: formatCurrency(totalEstimatedCost, preset.currencySymbol), unit: preset.currencyCode }]
      : []),
  ];

  const materialTable = [
    {
      item: unitName,
      quantity: totalUnits.toLocaleString("en-US"),
      unit: "pieces",
      notes: `Nominal size ${(unitLM * 1000).toFixed(0)}×${(unitWM * 1000).toFixed(0)}×${(unitHM * 1000).toFixed(0)} mm + ${(jointM * 1000).toFixed(1)} mm joint`,
      estimatedCost: unitsTotalCost > 0 ? unitsTotalCost : undefined,
    },
    {
      item: `Mortar Cement (1:${sandRatio})`,
      quantity: `${cementBags} bags`,
      unit: `${formatNum(cementKg, 1)} kg`,
      notes: "1440 kg/m³ cement bulk density",
      estimatedCost: cementTotalCost > 0 ? cementTotalCost : undefined,
    },
    {
      item: "Mortar Sand",
      quantity: `${formatNum(sandVolCum, 3)} m³`,
      unit: `${formatNum(sandKg / 1000, 2)} metric tons`,
      notes: `1600 kg/m³ dry sand density; dry factor ${dryFactor}`,
      estimatedCost: sandTotalCost > 0 ? sandTotalCost : undefined,
    },
  ];

  const formulaSteps = [
    {
      label: "Net Wall Area & Volume",
      formula: "V_wall = (L × H - A_openings) × T",
      substituted: `(${formatNum(wallLenM, 2)} × ${formatNum(wallHtM, 2)} - ${formatNum(openings, 2)}) × ${formatNum(wallThickM, 3)}`,
      result: `${formatNum(netWallVolumeCum, 3)} m³ (${formatNum(netWallAreaSqm, 2)} m²)`,
    },
    {
      label: "Unit Volume Including Mortar Joint",
      formula: "V_unit_mortar = (l + j) × (w + j) × (h + j)",
      substituted: `${formatNum(unitLM + jointM, 4)} × ${formatNum(unitWM + jointM, 4)} × ${formatNum(unitHM + jointM, 4)}`,
      result: `${formatNum(unitWithMortarVol, 6)} m³`,
    },
    {
      label: "Units Required With Waste",
      formula: "N_total = ceil((V_wall / V_unit_mortar) × (1 + Waste%/100))",
      substituted: `ceil(${formatNum(baseUnitsExact, 1)} × ${formatNum(1 + wastePct / 100, 2)})`,
      result: `${totalUnits.toLocaleString("en-US")} units`,
    },
    {
      label: "Mortar Volume & Cement/Sand Breakdown",
      formula: "V_dry_mortar = (V_wall - N_net × V_unit) × (1 + Waste%) × Dry_Factor",
      substituted: `(${formatNum(netWallVolumeCum, 3)} - ${formatNum(solidUnitsVolumeCum, 3)}) × ${formatNum(1 + wastePct / 100, 2)} × ${dryFactor}`,
      result: `Wet ${formatNum(wetMortarCum, 3)} m³ → Dry ${formatNum(dryMortarCum, 3)} m³ (${cementBags} bags cement)`,
    },
  ];

  return {
    primaryMetrics,
    secondaryMetrics,
    materialTable,
    formulaSteps,
    assumptions: [
      `Masonry unit dimensions: ${(unitLM * 1000).toFixed(1)} × ${(unitWM * 1000).toFixed(1)} × ${(unitHM * 1000).toFixed(1)} mm with ${(jointM * 1000).toFixed(1)} mm mortar joint.`,
      `Mortar mix ratio 1:${sandRatio} (cement:sand by volume) with dry mortar conversion factor of ${dryFactor} (accounts for voids and shrinkage).`,
      "Bonding pattern cuts and half-bats at wall ends are absorbed into the wastage percentage.",
    ],
    diagramDimensions: [
      { label: "Wall Length", value: `${formatNum(wallLenM, 2)} m` },
      { label: "Wall Height", value: `${formatNum(wallHtM, 2)} m` },
      { label: "Thickness", value: `${formatNum(wallThickM * 1000, 0)} mm` },
    ],
    totalEstimatedCost: totalEstimatedCost > 0 ? totalEstimatedCost : undefined,
    wasteImpact: {
      baseQuantity: `${baseUnits.toLocaleString("en-US")} units`,
      wasteQuantity: `${wasteUnits.toLocaleString("en-US")} units`,
      totalWithWaste: `${totalUnits.toLocaleString("en-US")} units`,
      wastePercent: wastePct,
    },
  };
}
