import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface RoofingInput {
  variant?: string;
  buildingLength: number;
  buildingLengthUnit: LengthUnit;
  buildingWidth: number;
  buildingWidthUnit: LengthUnit;
  overhang: number;
  overhangUnit: LengthUnit;
  roofType: "gable" | "hip" | "shed" | "flat";
  pitchMode: "rise_12" | "degrees";
  pitchRisePer12: number; // e.g., 4 for 4:12
  pitchDegrees: number; // e.g., 18.43 deg
  wastePercent: number;
  // Material specs
  shingleBundlesPerSquare: number; // default 3 (1 square = 100 sq ft = 9.2903 m²)
  metalSheetEffectiveWidthM: number; // default 0.91 m (36 in)
  metalSheetLengthM: number; // default 3.0 m
  roofTilesPerSqm: number; // default 10.5
  costPerSqm?: number;
  costPerBundle?: number;
  gutterCostPerMeter?: number;
  region: RegionCode;
}

export function calculateRoofing(input: RoofingInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const lenM = toMeters(sanitizePositive(input.buildingLength), input.buildingLengthUnit);
  const widM = toMeters(sanitizePositive(input.buildingWidth), input.buildingWidthUnit);
  const overM = toMeters(sanitizePositive(input.overhang), input.overhangUnit);

  // Footprint including eaves overhang on all sides
  const planLenM = lenM + 2 * overM;
  const planWidM = widM + 2 * overM;
  const footprintAreaSqm = planLenM * planWidM;

  let pitchRatio = 0; // rise / 12
  let pitchDeg = 0;
  if (input.roofType === "flat") {
    pitchRatio = 0.25;
    pitchDeg = (Math.atan(0.25 / 12) * 180) / Math.PI;
  } else if (input.pitchMode === "degrees") {
    pitchDeg = Math.min(75, sanitizePositive(input.pitchDegrees, 22));
    pitchRatio = Math.tan((pitchDeg * Math.PI) / 180) * 12;
  } else {
    pitchRatio = Math.min(24, sanitizePositive(input.pitchRisePer12, 4));
    pitchDeg = (Math.atan(pitchRatio / 12) * 180) / Math.PI;
  }

  const pitchMultiplier = Math.sqrt(1 + Math.pow(pitchRatio / 12, 2));
  const netRoofAreaSqm = footprintAreaSqm * pitchMultiplier;

  const defaultWaste = input.roofType === "hip" ? 15 : 10;
  const wastePct = Math.min(40, sanitizePositive(input.wastePercent, defaultWaste));
  const totalRoofAreaSqm = netRoofAreaSqm * (1 + wastePct / 100);
  const totalRoofAreaSqft = totalRoofAreaSqm / 0.09290304;
  const roofingSquares = totalRoofAreaSqft / 100;

  // Shingles
  const bundlesPerSq = Math.max(1, sanitizePositive(input.shingleBundlesPerSquare, 3));
  const shingleBundles = Math.ceil(roofingSquares * bundlesPerSq);

  // Metal roofing sheets
  const sheetW = Math.max(0.3, sanitizePositive(input.metalSheetEffectiveWidthM, 0.91));
  const sheetL = Math.max(1, sanitizePositive(input.metalSheetLengthM, 3.0));
  const metalSheets = Math.ceil(totalRoofAreaSqm / (sheetW * sheetL));

  // Roof tiles
  const tilesPerSqm = Math.max(1, sanitizePositive(input.roofTilesPerSqm, 10.5));
  const roofTilesCount = Math.ceil(totalRoofAreaSqm * tilesPerSqm);

  // Gutter length
  const gutterLengthM =
    input.roofType === "gable"
      ? 2 * planLenM
      : input.roofType === "shed"
        ? planLenM
        : 2 * (planLenM + planWidM);
  const downspouts = Math.max(2, Math.ceil(gutterLengthM / 10));

  // Ridge length estimate
  const ridgeLengthM =
    input.roofType === "gable"
      ? planLenM
      : input.roofType === "hip"
        ? Math.max(0, planLenM - planWidM) + 2 * Math.sqrt(2) * (planWidM / 2) * pitchMultiplier
        : 0;

  const costPerSqm = sanitizePositive(input.costPerSqm, 0);
  const costPerBundle = sanitizePositive(input.costPerBundle, 0);
  const gutterCostPerM = sanitizePositive(input.gutterCostPerMeter, 0);
  const roofMaterialCost = costPerBundle > 0 ? shingleBundles * costPerBundle : totalRoofAreaSqm * costPerSqm;
  const gutterCost = gutterLengthM * gutterCostPerM;
  const totalCost = roofMaterialCost + gutterCost;

  const variant = input.variant ?? "roofing";
  const riseRunPercent = (pitchRatio / 12) * 100;

  const primaryMetrics =
    variant === "pitch" || variant === "slope"
      ? [
          { label: "Roof Pitch", value: `${formatNum(pitchRatio, 1)} : 12`, unit: "", highlight: true, sublabel: `Slope angle ${formatNum(pitchDeg, 1)}°` },
          { label: "Slope Grade", value: `${formatNum(riseRunPercent, 1)}%`, unit: "", sublabel: "Vertical rise per 100 horizontal" },
          { label: "Pitch Multiplier", value: formatNum(pitchMultiplier, 4), unit: "×", sublabel: "Footprint-to-sloped area factor" },
          { label: "True Sloped Roof Area", value: formatNum(netRoofAreaSqm, 2), unit: "m²", sublabel: `${formatNum(netRoofAreaSqm / 0.09290304, 0)} sq ft` },
        ]
      : variant === "gutter"
        ? [
            { label: "Total Gutter Length", value: formatNum(gutterLengthM, 2), unit: "m", highlight: true, sublabel: `${formatNum(gutterLengthM / 0.3048, 1)} ft` },
            { label: "Recommended Downspouts", value: `${downspouts}`, unit: "units", sublabel: "Approx. 1 per 10 m (33 ft) of eave" },
            { label: "Roof Catchment Area", value: formatNum(footprintAreaSqm, 2), unit: "m²", sublabel: "Horizontal plan projection" },
            ...(totalCost > 0
              ? [{ label: "Estimated Gutter Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
              : []),
          ]
        : [
            {
              label: `Total Roof Area (with ${wastePct}% waste)`,
              value: formatNum(totalRoofAreaSqm, 2),
              unit: "m²",
              highlight: true,
              sublabel: `${formatNum(totalRoofAreaSqft, 0)} sq ft (${formatNum(roofingSquares, 1)} squares)`,
            },
            {
              label: variant === "metal" ? "Metal Roofing Sheets" : variant === "tile" ? "Roof Tiles Required" : "Shingle Bundles",
              value:
                variant === "metal"
                  ? `${metalSheets}`
                  : variant === "tile"
                    ? roofTilesCount.toLocaleString("en-US")
                    : `${shingleBundles}`,
              unit: variant === "metal" ? "sheets" : variant === "tile" ? "tiles" : "bundles",
              sublabel:
                variant === "metal"
                  ? `At ${sheetW}×${sheetL} m effective cover`
                  : variant === "tile"
                    ? `At ${tilesPerSqm} tiles/m²`
                    : `${bundlesPerSq} bundles per 100 sq ft square`,
            },
            {
              label: "Pitch & Multiplier",
              value: `${formatNum(pitchRatio, 1)}:12 (${formatNum(pitchDeg, 1)}°)`,
              unit: `×${formatNum(pitchMultiplier, 3)}`,
              sublabel: `Net sloped area: ${formatNum(netRoofAreaSqm, 2)} m²`,
            },
            ...(totalCost > 0
              ? [{ label: "Estimated Material Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
              : []),
          ];

  return {
    primaryMetrics,
    secondaryMetrics: [
      { label: "Plan Footprint (incl. overhang)", value: formatNum(footprintAreaSqm, 2), unit: "m²" },
      { label: "Roofing Squares (100 sq ft)", value: formatNum(roofingSquares, 2), unit: "squares" },
      { label: "Shingle Bundles (3/sq)", value: `${shingleBundles}`, unit: "bundles" },
      { label: "Underlayment Rolls (~92 m²/roll)", value: `${Math.ceil((totalRoofAreaSqm * 1.1) / 92)}`, unit: "rolls" },
      { label: "Gutter Eave Length", value: formatNum(gutterLengthM, 2), unit: "m" },
      ...(ridgeLengthM > 0 ? [{ label: "Ridge / Hip Linear Length", value: formatNum(ridgeLengthM, 2), unit: "m" }] : []),
    ],
    materialTable: [
      {
        item: "Asphalt Shingles (Alternative)",
        quantity: `${shingleBundles} bundles`,
        unit: `${formatNum(roofingSquares, 2)} squares`,
        notes: `${bundlesPerSq} bundles/square`,
        estimatedCost: variant !== "metal" && variant !== "tile" && roofMaterialCost > 0 ? roofMaterialCost : undefined,
      },
      {
        item: "Corrugated / Standing-Seam Metal Sheets",
        quantity: `${metalSheets} sheets`,
        unit: `${formatNum(totalRoofAreaSqm, 2)} m²`,
        notes: `Effective sheet area ${formatNum(sheetW * sheetL, 2)} m²`,
        estimatedCost: variant === "metal" && roofMaterialCost > 0 ? roofMaterialCost : undefined,
      },
      {
        item: "Clay / Concrete Roof Tiles",
        quantity: `${roofTilesCount.toLocaleString("en-US")} tiles`,
        unit: `${tilesPerSqm} tiles/m²`,
        notes: `Includes ${wastePct}% cut/breakage allowance`,
        estimatedCost: variant === "tile" && roofMaterialCost > 0 ? roofMaterialCost : undefined,
      },
      {
        item: "Gutters & Downspouts",
        quantity: `${formatNum(gutterLengthM, 2)} m gutter`,
        unit: `${downspouts} downspouts`,
        notes: "Eave runs only (excludes valleys)",
        estimatedCost: gutterCost > 0 ? gutterCost : undefined,
      },
    ],
    formulaSteps: [
      {
        label: "Footprint With Overhang",
        formula: "A_plan = (L + 2×Overhang) × (W + 2×Overhang)",
        substituted: `(${formatNum(lenM, 2)} + 2×${formatNum(overM, 2)}) × (${formatNum(widM, 2)} + 2×${formatNum(overM, 2)})`,
        result: `${formatNum(footprintAreaSqm, 2)} m²`,
      },
      {
        label: "Slope Pitch Multiplier",
        formula: "M_pitch = √(1 + (Rise / 12)²)",
        substituted: `√(1 + (${formatNum(pitchRatio, 2)} / 12)²)`,
        result: `${formatNum(pitchMultiplier, 4)} (${formatNum(pitchDeg, 1)}°)`,
      },
      {
        label: "Sloped Area With Waste",
        formula: "A_total = A_plan × M_pitch × (1 + Waste%/100)",
        substituted: `${formatNum(footprintAreaSqm, 2)} × ${formatNum(pitchMultiplier, 4)} × ${formatNum(1 + wastePct / 100, 2)}`,
        result: `${formatNum(totalRoofAreaSqm, 2)} m² (${formatNum(roofingSquares, 2)} squares)`,
      },
    ],
    assumptions: [
      `Roof geometry assumes a regular rectangular footprint with uniform ${formatNum(pitchRatio, 1)}:12 pitch.`,
      "Complex roofs with dormers, skylights, or intersecting valleys require higher waste factors (15–20%).",
    ],
    diagramDimensions: [
      { label: "Span", value: `${formatNum(planWidM, 2)} m` },
      { label: "Length", value: `${formatNum(planLenM, 2)} m` },
      { label: "Pitch", value: `${formatNum(pitchRatio, 1)}:12` },
    ],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
    wasteImpact: {
      baseQuantity: `${formatNum(netRoofAreaSqm, 2)} m²`,
      wasteQuantity: `${formatNum(totalRoofAreaSqm - netRoofAreaSqm, 2)} m²`,
      totalWithWaste: `${formatNum(totalRoofAreaSqm, 2)} m²`,
      wastePercent: wastePct,
    },
  };
}
