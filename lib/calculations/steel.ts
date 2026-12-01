import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export type SteelShape = "rebar" | "round-bar" | "square-bar" | "flat-bar" | "pipe" | "plate" | "angle" | "beam" | "rebar-grid";

export interface SteelInput {
  shape: SteelShape;
  diameterMm: number;
  widthMm: number;
  thicknessMm: number;
  outerDiameterMm: number;
  wallThicknessMm: number;
  legAMm: number;
  legBMm: number;
  beamHeightMm: number;
  flangeWidthMm: number;
  flangeThicknessMm: number;
  webThicknessMm: number;
  length: number;
  lengthUnit: LengthUnit;
  quantity: number;
  densityKgPerCum: number; // 7850 default carbon steel
  // Rebar grid parameters
  gridLength: number;
  gridLengthUnit: LengthUnit;
  gridWidth: number;
  gridWidthUnit: LengthUnit;
  spacingXMm: number;
  spacingYMm: number;
  lapSplicePercent: number;
  costPerKg?: number;
  costPerTon?: number;
  region: RegionCode;
}

export function calculateSteel(input: SteelInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const density = sanitizePositive(input.densityKgPerCum, 7850) || 7850;
  const qty = Math.max(1, Math.round(sanitizePositive(input.quantity, 1)));
  const lenM = toMeters(sanitizePositive(input.length), input.lengthUnit);

  const costPerKgInput = sanitizePositive(input.costPerKg, 0);
  const costPerTonInput = sanitizePositive(input.costPerTon, 0);
  const effectiveCostPerKg = costPerKgInput > 0 ? costPerKgInput : costPerTonInput > 0 ? costPerTonInput / 1000 : 0;

  if (input.shape === "rebar-grid") {
    const gLenM = toMeters(sanitizePositive(input.gridLength), input.gridLengthUnit);
    const gWidM = toMeters(sanitizePositive(input.gridWidth), input.gridWidthUnit);
    const spXM = Math.max(0.05, sanitizePositive(input.spacingXMm, 150) / 1000);
    const spYM = Math.max(0.05, sanitizePositive(input.spacingYMm, 150) / 1000);
    const dM = sanitizePositive(input.diameterMm, 12) / 1000;
    const lapPct = Math.min(35, sanitizePositive(input.lapSplicePercent, 5));

    const barsAlongLength = Math.floor(gWidM / spYM) + 1;
    const barsAlongWidth = Math.floor(gLenM / spXM) + 1;
    const netBarLengthM = barsAlongLength * gLenM + barsAlongWidth * gWidM;
    const totalBarLengthM = netBarLengthM * (1 + lapPct / 100);
    const crossSectionSqm = Math.PI * Math.pow(dM / 2, 2);
    const kgPerM = crossSectionSqm * density;
    const totalWeightKg = totalBarLengthM * kgPerM;
    const totalTons = totalWeightKg / 1000;
    const standard12mBars = Math.ceil(totalBarLengthM / 12);
    const totalCost = totalWeightKg * effectiveCostPerKg;

    return {
      primaryMetrics: [
        {
          label: "Total Rebar Weight",
          value: formatNum(totalWeightKg, 1),
          unit: "kg",
          highlight: true,
          sublabel: `${formatNum(totalTons, 3)} metric tons | ${formatNum(totalWeightKg * 2.20462, 1)} lb`,
        },
        {
          label: "Total Bar Length",
          value: formatNum(totalBarLengthM, 2),
          unit: "m",
          sublabel: `${standard12mBars} × 12 m bars (${formatNum(totalBarLengthM / 0.3048, 1)} ft)`,
        },
        {
          label: "Unit Weight (D²/162.2)",
          value: formatNum(kgPerM, 3),
          unit: "kg/m",
          sublabel: `Ø${(dM * 1000).toFixed(0)} mm steel bar`,
        },
        ...(totalCost > 0
          ? [{ label: "Estimated Steel Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
          : []),
      ],
      secondaryMetrics: [
        { label: "Bars Along Length", value: `${barsAlongLength}`, unit: `× ${formatNum(gLenM, 2)} m` },
        { label: "Bars Along Width", value: `${barsAlongWidth}`, unit: `× ${formatNum(gWidM, 2)} m` },
        { label: "Grid Area", value: formatNum(gLenM * gWidM, 2), unit: "m²" },
      ],
      materialTable: [
        {
          item: `Deformed Rebar Ø${(dM * 1000).toFixed(0)} mm (Single Mat)`,
          quantity: `${formatNum(totalWeightKg, 1)} kg (${standard12mBars} × 12m)`,
          unit: `${formatNum(totalBarLengthM, 1)} m`,
          notes: `Includes ${lapPct}% lap/cut allowance; spacing ${(spXM * 1000).toFixed(0)}×${(spYM * 1000).toFixed(0)} mm`,
          estimatedCost: totalCost > 0 ? totalCost : undefined,
        },
        {
          item: "Binding / Tie Wire (Rule of Thumb)",
          quantity: `${formatNum(totalWeightKg * 0.01, 1)} kg`,
          unit: "approx. 1% of steel weight",
          notes: "For manual rebar intersections",
        },
      ],
      formulaSteps: [
        {
          label: "Bar Count in Each Direction",
          formula: "N_x = floor(W/s_y) + 1, N_y = floor(L/s_x) + 1",
          substituted: `(${barsAlongLength} × ${formatNum(gLenM, 2)} m) + (${barsAlongWidth} × ${formatNum(gWidM, 2)} m)`,
          result: `${formatNum(netBarLengthM, 2)} m net`,
        },
        {
          label: "Total Length With Lap/Waste",
          formula: "L_total = L_net × (1 + Lap%/100)",
          substituted: `${formatNum(netBarLengthM, 2)} × (1 + ${lapPct}/100)`,
          result: `${formatNum(totalBarLengthM, 2)} m`,
        },
        {
          label: "Weight Calculation",
          formula: "Weight = L_total × π × (D/2)² × ρ",
          substituted: `${formatNum(totalBarLengthM, 2)} × ${formatNum(kgPerM, 3)} kg/m`,
          result: `${formatNum(totalWeightKg, 1)} kg (${formatNum(totalTons, 3)} t)`,
        },
      ],
      assumptions: [
        `Carbon steel density assumed at ${density} kg/m³.`,
        "Single-layer reinforcement mat assumed; double for top + bottom mats.",
      ],
      disclaimer:
        "This quantity estimator counts bars for user-specified diameters and spacing only. Bar size, grade, cover, development length, and spacing must be specified by a structural engineer.",
      diagramDimensions: [
        { label: "Length", value: `${formatNum(gLenM, 2)} m` },
        { label: "Width", value: `${formatNum(gWidM, 2)} m` },
        { label: "Bar", value: `Ø${(dM * 1000).toFixed(0)} mm` },
      ],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
    };
  }

  // Individual cross-section calculation
  let areaSqm = 0;
  let sectionFormula = "";
  let sectionSubstituted = "";
  let shapeTitle = "Steel Section";

  switch (input.shape) {
    case "rebar":
    case "round-bar": {
      const dM = sanitizePositive(input.diameterMm, 12) / 1000;
      areaSqm = Math.PI * Math.pow(dM / 2, 2);
      sectionFormula = "A = π × (D / 2)²";
      sectionSubstituted = `π × (${(dM * 1000).toFixed(1)} mm / 2)²`;
      shapeTitle = input.shape === "rebar" ? `Rebar Ø${(dM * 1000).toFixed(0)} mm` : `Round Bar Ø${(dM * 1000).toFixed(0)} mm`;
      break;
    }
    case "square-bar": {
      const aM = sanitizePositive(input.widthMm, 20) / 1000;
      areaSqm = aM * aM;
      sectionFormula = "A = a²";
      sectionSubstituted = `(${(aM * 1000).toFixed(1)} mm)²`;
      shapeTitle = `Square Bar ${(aM * 1000).toFixed(0)}×${(aM * 1000).toFixed(0)} mm`;
      break;
    }
    case "flat-bar": {
      const wM = sanitizePositive(input.widthMm, 50) / 1000;
      const tM = sanitizePositive(input.thicknessMm, 6) / 1000;
      areaSqm = wM * tM;
      sectionFormula = "A = w × t";
      sectionSubstituted = `${(wM * 1000).toFixed(1)} mm × ${(tM * 1000).toFixed(1)} mm`;
      shapeTitle = `Flat Bar ${(wM * 1000).toFixed(0)}×${(tM * 1000).toFixed(1)} mm`;
      break;
    }
    case "plate": {
      const wM = sanitizePositive(input.widthMm, 1200) / 1000;
      const tM = sanitizePositive(input.thicknessMm, 10) / 1000;
      areaSqm = wM * tM;
      sectionFormula = "A = W_plate × t";
      sectionSubstituted = `${(wM * 1000).toFixed(0)} mm × ${(tM * 1000).toFixed(1)} mm`;
      shapeTitle = `Steel Plate ${(wM * 1000).toFixed(0)} mm × ${(tM * 1000).toFixed(1)} mm`;
      break;
    }
    case "pipe": {
      const odM = sanitizePositive(input.outerDiameterMm, 60.3) / 1000;
      const wtM = Math.min(odM / 2, sanitizePositive(input.wallThicknessMm, 3.6) / 1000);
      const idM = odM - 2 * wtM;
      areaSqm = Math.PI * (Math.pow(odM / 2, 2) - Math.pow(idM / 2, 2));
      sectionFormula = "A = π × ((OD/2)² - (ID/2)²)";
      sectionSubstituted = `π × (${(odM * 500).toFixed(2)}² - ${(idM * 500).toFixed(2)}²) mm²`;
      shapeTitle = `Steel Pipe OD ${(odM * 1000).toFixed(1)} × ${(wtM * 1000).toFixed(1)} mm`;
      break;
    }
    case "angle": {
      const aM = sanitizePositive(input.legAMm, 50) / 1000;
      const bM = sanitizePositive(input.legBMm, 50) / 1000;
      const tM = Math.min(Math.min(aM, bM), sanitizePositive(input.thicknessMm, 5) / 1000);
      areaSqm = (aM + bM - tM) * tM;
      sectionFormula = "A = (Leg_A + Leg_B - t) × t";
      sectionSubstituted = `(${(aM * 1000).toFixed(0)} + ${(bM * 1000).toFixed(0)} - ${(tM * 1000).toFixed(1)}) × ${(tM * 1000).toFixed(1)} mm²`;
      shapeTitle = `Equal/Unequal Angle ${(aM * 1000).toFixed(0)}×${(bM * 1000).toFixed(0)}×${(tM * 1000).toFixed(1)} mm`;
      break;
    }
    case "beam": {
      const hM = sanitizePositive(input.beamHeightMm, 200) / 1000;
      const bfM = sanitizePositive(input.flangeWidthMm, 100) / 1000;
      const tfM = sanitizePositive(input.flangeThicknessMm, 8.5) / 1000;
      const twM = sanitizePositive(input.webThicknessMm, 5.6) / 1000;
      const webH = Math.max(0, hM - 2 * tfM);
      areaSqm = 2 * bfM * tfM + webH * twM;
      sectionFormula = "A = 2×(b_f × t_f) + (h - 2×t_f) × t_w";
      sectionSubstituted = `2×(${(bfM * 1000).toFixed(0)}×${(tfM * 1000).toFixed(1)}) + ${(webH * 1000).toFixed(1)}×${(twM * 1000).toFixed(1)} mm²`;
      shapeTitle = `I-Beam ${(hM * 1000).toFixed(0)}×${(bfM * 1000).toFixed(0)} mm`;
      break;
    }
  }

  const unitWeightKgPerM = areaSqm * density;
  const singlePieceWeightKg = unitWeightKgPerM * lenM;
  const totalLengthM = lenM * qty;
  const totalWeightKg = singlePieceWeightKg * qty;
  const totalWeightLb = totalWeightKg * 2.20462262;
  const totalTons = totalWeightKg / 1000;
  const totalCost = totalWeightKg * effectiveCostPerKg;

  return {
    primaryMetrics: [
      {
        label: `Total Weight (${qty} piece${qty > 1 ? "s" : ""})`,
        value: formatNum(totalWeightKg, 2),
        unit: "kg",
        highlight: true,
        sublabel: `${formatNum(totalWeightLb, 1)} lb | ${formatNum(totalTons, 3)} metric tons`,
      },
      {
        label: "Unit Weight per Meter",
        value: formatNum(unitWeightKgPerM, 3),
        unit: "kg/m",
        sublabel: `${formatNum(unitWeightKgPerM * 0.671969, 3)} lb/ft`,
      },
      {
        label: "Single Piece Weight",
        value: formatNum(singlePieceWeightKg, 2),
        unit: "kg",
        sublabel: `Length ${formatNum(lenM, 2)} m`,
      },
      ...(totalCost > 0
        ? [{ label: "Estimated Steel Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }]
        : []),
    ],
    secondaryMetrics: [
      { label: "Cross-Sectional Area", value: formatNum(areaSqm * 1e6, 1), unit: "mm²" },
      { label: "Total Length", value: formatNum(totalLengthM, 2), unit: "m" },
      { label: "Material Density", value: `${density}`, unit: "kg/m³" },
    ],
    materialTable: [
      {
        item: shapeTitle,
        quantity: `${qty} × ${formatNum(lenM, 2)} m (${formatNum(totalLengthM, 2)} m total)`,
        unit: `${formatNum(totalWeightKg, 2)} kg`,
        notes: `${formatNum(unitWeightKgPerM, 3)} kg/m @ ${density} kg/m³`,
        estimatedCost: totalCost > 0 ? totalCost : undefined,
      },
    ],
    formulaSteps: [
      {
        label: "Cross-Sectional Area",
        formula: sectionFormula,
        substituted: sectionSubstituted,
        result: `${formatNum(areaSqm * 1e6, 2)} mm² (${formatNum(areaSqm, 6)} m²)`,
      },
      {
        label: "Linear Unit Weight",
        formula: "w_unit = A × ρ",
        substituted: `${formatNum(areaSqm, 6)} m² × ${density} kg/m³`,
        result: `${formatNum(unitWeightKgPerM, 3)} kg/m`,
      },
      {
        label: "Total Steel Mass",
        formula: "Mass = w_unit × L × Quantity",
        substituted: `${formatNum(unitWeightKgPerM, 3)} × ${formatNum(lenM, 2)} × ${qty}`,
        result: `${formatNum(totalWeightKg, 2)} kg (${formatNum(totalTons, 3)} metric tons)`,
      },
    ],
    assumptions: [
      `Material density set to ${density} kg/m³ (standard carbon/mild steel = 7850 kg/m³; stainless steel 304 ≈ 7930 kg/m³; aluminum ≈ 2700 kg/m³).`,
      "Rolled structural sections (I-beams/angles) ignore small fillet/toe radii, giving theoretical weight within ~1–2% of mill tables.",
    ],
    diagramDimensions: [
      { label: "Section", value: shapeTitle },
      { label: "Length", value: `${formatNum(lenM, 2)} m` },
      { label: "Qty", value: `${qty}` },
    ],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
  };
}
