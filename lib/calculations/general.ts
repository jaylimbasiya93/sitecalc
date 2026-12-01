import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { convertLength, formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface GeneralInput {
  variant?: string;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  height: number;
  heightUnit: LengthUnit;
  quantity: number;
  // Staircase specifics
  totalRise: number;
  totalRiseUnit: LengthUnit;
  targetRiserMm: number;
  treadDepthMm: number;
  // Door & window deductions
  doorsCount: number;
  doorWidthM: number;
  doorHeightM: number;
  windowsCount: number;
  windowWidthM: number;
  windowHeightM: number;
  // Building cost specifics
  builtUpAreaSqm: number;
  floors: number;
  costPerSqm: number;
  materialSharePct: number;
  labourSharePct: number;
  contingencyPct: number;
  // Unit converter
  convertValue: number;
  convertFromUnit: LengthUnit;
  convertToUnit: LengthUnit;
  // Waste
  wastePercent: number;
  region: RegionCode;
}

export function calculateGeneral(input: GeneralInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const variant = input.variant ?? "area";
  const lM = toMeters(sanitizePositive(input.length), input.lengthUnit);
  const wM = toMeters(sanitizePositive(input.width), input.widthUnit);
  const hM = toMeters(sanitizePositive(input.height), input.heightUnit);
  const qty = Math.max(1, Math.round(sanitizePositive(input.quantity, 1)));

  if (variant === "staircase") {
    const riseM = Math.max(0.3, toMeters(sanitizePositive(input.totalRise, 3), input.totalRiseUnit));
    const riseMm = riseM * 1000;
    const targetRiser = Math.min(220, Math.max(120, sanitizePositive(input.targetRiserMm, 175)));
    const treadMm = Math.min(350, Math.max(220, sanitizePositive(input.treadDepthMm, 270)));

    const numRisers = Math.max(2, Math.round(riseMm / targetRiser));
    const actualRiserMm = riseMm / numRisers;
    const numTreads = numRisers - 1;
    const totalRunMm = numTreads * treadMm;
    const stringerLenMm = Math.sqrt(riseMm * riseMm + totalRunMm * totalRunMm);
    const pitchDeg = (Math.atan2(riseMm, totalRunMm) * 180) / Math.PI;
    const comfortValue = 2 * actualRiserMm + treadMm; // Blondel formula ~600–650 mm

    return {
      primaryMetrics: [
        { label: "Number of Risers (Steps)", value: `${numRisers}`, unit: "risers", highlight: true, sublabel: `${numTreads} treads (excl. top landing)` },
        { label: "Actual Riser Height", value: formatNum(actualRiserMm, 1), unit: "mm", sublabel: `${formatNum(actualRiserMm / 25.4, 2)} in` },
        { label: "Total Horizontal Run", value: formatNum(totalRunMm / 1000, 2), unit: "m", sublabel: `${formatNum(totalRunMm / 304.8, 2)} ft (${numTreads} × ${treadMm} mm)` },
        { label: "Stringer Slope Length", value: formatNum(stringerLenMm / 1000, 2), unit: "m", sublabel: `Angle ${formatNum(pitchDeg, 1)}°` },
      ],
      secondaryMetrics: [
        { label: "Total Vertical Rise", value: formatNum(riseM, 2), unit: "m" },
        { label: "Blondel Comfort (2R + T)", value: formatNum(comfortValue, 0), unit: "mm", sublabel: "Ideal range 600–650 mm" },
        { label: "Stair Angle", value: formatNum(pitchDeg, 1), unit: "°" },
      ],
      materialTable: [
        { item: "Risers", quantity: `${numRisers}`, unit: `${formatNum(actualRiserMm, 1)} mm each`, notes: "Equal vertical step height" },
        { item: "Treads (Going)", quantity: `${numTreads}`, unit: `${treadMm} mm each`, notes: "Top step lands at upper floor level" },
        { item: "Inclined Stringer Length", quantity: `${formatNum(stringerLenMm / 1000, 2)} m`, unit: `${formatNum(stringerLenMm / 304.8, 2)} ft`, notes: "Add nosing & end bearing allowance" },
      ],
      formulaSteps: [
        { label: "Step Count & Exact Riser", formula: "N_risers = round(H_total / R_target); R_actual = H_total / N_risers", substituted: `round(${formatNum(riseMm, 0)} / ${targetRiser}) = ${numRisers}`, result: `${formatNum(actualRiserMm, 1)} mm per riser` },
        { label: "Total Run & Stringer Hypotenuse", formula: "Run = (N - 1) × T; Stringer = √(H² + Run²)", substituted: `√(${formatNum(riseMm, 0)}² + ${formatNum(totalRunMm, 0)}²)`, result: `${formatNum(stringerLenMm / 1000, 2)} m` },
      ],
      assumptions: ["Assumes straight flight without intermediate landing. Common residential guidelines target riser ≤ 196 mm (7.75 in) and tread ≥ 254 mm (10 in), subject to local building codes."],
      disclaimer: "Verify riser height, tread depth, headroom clearance, and handrail/guard requirements against your applicable local building code (e.g., IRC/IBC, BS, NBC).",
      diagramDimensions: [{ label: "Rise", value: `${formatNum(riseM, 2)} m` }, { label: "Run", value: `${formatNum(totalRunMm / 1000, 2)} m` }, { label: "Steps", value: `${numRisers}` }],
    };
  }

  if (variant === "building-cost") {
    const areaPerFloor = Math.max(1, sanitizePositive(input.builtUpAreaSqm, 120));
    const floors = Math.max(1, Math.round(sanitizePositive(input.floors, 1)));
    const totalAreaSqm = areaPerFloor * floors;
    const rate = sanitizePositive(input.costPerSqm, 1400);
    const matPct = sanitizePositive(input.materialSharePct, 62);
    const labPct = sanitizePositive(input.labourSharePct, 38);
    const contPct = Math.min(30, sanitizePositive(input.contingencyPct, 10));

    const baseCost = totalAreaSqm * rate;
    const contingency = baseCost * (contPct / 100);
    const grandTotal = baseCost + contingency;
    const shareSum = Math.max(1, matPct + labPct);
    const materialTotal = baseCost * (matPct / shareSum);
    const labourTotal = baseCost * (labPct / shareSum);

    // Typical phase percentages (informational planning breakdown)
    const phases = [
      { name: "Substructure & Foundation", pct: 15 },
      { name: "RCC / Structural Frame", pct: 24 },
      { name: "Masonry & Plastering", pct: 16 },
      { name: "Flooring, Doors & Windows", pct: 18 },
      { name: "Plumbing & Electrical (MEP)", pct: 15 },
      { name: "Painting & Finishing", pct: 12 },
    ];

    return {
      primaryMetrics: [
        { label: `Total Estimated Budget (incl. ${contPct}% contingency)`, value: formatCurrency(grandTotal, preset.currencySymbol), unit: preset.currencyCode, highlight: true, sublabel: `Base cost ${formatCurrency(baseCost, preset.currencySymbol)}` },
        { label: "Total Built-Up Area", value: formatNum(totalAreaSqm, 0), unit: "m²", sublabel: `${formatNum(totalAreaSqm / 0.09290304, 0)} sq ft (${floors} floor${floors > 1 ? "s" : ""})` },
        { label: `Material Budget (${formatNum((matPct / shareSum) * 100, 0)}%)`, value: formatCurrency(materialTotal, preset.currencySymbol), unit: preset.currencyCode },
        { label: `Labour Budget (${formatNum((labPct / shareSum) * 100, 0)}%)`, value: formatCurrency(labourTotal, preset.currencySymbol), unit: preset.currencyCode },
      ],
      secondaryMetrics: [
        { label: "Unit Cost Rate", value: formatCurrency(rate, preset.currencySymbol), unit: "per m²" },
        { label: `Contingency Reserve (${contPct}%)`, value: formatCurrency(contingency, preset.currencySymbol), unit: preset.currencyCode },
      ],
      materialTable: phases.map((p) => ({
        item: p.name,
        quantity: `${p.pct}% of base`,
        unit: "planning share",
        notes: "Indicative allocation; refine with contractor BOQ",
        estimatedCost: (baseCost * p.pct) / 100,
      })),
      formulaSteps: [
        { label: "Base Construction Cost", formula: "C_base = Area_floor × Floors × Rate_per_m²", substituted: `${areaPerFloor} × ${floors} × ${rate}`, result: formatCurrency(baseCost, preset.currencySymbol) },
        { label: "Total With Contingency", formula: "C_total = C_base × (1 + Contingency%/100)", substituted: `${formatNum(baseCost, 0)} × ${formatNum(1 + contPct / 100, 2)}`, result: formatCurrency(grandTotal, preset.currencySymbol) },
      ],
      assumptions: [
        "All unit construction rates are user-defined inputs—market prices vary dramatically by city, soil conditions, finishes, and contractor scope.",
        "Excludes land acquisition, municipal permit fees, utility hookups, and external landscaping unless built into your rate.",
      ],
      diagramDimensions: [{ label: "Area", value: `${formatNum(totalAreaSqm, 0)} m²` }, { label: "Floors", value: `${floors}` }],
      totalEstimatedCost: grandTotal,
    };
  }

  if (variant === "door-window") {
    const grossWallSqm = lM * hM * qty;
    const doorsArea = sanitizePositive(input.doorsCount, 1) * sanitizePositive(input.doorWidthM, 0.9) * sanitizePositive(input.doorHeightM, 2.1);
    const windowsArea = sanitizePositive(input.windowsCount, 2) * sanitizePositive(input.windowWidthM, 1.2) * sanitizePositive(input.windowHeightM, 1.2);
    const openings = Math.min(grossWallSqm, doorsArea + windowsArea);
    const netWallSqm = Math.max(0, grossWallSqm - openings);
    return {
      primaryMetrics: [
        { label: "Net Wall Area (After Deductions)", value: formatNum(netWallSqm, 2), unit: "m²", highlight: true, sublabel: `${formatNum(netWallSqm / 0.092903, 1)} sq ft` },
        { label: "Total Opening Area", value: formatNum(openings, 2), unit: "m²", sublabel: `Doors ${formatNum(doorsArea, 2)} m² + Windows ${formatNum(windowsArea, 2)} m²` },
        { label: "Gross Wall Area", value: formatNum(grossWallSqm, 2), unit: "m²", sublabel: `${formatNum(grossWallSqm / 0.092903, 1)} sq ft` },
      ],
      secondaryMetrics: [],
      materialTable: [
        { item: "Doors Deduction", quantity: `${input.doorsCount} doors`, unit: `${formatNum(doorsArea, 2)} m²` },
        { item: "Windows Deduction", quantity: `${input.windowsCount} windows`, unit: `${formatNum(windowsArea, 2)} m²` },
        { item: "Net Masonry / Cladding / Paint Area", quantity: `${formatNum(netWallSqm, 2)} m²`, unit: `${formatNum(netWallSqm / 0.092903, 1)} sq ft` },
      ],
      formulaSteps: [{ label: "Net Wall Area", formula: "A_net = (L × H × N) - (A_doors + A_windows)", substituted: `${formatNum(grossWallSqm, 2)} - ${formatNum(openings, 2)}`, result: `${formatNum(netWallSqm, 2)} m²` }],
      assumptions: ["Uses gross rough-opening dimensions entered by user."],
      diagramDimensions: [{ label: "Wall", value: `${formatNum(lM, 1)}×${formatNum(hM, 1)} m` }],
    };
  }

  if (variant === "unit-conversion") {
    const val = sanitizePositive(input.convertValue, 10);
    const from = input.convertFromUnit ?? "ft";
    const to = input.convertToUnit ?? "m";
    const converted = convertLength(val, from, to);
    const meters = toMeters(val, from);
    return {
      primaryMetrics: [
        { label: `Converted (${from} → ${to})`, value: formatNum(converted, 4), unit: to, highlight: true, sublabel: `${val} ${from} = ${formatNum(converted, 4)} ${to}` },
        { label: "Meters", value: formatNum(meters, 4), unit: "m" },
        { label: "Feet", value: formatNum(convertLength(val, from, "ft"), 4), unit: "ft" },
        { label: "Inches", value: formatNum(convertLength(val, from, "in"), 2), unit: "in" },
      ],
      secondaryMetrics: [
        { label: "Millimeters", value: formatNum(convertLength(val, from, "mm"), 1), unit: "mm" },
        { label: "Centimeters", value: formatNum(convertLength(val, from, "cm"), 2), unit: "cm" },
        { label: "Yards", value: formatNum(convertLength(val, from, "yd"), 4), unit: "yd" },
      ],
      materialTable: [
        { item: "Millimeters (mm)", quantity: formatNum(convertLength(val, from, "mm"), 2), unit: "mm" },
        { item: "Meters (m)", quantity: formatNum(meters, 4), unit: "m" },
        { item: "Inches (in)", quantity: formatNum(convertLength(val, from, "in"), 3), unit: "in" },
        { item: "Feet (ft)", quantity: formatNum(convertLength(val, from, "ft"), 4), unit: "ft" },
      ],
      formulaSteps: [{ label: "SI Base Conversion", formula: "Result = Value × (Factor_from / Factor_to)", substituted: `${val} ${from} → ${to}`, result: `${formatNum(converted, 4)} ${to}` }],
      assumptions: ["Exact international foot definition: 1 ft = 0.3048 m; 1 in = 25.4 mm."],
      diagramDimensions: [{ label: "Input", value: `${val} ${from}` }, { label: "Output", value: `${formatNum(converted, 2)} ${to}` }],
    };
  }

  // Area, Square Footage, Square Meter, Perimeter, Volume, Cubic Yard, Cubic Meter, Construction Waste
  const areaSqm = lM * wM * qty;
  const areaSqft = areaSqm / 0.09290304;
  const perimeterM = 2 * (lM + wM);
  const volumeCum = areaSqm * hM;
  const wastePct = Math.min(50, sanitizePositive(input.wastePercent, 0));
  const totalVolCum = volumeCum * (1 + wastePct / 100);
  const totalAreaSqm = areaSqm * (1 + wastePct / 100);
  const cuyd = totalVolCum / 0.764554857984;
  const cuft = totalVolCum / 0.028316846592;

  const isVolumeMode = ["volume", "cubic-yard", "cubic-meter", "waste"].includes(variant);

  return {
    primaryMetrics: isVolumeMode
      ? [
          { label: "Volume (Cubic Meters)", value: formatNum(totalVolCum, 3), unit: "m³", highlight: true, sublabel: `${formatNum(cuyd, 2)} cu yd | ${formatNum(cuft, 1)} cu ft` },
          { label: "Volume (Cubic Yards)", value: formatNum(cuyd, 2), unit: "cu yd", sublabel: "1 cu yd = 27 cu ft" },
          { label: "Volume (Cubic Feet)", value: formatNum(cuft, 1), unit: "cu ft", sublabel: `${formatNum(totalVolCum * 1000, 0)} litres` },
          { label: "Footprint Area", value: formatNum(areaSqm, 2), unit: "m²", sublabel: `${formatNum(areaSqft, 1)} sq ft` },
        ]
      : [
          { label: "Area (Square Feet)", value: formatNum(areaSqft * (1 + wastePct / 100), 2), unit: "sq ft", highlight: true, sublabel: `${formatNum(totalAreaSqm, 2)} m²` },
          { label: "Area (Square Meters)", value: formatNum(totalAreaSqm, 2), unit: "m²", sublabel: `${formatNum(totalAreaSqm / 0.836127, 2)} sq yd` },
          { label: "Perimeter", value: formatNum(perimeterM, 2), unit: "m", sublabel: `${formatNum(perimeterM / 0.3048, 1)} ft` },
          { label: "Volume (with Height/Depth)", value: formatNum(totalVolCum, 3), unit: "m³", sublabel: `${formatNum(cuyd, 2)} cu yd` },
        ],
    secondaryMetrics: [
      { label: "Length (m / ft)", value: `${formatNum(lM, 2)} m`, unit: `/ ${formatNum(lM / 0.3048, 1)} ft` },
      { label: "Width (m / ft)", value: `${formatNum(wM, 2)} m`, unit: `/ ${formatNum(wM / 0.3048, 1)} ft` },
      ...(wastePct > 0 ? [{ label: `Waste Allowance (${wastePct}%)`, value: formatNum(isVolumeMode ? totalVolCum - volumeCum : totalAreaSqm - areaSqm, 2), unit: isVolumeMode ? "m³" : "m²" }] : []),
    ],
    materialTable: [
      { item: "Square Footage / Area", quantity: `${formatNum(totalAreaSqm / 0.09290304, 2)} sq ft`, unit: `${formatNum(totalAreaSqm, 2)} m²`, notes: `${qty} zone(s)` },
      { item: "Cubic Volume", quantity: `${formatNum(totalVolCum, 3)} m³`, unit: `${formatNum(cuyd, 2)} cu yd`, notes: `Depth/Height ${formatNum(hM, 3)} m` },
      { item: "Linear Perimeter", quantity: `${formatNum(perimeterM, 2)} m`, unit: `${formatNum(perimeterM / 0.3048, 1)} ft`, notes: "2 × (L + W)" },
    ],
    formulaSteps: [
      { label: "Area & Perimeter", formula: "A = L × W × N; P = 2 × (L + W)", substituted: `${formatNum(lM, 2)} × ${formatNum(wM, 2)} × ${qty}`, result: `${formatNum(areaSqm, 2)} m² (${formatNum(areaSqft, 1)} sq ft)` },
      { label: "Volume", formula: "V = A × H × (1 + Waste%/100)", substituted: `${formatNum(areaSqm, 2)} × ${formatNum(hM, 3)} × ${formatNum(1 + wastePct / 100, 2)}`, result: `${formatNum(totalVolCum, 3)} m³ (${formatNum(cuyd, 2)} cu yd)` },
    ],
    assumptions: ["Exact international conversions: 1 m² = 10.76391 sq ft; 1 m³ = 35.31467 cu ft = 1.30795 cu yd."],
    diagramDimensions: [{ label: "Length", value: `${formatNum(lM, 2)} m` }, { label: "Width", value: `${formatNum(wM, 2)} m` }],
  };
}
