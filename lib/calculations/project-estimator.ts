import type { SavedProjectEstimate } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { CONCRETE_MIXES } from "@/lib/calculations/concrete";
import { formatNum, sanitizePositive } from "@/lib/units";

export interface ProjectEstimateLineItem {
  category: string;
  material: string;
  netQuantity: number;
  wastePercent: number;
  totalQuantity: number;
  unit: string;
  unitPrice: number;
  totalCost: number;
  notes: string;
}

export interface ProjectEstimateSummary {
  totalBuiltUpAreaSqm: number;
  totalConcreteCum: number;
  cementBags: number;
  sandCum: number;
  aggregateCum: number;
  masonryUnits: number;
  masonryLabel: string;
  steelKg: number;
  tileSqm: number;
  paintLitres: number;
  roofingSqm: number;
  materialSubtotal: number;
  labourTotal: number;
  grandTotal: number;
  costPerSqm: number;
  lineItems: ProjectEstimateLineItem[];
}

export function computeProjectEstimate(project: SavedProjectEstimate): ProjectEstimateSummary {
  const preset = REGION_PRESETS[project.region];
  const floors = Math.max(1, Math.round(sanitizePositive(project.floors, 1)));
  const totalBuiltUpAreaSqm = Math.max(1, sanitizePositive(project.builtUpAreaSqm, 100)) * floors;

  // 1. Concrete: Foundation + Floor slabs (approx 125 mm slab thickness per floor)
  const slabThicknessM = 0.125;
  const floorAreaSqm = Math.max(1, sanitizePositive(project.floorLengthM, 10) * sanitizePositive(project.floorWidthM, 10));
  const superstructureConcreteCum = floorAreaSqm * floors * slabThicknessM * 1.15; // +15% approx columns/beams allowance
  const foundationCum = sanitizePositive(project.foundationVolumeCum, totalBuiltUpAreaSqm * 0.15);
  const netConcreteCum = foundationCum + superstructureConcreteCum;
  const totalConcreteCum = netConcreteCum * (1 + sanitizePositive(project.wastageConcretePct, 8) / 100);

  // Mix breakdown for concrete
  const mix = CONCRETE_MIXES[project.concreteGrade] ?? CONCRETE_MIXES.M20!;
  const sumParts = mix.cementPart + mix.sandPart + mix.aggregatePart;
  const dryConcreteCum = totalConcreteCum * 1.54;
  const concreteCementKg = dryConcreteCum * (mix.cementPart / sumParts) * 1440;
  const concreteSandCum = dryConcreteCum * (mix.sandPart / sumParts);
  const aggregateCum = dryConcreteCum * (mix.aggregatePart / sumParts);

  // 2. Masonry walls
  const wallAreaSqm = Math.max(1, sanitizePositive(project.wallLengthM, 40) * sanitizePositive(project.wallHeightM, 3) * floors * 0.85); // 15% openings
  const wallVolCum = wallAreaSqm * Math.max(0.1, sanitizePositive(project.wallThicknessM, 0.2));
  let unitVolWithMortar = 0.0014;
  let solidUnitVol = 0.0011;
  let masonryLabel = "Clay Bricks";

  if (project.masonryType === "aac-block") {
    unitVolWithMortar = 0.61 * 0.21 * 0.21; // 600x200x200 + 10mm
    solidUnitVol = 0.6 * 0.2 * 0.2;
    masonryLabel = "AAC Blocks (600×200×200 mm)";
  } else if (project.masonryType === "concrete-block") {
    unitVolWithMortar = 0.41 * 0.21 * 0.21;
    solidUnitVol = 0.4 * 0.2 * 0.2;
    masonryLabel = "Concrete Blocks (400×200×200 mm)";
  } else {
    const b = preset.standardBrickMm;
    const j = preset.mortarJointMm;
    unitVolWithMortar = ((b.length + j) / 1000) * ((b.width + j) / 1000) * ((b.height + j) / 1000);
    solidUnitVol = (b.length / 1000) * (b.width / 1000) * (b.height / 1000);
    masonryLabel = `Standard Bricks (${b.length}×${b.width}×${b.height} mm)`;
  }

  const netMasonryUnits = Math.ceil(wallVolCum / unitVolWithMortar);
  const masonryUnits = Math.ceil(netMasonryUnits * (1 + sanitizePositive(project.wastageMasonryPct, 5) / 100));
  const wetMortarCum = Math.max(0, wallVolCum - netMasonryUnits * solidUnitVol);
  const dryMortarCum = wetMortarCum * 1.33;
  const mortarCementKg = dryMortarCum * (1 / 6) * 1440; // 1:5 mortar
  const mortarSandCum = dryMortarCum * (5 / 6);

  const totalCementKg = concreteCementKg + mortarCementKg;
  const cementBags = Math.ceil(totalCementKg / preset.cementBagWeightKg);
  const sandCum = concreteSandCum + mortarSandCum;

  // 3. Steel Reinforcement (user-configurable kg per m² of built-up area)
  const netSteelKg = totalBuiltUpAreaSqm * sanitizePositive(project.steelKgPerSqm, 35);
  const steelKg = netSteelKg * (1 + sanitizePositive(project.wastageSteelPct, 5) / 100);

  // 4. Flooring / Tiles
  const netTileSqm = floorAreaSqm * floors;
  const tileSqm = netTileSqm * (1 + sanitizePositive(project.wastageTilePct, 10) / 100);

  // 5. Paint (walls both sides minus openings + ceilings, 2 coats @ 10 m²/L)
  const paintableAreaSqm = wallAreaSqm * 2 + sanitizePositive(project.ceilingAreaSqm, floorAreaSqm) * floors;
  const netPaintLitres = (paintableAreaSqm * 2) / 10;
  const paintLitres = netPaintLitres * (1 + sanitizePositive(project.wastagePaintPct, 5) / 100);

  // 6. Roofing
  const pitchFactor = 1 / Math.cos((Math.min(60, sanitizePositive(project.roofPitchDeg, 20)) * Math.PI) / 180);
  const netRoofSqm = Math.max(floorAreaSqm, sanitizePositive(project.roofAreaSqm, floorAreaSqm)) * pitchFactor;
  const roofingSqm = netRoofSqm * (1 + sanitizePositive(project.wastageRoofPct, 10) / 100);

  const p = project.prices;
  const lineItems: ProjectEstimateLineItem[] = [
    {
      category: "Concrete & Structural",
      material: `Cement (${formatNum(preset.cementBagWeightKg, 1)} kg/bag, ${project.concreteGrade} + mortar)`,
      netQuantity: Math.ceil(totalCementKg / preset.cementBagWeightKg),
      wastePercent: project.wastageConcretePct,
      totalQuantity: cementBags,
      unit: "bags",
      unitPrice: sanitizePositive(p.cementPerBag, 0),
      totalCost: cementBags * sanitizePositive(p.cementPerBag, 0),
      notes: `Total wet concrete ${formatNum(totalConcreteCum, 2)} m³ + masonry mortar`,
    },
    {
      category: "Concrete & Structural",
      material: "Fine Aggregate (Sand)",
      netQuantity: Number((concreteSandCum / (1 + project.wastageConcretePct / 100) + mortarSandCum).toFixed(2)),
      wastePercent: project.wastageConcretePct,
      totalQuantity: Number(sandCum.toFixed(2)),
      unit: "m³",
      unitPrice: sanitizePositive(p.sandPerCum, 0),
      totalCost: sandCum * sanitizePositive(p.sandPerCum, 0),
      notes: "Concrete + masonry mortar sand",
    },
    {
      category: "Concrete & Structural",
      material: "Coarse Aggregate (Crushed Stone)",
      netQuantity: Number((aggregateCum / (1 + project.wastageConcretePct / 100)).toFixed(2)),
      wastePercent: project.wastageConcretePct,
      totalQuantity: Number(aggregateCum.toFixed(2)),
      unit: "m³",
      unitPrice: sanitizePositive(p.aggregatePerCum, 0),
      totalCost: aggregateCum * sanitizePositive(p.aggregatePerCum, 0),
      notes: `${project.concreteGrade} mix ratio`,
    },
    {
      category: "Masonry",
      material: masonryLabel,
      netQuantity: netMasonryUnits,
      wastePercent: project.wastageMasonryPct,
      totalQuantity: masonryUnits,
      unit: "units",
      unitPrice: sanitizePositive(p.brickPerUnit, 0),
      totalCost: masonryUnits * sanitizePositive(p.brickPerUnit, 0),
      notes: `Wall area ~${formatNum(wallAreaSqm, 1)} m² (net of 15% openings)`,
    },
    {
      category: "Reinforcement Steel",
      material: "Reinforcement Steel (User kg/m² allowance)",
      netQuantity: Number(netSteelKg.toFixed(0)),
      wastePercent: project.wastageSteelPct,
      totalQuantity: Number(steelKg.toFixed(0)),
      unit: "kg",
      unitPrice: sanitizePositive(p.steelPerKg, 0),
      totalCost: steelKg * sanitizePositive(p.steelPerKg, 0),
      notes: `${project.steelKgPerSqm} kg/m² planning allowance — verify with structural engineer`,
    },
    {
      category: "Flooring & Finishes",
      material: `Flooring (${project.flooringType.replace("-", " ")})`,
      netQuantity: Number(netTileSqm.toFixed(1)),
      wastePercent: project.wastageTilePct,
      totalQuantity: Number(tileSqm.toFixed(1)),
      unit: "m²",
      unitPrice: sanitizePositive(p.tilePerSqm, 0),
      totalCost: tileSqm * sanitizePositive(p.tilePerSqm, 0),
      notes: `${floors} floor(s) × ${formatNum(floorAreaSqm, 1)} m²`,
    },
    {
      category: "Painting",
      material: "Interior/Exterior Paint (2 coats @ 10 m²/L)",
      netQuantity: Number(netPaintLitres.toFixed(1)),
      wastePercent: project.wastagePaintPct,
      totalQuantity: Number(paintLitres.toFixed(1)),
      unit: "L",
      unitPrice: sanitizePositive(p.paintPerLitre, 0),
      totalCost: paintLitres * sanitizePositive(p.paintPerLitre, 0),
      notes: `~${formatNum(paintableAreaSqm, 0)} m² total wall + ceiling area`,
    },
    {
      category: "Roofing",
      material: `Roofing (${project.roofingType.replace("-", " ")})`,
      netQuantity: Number(netRoofSqm.toFixed(1)),
      wastePercent: project.wastageRoofPct,
      totalQuantity: Number(roofingSqm.toFixed(1)),
      unit: "m²",
      unitPrice: sanitizePositive(p.roofingPerSqm, 0),
      totalCost: roofingSqm * sanitizePositive(p.roofingPerSqm, 0),
      notes: `Pitch ${project.roofPitchDeg}° (×${formatNum(pitchFactor, 3)})`,
    },
  ];

  const materialSubtotal = lineItems.reduce((sum, item) => sum + item.totalCost, 0);
  const labourTotal = totalBuiltUpAreaSqm * sanitizePositive(p.labourPerSqm, 0);
  const grandTotal = materialSubtotal + labourTotal;

  lineItems.push({
    category: "Labour",
    material: "Estimated Construction Labour",
    netQuantity: Number(totalBuiltUpAreaSqm.toFixed(1)),
    wastePercent: 0,
    totalQuantity: Number(totalBuiltUpAreaSqm.toFixed(1)),
    unit: "m²",
    unitPrice: sanitizePositive(p.labourPerSqm, 0),
    totalCost: labourTotal,
    notes: "Based on user-entered rate per m² of built-up area",
  });

  return {
    totalBuiltUpAreaSqm,
    totalConcreteCum,
    cementBags,
    sandCum,
    aggregateCum,
    masonryUnits,
    masonryLabel,
    steelKg,
    tileSqm,
    paintLitres,
    roofingSqm,
    materialSubtotal,
    labourTotal,
    grandTotal,
    costPerSqm: totalBuiltUpAreaSqm > 0 ? grandTotal / totalBuiltUpAreaSqm : 0,
    lineItems,
  };
}
