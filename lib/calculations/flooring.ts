import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface FlooringInput {
  variant?: string;
  roomLength: number;
  roomLengthUnit: LengthUnit;
  roomWidth: number;
  roomWidthUnit: LengthUnit;
  deductionAreaSqm: number;
  tileLengthMm: number;
  tileWidthMm: number;
  tileThicknessMm: number;
  groutJointMm: number;
  pattern: "straight" | "diagonal" | "herringbone";
  customWastePercent?: number;
  tilesPerBox: number;
  boxCoverageSqm: number; // used for hardwood/laminate/vinyl
  adhesiveCoverageKgPerSqm: number; // default 4.5 kg/m²
  costPerSqm?: number;
  costPerBox?: number;
  adhesiveCostPer20KgBag?: number;
  groutCostPer5KgBag?: number;
  region: RegionCode;
}

const PATTERN_WASTE_DEFAULTS: Record<FlooringInput["pattern"], number> = {
  straight: 10,
  diagonal: 15,
  herringbone: 18,
};

export function calculateFlooring(input: FlooringInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const lM = toMeters(sanitizePositive(input.roomLength), input.roomLengthUnit);
  const wM = toMeters(sanitizePositive(input.roomWidth), input.roomWidthUnit);
  const grossAreaSqm = lM * wM;
  const deduction = Math.min(grossAreaSqm, sanitizePositive(input.deductionAreaSqm, 0));
  const netAreaSqm = Math.max(0, grossAreaSqm - deduction);

  const defaultWaste = PATTERN_WASTE_DEFAULTS[input.pattern ?? "straight"];
  const wastePct =
    input.customWastePercent !== undefined && input.customWastePercent >= 0
      ? Math.min(50, sanitizePositive(input.customWastePercent, defaultWaste))
      : defaultWaste;

  const areaWithWasteSqm = netAreaSqm * (1 + wastePct / 100);
  const areaWithWasteSqft = areaWithWasteSqm / 0.09290304;

  const variant = input.variant ?? "tile";
  const isPlankOrRoll = ["carpet", "hardwood", "laminate", "vinyl"].includes(variant);

  if (isPlankOrRoll) {
    const boxCov = Math.max(0.2, sanitizePositive(input.boxCoverageSqm, variant === "carpet" ? 4.0 : 2.2));
    const unitsNeeded = Math.ceil(areaWithWasteSqm / boxCov);
    const baseUnits = Math.ceil(netAreaSqm / boxCov);
    const costPerSqm = sanitizePositive(input.costPerSqm, 0);
    const costPerBox = sanitizePositive(input.costPerBox, 0);
    const totalCost = costPerBox > 0 ? unitsNeeded * costPerBox : areaWithWasteSqm * costPerSqm;
    const unitLabel = variant === "carpet" ? "rolls / cuts" : "boxes / packs";

    return {
      primaryMetrics: [
        {
          label: `Total Area (with ${wastePct}% waste)`,
          value: formatNum(areaWithWasteSqm, 2),
          unit: "m²",
          highlight: true,
          sublabel: `${formatNum(areaWithWasteSqft, 1)} sq ft`,
        },
        {
          label: `Estimated ${variant === "carpet" ? "Carpet" : "Flooring"} Packs`,
          value: `${unitsNeeded}`,
          unit: unitLabel,
          sublabel: `At ${formatNum(boxCov, 2)} m² per pack/unit`,
        },
        {
          label: "Net Room Area",
          value: formatNum(netAreaSqm, 2),
          unit: "m²",
          sublabel: `${formatNum(netAreaSqm / 0.09290304, 1)} sq ft`,
        },
        ...(totalCost > 0
          ? [
              {
                label: "Estimated Material Cost",
                value: formatCurrency(totalCost, preset.currencySymbol),
                unit: preset.currencyCode,
              },
            ]
          : []),
      ],
      secondaryMetrics: [
        { label: "Room Perimeter (Baseboard/Trim)", value: formatNum(2 * (lM + wM), 2), unit: "m" },
        { label: "Underlayment Area", value: formatNum(areaWithWasteSqm, 2), unit: "m²" },
        { label: "Waste Allowance", value: formatNum(areaWithWasteSqm - netAreaSqm, 2), unit: "m²" },
      ],
      materialTable: [
        {
          item: variant === "carpet" ? "Carpet Material" : `${variant.charAt(0).toUpperCase() + variant.slice(1)} Flooring`,
          quantity: `${unitsNeeded} ${unitLabel} (${formatNum(areaWithWasteSqm, 2)} m²)`,
          unit: `${formatNum(areaWithWasteSqft, 1)} sq ft`,
          notes: `Includes ${wastePct}% ${input.pattern} cutting waste`,
          estimatedCost: totalCost > 0 ? totalCost : undefined,
        },
        {
          item: "Underlayment / Moisture Barrier",
          quantity: `${formatNum(netAreaSqm * 1.05, 2)} m²`,
          unit: `${formatNum((netAreaSqm * 1.05) / 0.09290304, 1)} sq ft`,
          notes: "Includes 5% overlap allowance at seams",
        },
        {
          item: "Skirting / Baseboard Trim",
          quantity: `${formatNum(2 * (lM + wM) * 1.05, 2)} m`,
          unit: `${formatNum((2 * (lM + wM) * 1.05) / 0.3048, 1)} ft`,
          notes: "Room perimeter + 5% mitre cut allowance",
        },
      ],
      formulaSteps: [
        {
          label: "Net Area",
          formula: "A_net = (L × W) - A_deduct",
          substituted: `(${formatNum(lM, 2)} × ${formatNum(wM, 2)}) - ${formatNum(deduction, 2)}`,
          result: `${formatNum(netAreaSqm, 2)} m²`,
        },
        {
          label: "Area With Cutting Waste",
          formula: "A_total = A_net × (1 + Waste% / 100)",
          substituted: `${formatNum(netAreaSqm, 2)} × (1 + ${wastePct} / 100)`,
          result: `${formatNum(areaWithWasteSqm, 2)} m² (${formatNum(areaWithWasteSqft, 1)} sq ft)`,
        },
        {
          label: "Packs / Boxes Needed",
          formula: "Packs = ceil(A_total / Coverage_per_pack)",
          substituted: `ceil(${formatNum(areaWithWasteSqm, 2)} / ${formatNum(boxCov, 2)})`,
          result: `${unitsNeeded} ${unitLabel}`,
        },
      ],
      assumptions: [
        `Pattern/layout waste set to ${wastePct}%. Carpet roll widths may add extra seam waste depending on room dimensions.`,
        "Always check manufacturer box coverage (m² or sq ft per carton) before placing final orders.",
      ],
      diagramDimensions: [
        { label: "Length", value: `${formatNum(lM, 2)} m` },
        { label: "Width", value: `${formatNum(wM, 2)} m` },
        { label: "Area", value: `${formatNum(netAreaSqm, 2)} m²` },
      ],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: {
        baseQuantity: `${baseUnits} packs (${formatNum(netAreaSqm, 2)} m²)`,
        wasteQuantity: `${unitsNeeded - baseUnits} packs (${formatNum(areaWithWasteSqm - netAreaSqm, 2)} m²)`,
        totalWithWaste: `${unitsNeeded} packs (${formatNum(areaWithWasteSqm, 2)} m²)`,
        wastePercent: wastePct,
      },
    };
  }

  // Tile, adhesive, grout calculations
  const tileLM = Math.max(0.01, sanitizePositive(input.tileLengthMm, 600) / 1000);
  const tileWM = Math.max(0.01, sanitizePositive(input.tileWidthMm, 600) / 1000);
  const tileThickMm = Math.max(3, sanitizePositive(input.tileThicknessMm, 9));
  const groutJointMm = Math.max(0.5, sanitizePositive(input.groutJointMm, 3));
  const groutJointM = groutJointMm / 1000;

  const tileAreaWithJointSqm = (tileLM + groutJointM) * (tileWM + groutJointM);
  const baseTilesExact = tileAreaWithJointSqm > 0 ? netAreaSqm / tileAreaWithJointSqm : 0;
  const baseTiles = Math.ceil(baseTilesExact);
  const totalTiles = Math.ceil(baseTilesExact * (1 + wastePct / 100));
  const tilesPerBox = Math.max(1, Math.round(sanitizePositive(input.tilesPerBox, 4)));
  const boxesNeeded = Math.ceil(totalTiles / tilesPerBox);

  // Tile adhesive: ~4.5 kg/m² average notched trowel
  const adhesiveRate = sanitizePositive(input.adhesiveCoverageKgPerSqm, 4.5) || 4.5;
  const adhesiveKg = netAreaSqm * adhesiveRate * 1.05;
  const adhesiveBags20Kg = Math.ceil(adhesiveKg / 20);

  // Grout formula: ((L + W) / (L * W)) * jointWidth(mm) * tileThickness(mm) * 1.6 (kg/L) * 1.1 waste
  const tileLMm = tileLM * 1000;
  const tileWMm = tileWM * 1000;
  const groutKgPerSqm = ((tileLMm + tileWMm) / (tileLMm * tileWMm)) * groutJointMm * tileThickMm * 1.6;
  const groutKg = netAreaSqm * groutKgPerSqm * 1.1;
  const groutBags5Kg = Math.ceil(groutKg / 5);

  const costPerSqm = sanitizePositive(input.costPerSqm, 0);
  const costPerBox = sanitizePositive(input.costPerBox, 0);
  const tileCost = costPerBox > 0 ? boxesNeeded * costPerBox : areaWithWasteSqm * costPerSqm;
  const adhesiveCost = adhesiveBags20Kg * sanitizePositive(input.adhesiveCostPer20KgBag, 0);
  const groutCost = groutBags5Kg * sanitizePositive(input.groutCostPer5KgBag, 0);
  const totalCost = tileCost + adhesiveCost + groutCost;

  return {
    primaryMetrics: [
      {
        label: `Tiles Needed (with ${wastePct}% waste)`,
        value: totalTiles.toLocaleString("en-US"),
        unit: "tiles",
        highlight: true,
        sublabel: `${baseTiles.toLocaleString("en-US")} net + ${totalTiles - baseTiles} waste`,
      },
      {
        label: `Boxes Required (${tilesPerBox} tiles/box)`,
        value: `${boxesNeeded}`,
        unit: "boxes",
        sublabel: `Total covered: ${formatNum(areaWithWasteSqm, 2)} m²`,
      },
      {
        label: "Tile Adhesive",
        value: formatNum(adhesiveKg, 1),
        unit: "kg",
        sublabel: `${adhesiveBags20Kg} × 20 kg bags (@ ${adhesiveRate} kg/m²)`,
      },
      {
        label: "Tile Grout",
        value: formatNum(groutKg, 1),
        unit: "kg",
        sublabel: `${groutBags5Kg} × 5 kg bags (${groutJointMm} mm joint)`,
      },
    ],
    secondaryMetrics: [
      { label: "Net Tiled Area", value: formatNum(netAreaSqm, 2), unit: "m²" },
      { label: "Net Tiled Area (sq ft)", value: formatNum(netAreaSqm / 0.09290304, 1), unit: "sq ft" },
      { label: "Tile Size", value: `${(tileLM * 1000).toFixed(0)} × ${(tileWM * 1000).toFixed(0)}`, unit: "mm" },
      ...(totalCost > 0
        ? [{ label: "Estimated Material Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
        : []),
    ],
    materialTable: [
      {
        item: "Ceramic / Porcelain Tiles",
        quantity: `${totalTiles.toLocaleString("en-US")} tiles (${boxesNeeded} boxes)`,
        unit: `${formatNum(areaWithWasteSqm, 2)} m²`,
        notes: `${input.pattern} layout (+${wastePct}% waste)`,
        estimatedCost: tileCost > 0 ? tileCost : undefined,
      },
      {
        item: "Thin-Set Tile Adhesive",
        quantity: `${formatNum(adhesiveKg, 1)} kg`,
        unit: `${adhesiveBags20Kg} bags (20 kg)`,
        notes: `Assumes ${adhesiveRate} kg/m² consumption + 5% margin`,
        estimatedCost: adhesiveCost > 0 ? adhesiveCost : undefined,
      },
      {
        item: "Cementitious / Epoxy Grout",
        quantity: `${formatNum(groutKg, 1)} kg`,
        unit: `${groutBags5Kg} bags (5 kg)`,
        notes: `${groutJointMm} mm joint, ${tileThickMm} mm tile thickness, 1.6 density`,
        estimatedCost: groutCost > 0 ? groutCost : undefined,
      },
    ],
    formulaSteps: [
      {
        label: "Net Tiling Area",
        formula: "A_net = (L_room × W_room) - A_deduct",
        substituted: `(${formatNum(lM, 2)} × ${formatNum(wM, 2)}) - ${formatNum(deduction, 2)}`,
        result: `${formatNum(netAreaSqm, 2)} m²`,
      },
      {
        label: "Tiles Required (Including Joint & Waste)",
        formula: "N_tiles = ceil((A_net / ((L_tile + j) × (W_tile + j))) × (1 + Waste%/100))",
        substituted: `ceil((${formatNum(netAreaSqm, 2)} / ${formatNum(tileAreaWithJointSqm, 4)}) × ${formatNum(1 + wastePct / 100, 2)})`,
        result: `${totalTiles} tiles (${boxesNeeded} boxes)`,
      },
      {
        label: "Grout Consumption Estimate",
        formula: "G = A_net × ((L+W)/(L×W)) × j × t × 1.6 × 1.1",
        substituted: `${formatNum(netAreaSqm, 2)} × ${formatNum(groutKgPerSqm, 3)} kg/m² × 1.1`,
        result: `${formatNum(groutKg, 1)} kg`,
      },
    ],
    assumptions: [
      `Tile pattern "${input.pattern}" applies ${wastePct}% cutting & breakage allowance.`,
      `Adhesive coverage assumed at ${adhesiveRate} kg/m² (typical for 8–10 mm notched trowel); large-format tiles requiring back-buttering use more.`,
      "Grout calculation uses standard cementitious grout specific gravity of 1.60.",
    ],
    diagramDimensions: [
      { label: "Length", value: `${formatNum(lM, 2)} m` },
      { label: "Width", value: `${formatNum(wM, 2)} m` },
      { label: "Tile", value: `${(tileLM * 1000).toFixed(0)}×${(tileWM * 1000).toFixed(0)} mm` },
    ],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
    wasteImpact: {
      baseQuantity: `${baseTiles} tiles`,
      wasteQuantity: `${totalTiles - baseTiles} tiles`,
      totalWithWaste: `${totalTiles} tiles`,
      wastePercent: wastePct,
    },
  };
}
