import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface LandscapingInput {
  variant?: string;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  depth: number;
  depthUnit: LengthUnit;
  wastePercent: number;
  // Bulk / bag density
  densityKgPerCum: number; // Mulch ~400, Topsoil ~1250, Gravel ~1600
  bagLitres: number; // e.g., 56.6 L (2 cu ft) or 50 L
  // Paver specifics
  paverLengthMm: number;
  paverWidthMm: number;
  // Retaining wall specifics
  wallHeight: number;
  wallHeightUnit: LengthUnit;
  blockLengthMm: number;
  blockHeightMm: number;
  // Fence specifics
  postSpacing: number;
  postSpacingUnit: LengthUnit;
  railsPerBay: number;
  // Deck specifics
  boardWidthMm: number;
  boardGapMm: number;
  joistSpacingMm: number;
  costPerUnit?: number;
  region: RegionCode;
}

export function calculateLandscaping(input: LandscapingInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const lM = toMeters(sanitizePositive(input.length), input.lengthUnit);
  const wM = toMeters(sanitizePositive(input.width), input.widthUnit);
  const dM = toMeters(sanitizePositive(input.depth), input.depthUnit);
  const wastePct = Math.min(40, sanitizePositive(input.wastePercent, 10));
  const areaSqm = lM * wM;
  const areaSqft = areaSqm / 0.09290304;
  const variant = input.variant ?? "mulch";
  const unitCost = sanitizePositive(input.costPerUnit, 0);

  if (variant === "paver") {
    const pLM = Math.max(0.05, sanitizePositive(input.paverLengthMm, 200) / 1000);
    const pWM = Math.max(0.05, sanitizePositive(input.paverWidthMm, 100) / 1000);
    const paverArea = pLM * pWM;
    const basePavers = Math.ceil(areaSqm / paverArea);
    const totalPavers = Math.ceil(basePavers * (1 + wastePct / 100));
    // Bedding sand 25 mm (0.025 m), compacted gravel base 100 mm (0.10 m)
    const beddingSandCum = areaSqm * 0.025 * 1.1;
    const baseGravelCum = areaSqm * 0.1 * 1.15;
    const polymericSandKg = areaSqm * 1.5;
    const totalCost = unitCost > 0 ? totalPavers * unitCost : 0;

    return {
      primaryMetrics: [
        { label: `Pavers Needed (${wastePct}% waste)`, value: totalPavers.toLocaleString("en-US"), unit: "pavers", highlight: true, sublabel: `${basePavers.toLocaleString("en-US")} net` },
        { label: "Patio / Walkway Area", value: formatNum(areaSqm, 2), unit: "m²", sublabel: `${formatNum(areaSqft, 1)} sq ft` },
        { label: "Gravel Sub-Base (100 mm)", value: formatNum(baseGravelCum, 2), unit: "m³", sublabel: `${formatNum(baseGravelCum / 0.76455, 2)} cu yd` },
        { label: "Bedding Sand (25 mm)", value: formatNum(beddingSandCum, 2), unit: "m³", sublabel: `~${formatNum(polymericSandKg, 0)} kg joint sand` },
      ],
      secondaryMetrics: [
        { label: "Paver Size", value: `${(pLM * 1000).toFixed(0)} × ${(pWM * 1000).toFixed(0)}`, unit: "mm" },
        { label: "Edge Restraint Perimeter", value: formatNum(2 * (lM + wM), 2), unit: "m" },
        ...(totalCost > 0 ? [{ label: "Estimated Paver Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
      ],
      materialTable: [
        { item: "Interlocking Concrete / Stone Pavers", quantity: `${totalPavers} pcs`, unit: `${formatNum(areaSqm, 2)} m²`, notes: `Includes ${wastePct}% cut waste`, estimatedCost: totalCost > 0 ? totalCost : undefined },
        { item: "Crushed Stone Base (100 mm compacted)", quantity: `${formatNum(baseGravelCum, 2)} m³`, unit: `${formatNum(baseGravelCum * 1.55, 2)} metric tons`, notes: "Includes 15% compaction factor" },
        { item: "Sharp Bedding Sand (25 mm)", quantity: `${formatNum(beddingSandCum, 2)} m³`, unit: `${formatNum(beddingSandCum * 1.6, 2)} metric tons`, notes: "Screeded layer under pavers" },
        { item: "Polymeric Joint Sand", quantity: `${formatNum(polymericSandKg, 1)} kg`, unit: `${Math.ceil(polymericSandKg / 22.7)} × 50 lb bags`, notes: "Approx. 1.5 kg/m² for standard joints" },
      ],
      formulaSteps: [
        { label: "Paver Count", formula: "N = ceil((L × W / A_paver) × (1 + Waste%/100))", substituted: `ceil((${formatNum(areaSqm, 2)} / ${formatNum(paverArea, 4)}) × ${formatNum(1 + wastePct / 100, 2)})`, result: `${totalPavers} pavers` },
        { label: "Sub-Base & Bedding Volume", formula: "V_base = Area × 0.10 × 1.15; V_sand = Area × 0.025 × 1.10", substituted: `${formatNum(areaSqm, 2)} × 0.115 & 0.0275`, result: `${formatNum(baseGravelCum, 2)} m³ gravel, ${formatNum(beddingSandCum, 2)} m³ sand` },
      ],
      assumptions: ["Assumes pedestrian patio sub-base of 100 mm (4 in) compacted crushed stone and 25 mm (1 in) bedding sand. Vehicular driveways typically require 150–200 mm compacted base."],
      diagramDimensions: [{ label: "Length", value: `${formatNum(lM, 2)} m` }, { label: "Width", value: `${formatNum(wM, 2)} m` }],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: { baseQuantity: `${basePavers} pcs`, wasteQuantity: `${totalPavers - basePavers} pcs`, totalWithWaste: `${totalPavers} pcs`, wastePercent: wastePct },
    };
  }

  if (variant === "retaining-wall") {
    const wallHtM = toMeters(sanitizePositive(input.wallHeight, 0.9), input.wallHeightUnit);
    const bLenM = Math.max(0.1, sanitizePositive(input.blockLengthMm, 400) / 1000);
    const bHtM = Math.max(0.05, sanitizePositive(input.blockHeightMm, 150) / 1000);
    const courses = Math.ceil(wallHtM / bHtM);
    const blocksPerCourse = Math.ceil(lM / bLenM);
    const baseBlocks = courses * blocksPerCourse;
    const totalBlocks = Math.ceil(baseBlocks * (1 + wastePct / 100));
    const capBlocks = Math.ceil((lM / bLenM) * 1.05);
    const backfillGravelCum = lM * wallHtM * 0.3; // 300 mm drainage zone behind wall
    const totalCost = unitCost > 0 ? totalBlocks * unitCost : 0;

    return {
      primaryMetrics: [
        { label: `Wall Blocks Needed (${wastePct}% waste)`, value: `${totalBlocks}`, unit: "blocks", highlight: true, sublabel: `${courses} courses × ${blocksPerCourse} blocks/course` },
        { label: "Cap Units", value: `${capBlocks}`, unit: "caps", sublabel: "Top course coping units" },
        { label: "Drainage Gravel Backfill", value: formatNum(backfillGravelCum, 2), unit: "m³", sublabel: "300 mm (12 in) drainage zone behind wall" },
        { label: "Wall Face Area", value: formatNum(lM * wallHtM, 2), unit: "m²", sublabel: `${formatNum((lM * wallHtM) / 0.092903, 1)} sq ft` },
      ],
      secondaryMetrics: [
        { label: "Courses High", value: `${courses}`, unit: "courses" },
        { label: "Base Levelling Gravel (150 mm)", value: formatNum(lM * 0.6 * 0.15, 2), unit: "m³" },
        ...(totalCost > 0 ? [{ label: "Estimated Block Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
      ],
      materialTable: [
        { item: "Segmental Retaining Wall Blocks", quantity: `${totalBlocks} blocks`, unit: `${(bLenM * 1000).toFixed(0)}×${(bHtM * 1000).toFixed(0)} mm face`, notes: `Includes ${wastePct}% waste`, estimatedCost: totalCost > 0 ? totalCost : undefined },
        { item: "Cap / Coping Blocks", quantity: `${capBlocks} caps`, unit: "top course", notes: "Includes 5% cut allowance" },
        { item: "Clean Crushed Drainage Stone", quantity: `${formatNum(backfillGravelCum, 2)} m³`, unit: `${formatNum(backfillGravelCum * 1.5, 2)} metric tons`, notes: "Behind wall + perforated drain pipe recommended" },
      ],
      formulaSteps: [
        { label: "Courses & Blocks per Course", formula: "Courses = ceil(H / h_block); PerCourse = ceil(L / l_block)", substituted: `ceil(${formatNum(wallHtM, 2)}/${formatNum(bHtM, 3)}) × ceil(${formatNum(lM, 2)}/${formatNum(bLenM, 3)})`, result: `${courses} × ${blocksPerCourse} = ${baseBlocks} net` },
      ],
      assumptions: ["Applies to gravity segmental retaining walls up to ~1.0–1.2 m (3–4 ft) depending on soil type and surcharge. Walls over 1.2 m (4 ft) or supporting slopes/driveways generally require geogrid reinforcement and a structural/geotechnical engineer."],
      disclaimer: "Planning estimate only. Consult local building codes and a structural engineer for walls exceeding 1.0–1.2 m (3–4 ft) or carrying surcharge loads.",
      diagramDimensions: [{ label: "Length", value: `${formatNum(lM, 2)} m` }, { label: "Height", value: `${formatNum(wallHtM, 2)} m` }],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: { baseQuantity: `${baseBlocks} blocks`, wasteQuantity: `${totalBlocks - baseBlocks} blocks`, totalWithWaste: `${totalBlocks} blocks`, wastePercent: wastePct },
    };
  }

  if (variant === "fence") {
    const spacingM = Math.max(0.5, toMeters(sanitizePositive(input.postSpacing, 2.4), input.postSpacingUnit));
    const bays = Math.max(1, Math.ceil(lM / spacingM));
    const posts = bays + 1;
    const railsPerBay = Math.max(1, Math.round(sanitizePositive(input.railsPerBay, 2)));
    const totalRails = bays * railsPerBay;
    const picketWidthM = Math.max(0.05, sanitizePositive(input.boardWidthMm, 100) / 1000);
    const picketGapM = sanitizePositive(input.boardGapMm, 10) / 1000;
    const picketsBase = Math.ceil(lM / (picketWidthM + picketGapM));
    const totalPickets = Math.ceil(picketsBase * (1 + wastePct / 100));
    const concreteBagsPerPost = 2; // approx two 25-36 kg bags per post hole
    const totalConcreteBags = posts * concreteBagsPerPost;
    const totalCost = unitCost > 0 ? lM * unitCost : 0;

    return {
      primaryMetrics: [
        { label: "Fence Posts Required", value: `${posts}`, unit: "posts", highlight: true, sublabel: `${bays} bays at ${formatNum(spacingM, 2)} m spacing` },
        { label: "Horizontal Rails", value: `${totalRails}`, unit: "rails", sublabel: `${railsPerBay} rails per bay` },
        { label: "Pickets / Vertical Boards", value: `${totalPickets}`, unit: "pickets", sublabel: `Includes ${wastePct}% waste` },
        { label: "Post-Hole Concrete Bags", value: `${totalConcreteBags}`, unit: "bags", sublabel: "Approx. 2 bags per post hole" },
      ],
      secondaryMetrics: [
        { label: "Total Fence Run", value: formatNum(lM, 2), unit: "m" },
        { label: "Total Fence Run (ft)", value: formatNum(lM / 0.3048, 1), unit: "ft" },
        ...(totalCost > 0 ? [{ label: "Estimated Fence Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
      ],
      materialTable: [
        { item: "Fence Posts", quantity: `${posts} posts`, unit: `${formatNum(spacingM, 2)} m O.C.`, notes: "End, corner, and line posts" },
        { item: "Horizontal Rails", quantity: `${totalRails} rails`, unit: `${formatNum(spacingM, 2)} m length`, notes: `${railsPerBay} rails per bay` },
        { item: "Vertical Pickets / Slats", quantity: `${totalPickets} pcs`, unit: `${(picketWidthM * 1000).toFixed(0)} mm + ${(picketGapM * 1000).toFixed(0)} mm gap`, notes: `Includes ${wastePct}% allowance` },
        { item: "Fast-Setting Post Concrete", quantity: `${totalConcreteBags} bags`, unit: "2 bags/post", notes: "Adjust for frost depth and soil type" },
      ],
      formulaSteps: [
        { label: "Bays & Posts", formula: "Bays = ceil(L / Spacing); Posts = Bays + 1", substituted: `ceil(${formatNum(lM, 2)} / ${formatNum(spacingM, 2)}) + 1`, result: `${bays} bays, ${posts} posts` },
        { label: "Pickets Required", formula: "Pickets = ceil(L / (w_picket + gap)) × (1 + Waste%)", substituted: `ceil(${formatNum(lM, 2)} / ${formatNum(picketWidthM + picketGapM, 3)}) × ${formatNum(1 + wastePct / 100, 2)}`, result: `${totalPickets} pickets` },
      ],
      assumptions: ["Assumes straight run without double gate posts; add 1 extra post per gate opening."],
      diagramDimensions: [{ label: "Fence Run", value: `${formatNum(lM, 2)} m` }, { label: "Spacing", value: `${formatNum(spacingM, 2)} m` }],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: { baseQuantity: `${picketsBase} pickets`, wasteQuantity: `${totalPickets - picketsBase} pickets`, totalWithWaste: `${totalPickets} pickets`, wastePercent: wastePct },
    };
  }

  if (variant === "deck") {
    const bWidthM = Math.max(0.05, sanitizePositive(input.boardWidthMm, 140) / 1000);
    const bGapM = sanitizePositive(input.boardGapMm, 5) / 1000;
    const joistSpM = Math.max(0.2, sanitizePositive(input.joistSpacingMm, 400) / 1000);
    const rowsOfBoards = Math.ceil(wM / (bWidthM + bGapM));
    const totalBoardLinearM = rowsOfBoards * lM * (1 + wastePct / 100);
    const joists = Math.ceil(lM / joistSpM) + 1;
    const totalJoistM = joists * wM + 2 * lM; // includes rim joists
    const screwsCount = Math.ceil(rowsOfBoards * joists * 2 * 1.1);
    const totalCost = unitCost > 0 ? areaSqm * (1 + wastePct / 100) * unitCost : 0;

    return {
      primaryMetrics: [
        { label: "Deck Area", value: formatNum(areaSqm, 2), unit: "m²", highlight: true, sublabel: `${formatNum(areaSqft, 1)} sq ft` },
        { label: `Decking Boards (Linear Length)`, value: formatNum(totalBoardLinearM, 1), unit: "m", sublabel: `${rowsOfBoards} board rows (+${wastePct}% waste)` },
        { label: "Structural Joists + Rim", value: `${joists} joists`, unit: `${formatNum(totalJoistM, 1)} m`, sublabel: `At ${(joistSpM * 1000).toFixed(0)} mm O.C. spacing` },
        { label: "Deck Screws / Fasteners", value: `${screwsCount}`, unit: "screws", sublabel: "2 fasteners per board-joist intersection + 10%" },
      ],
      secondaryMetrics: [
        { label: "Decking Coverage Width", value: `${(bWidthM * 1000).toFixed(0)} + ${(bGapM * 1000).toFixed(0)}`, unit: "mm" },
        ...(totalCost > 0 ? [{ label: "Estimated Deck Material Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
      ],
      materialTable: [
        { item: "Decking Boards", quantity: `${formatNum(totalBoardLinearM, 1)} linear m`, unit: `${rowsOfBoards} runs × ${formatNum(lM, 2)} m`, notes: `Includes ${wastePct}% end-cut waste`, estimatedCost: totalCost > 0 ? totalCost : undefined },
        { item: "Joists & Rim Boards", quantity: `${formatNum(totalJoistM, 1)} linear m`, unit: `${joists} interior joists`, notes: `${(joistSpM * 1000).toFixed(0)} mm O.C.` },
        { item: "Stainless / Coated Deck Screws", quantity: `${screwsCount} pcs`, unit: "fasteners", notes: "Add joist hangers and ledger fasteners separately" },
      ],
      formulaSteps: [
        { label: "Decking Linear Meters", formula: "L_boards = ceil(W / (w_board + gap)) × L × (1 + Waste%)", substituted: `${rowsOfBoards} × ${formatNum(lM, 2)} × ${formatNum(1 + wastePct / 100, 2)}`, result: `${formatNum(totalBoardLinearM, 1)} m` },
      ],
      assumptions: ["Joist span, footing sizing, ledger attachment, and guardrails must comply with local residential building codes."],
      disclaimer: "Material takeoff estimate only; structural framing member sizes and spans require verification against local building codes.",
      diagramDimensions: [{ label: "Length", value: `${formatNum(lM, 2)} m` }, { label: "Width", value: `${formatNum(wM, 2)} m` }],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: { baseQuantity: `${formatNum(rowsOfBoards * lM, 1)} m`, wasteQuantity: `${formatNum(totalBoardLinearM - rowsOfBoards * lM, 1)} m`, totalWithWaste: `${formatNum(totalBoardLinearM, 1)} m`, wastePercent: wastePct },
    };
  }

  if (variant === "lawn" || variant === "sod") {
    const totalAreaSqm = areaSqm * (1 + wastePct / 100);
    const totalAreaSqft = totalAreaSqm / 0.09290304;
    const sodRolls1Sqm = Math.ceil(totalAreaSqm);
    const sodPallets45Sqm = totalAreaSqm / 41.8; // ~450 sq ft standard pallet
    const seedKg = (areaSqm / 100) * 3.5; // ~3.5 kg per 100 m² new lawn
    const totalCost = unitCost > 0 ? totalAreaSqm * unitCost : 0;

    return {
      primaryMetrics: [
        { label: `Lawn / Sod Area (${wastePct}% waste)`, value: formatNum(totalAreaSqm, 2), unit: "m²", highlight: true, sublabel: `${formatNum(totalAreaSqft, 1)} sq ft` },
        { label: "Standard Sod Rolls (1 m²)", value: `${sodRolls1Sqm}`, unit: "rolls", sublabel: `~${formatNum(sodPallets45Sqm, 2)} standard pallets (450 sq ft)` },
        { label: "Alternative: Grass Seed (New Lawn)", value: formatNum(seedKg, 1), unit: "kg", sublabel: "~3.5 kg per 100 m²" },
        ...(totalCost > 0 ? [{ label: "Estimated Sod Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
      ],
      secondaryMetrics: [
        { label: "Net Lawn Area", value: formatNum(areaSqm, 2), unit: "m²" },
        { label: "Topsoil Prep (50 mm depth)", value: formatNum(areaSqm * 0.05, 2), unit: "m³" },
      ],
      materialTable: [
        { item: "Turf / Sod Rolls", quantity: `${sodRolls1Sqm} m²`, unit: `${formatNum(totalAreaSqft, 0)} sq ft`, notes: `Includes ${wastePct}% edge trimming allowance`, estimatedCost: totalCost > 0 ? totalCost : undefined },
        { item: "Starter Topsoil (50 mm)", quantity: `${formatNum(areaSqm * 0.05, 2)} m³`, unit: `${formatNum((areaSqm * 0.05) / 0.76455, 2)} cu yd`, notes: "Optional soil levelling layer" },
      ],
      formulaSteps: [
        { label: "Sod Area With Trimming Waste", formula: "A_total = L × W × (1 + Waste%/100)", substituted: `${formatNum(lM, 2)} × ${formatNum(wM, 2)} × ${formatNum(1 + wastePct / 100, 2)}`, result: `${formatNum(totalAreaSqm, 2)} m²` },
      ],
      assumptions: ["Standard sod pallet coverage assumed at ~41.8 m² (450 sq ft); verify pallet size with local turf farm."],
      diagramDimensions: [{ label: "Length", value: `${formatNum(lM, 2)} m` }, { label: "Width", value: `${formatNum(wM, 2)} m` }],
      totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
      wasteImpact: { baseQuantity: `${formatNum(areaSqm, 2)} m²`, wasteQuantity: `${formatNum(totalAreaSqm - areaSqm, 2)} m²`, totalWithWaste: `${formatNum(totalAreaSqm, 2)} m²`, wastePercent: wastePct },
    };
  }

  // Mulch / Soil / Topsoil / Gravel Driveway / Garden Bed / Landscaping Cost
  const netVolCum = areaSqm * dM;
  const totalVolCum = netVolCum * (1 + wastePct / 100);
  const totalCuyd = totalVolCum / 0.764554857984;
  const totalCuft = totalVolCum / 0.028316846592;
  const density = sanitizePositive(input.densityKgPerCum, variant === "mulch" ? 400 : variant === "gravel-driveway" ? 1600 : 1250);
  const weightKg = totalVolCum * density;
  const weightTons = weightKg / 1000;
  const bagLitres = Math.max(5, sanitizePositive(input.bagLitres, 56.6));
  const bags = Math.ceil((totalVolCum * 1000) / bagLitres);
  const totalCost = unitCost > 0 ? totalVolCum * unitCost : 0;

  return {
    primaryMetrics: [
      { label: `Total Volume (with ${wastePct}% waste)`, value: formatNum(totalVolCum, 2), unit: "m³", highlight: true, sublabel: `${formatNum(totalCuyd, 2)} cu yd | ${formatNum(totalCuft, 1)} cu ft` },
      { label: `Bagged Equivalent (${formatNum(bagLitres, 0)} L bags)`, value: `${bags}`, unit: "bags", sublabel: `Bulk weight ~${formatNum(weightTons, 2)} metric tons` },
      { label: "Coverage Area", value: formatNum(areaSqm, 2), unit: "m²", sublabel: `${formatNum(areaSqft, 1)} sq ft @ ${(dM * 1000).toFixed(0)} mm depth` },
      ...(totalCost > 0 ? [{ label: "Estimated Material Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
    ],
    secondaryMetrics: [
      { label: "Net Volume", value: formatNum(netVolCum, 3), unit: "m³" },
      { label: "Assumed Density", value: `${density}`, unit: "kg/m³" },
      { label: "Total Weight", value: formatNum(weightKg, 0), unit: "kg" },
    ],
    materialTable: [
      {
        item: variant === "mulch" ? "Landscape Mulch" : variant === "gravel-driveway" ? "Driveway Gravel" : "Topsoil / Garden Soil",
        quantity: `${formatNum(totalVolCum, 2)} m³ (${formatNum(totalCuyd, 2)} cu yd)`,
        unit: `${bags} bags (${formatNum(weightTons, 2)} t)`,
        notes: `Depth ${(dM * 1000).toFixed(0)} mm, density ${density} kg/m³`,
        estimatedCost: totalCost > 0 ? totalCost : undefined,
      },
    ],
    formulaSteps: [
      { label: "Bed / Driveway Volume", formula: "V = L × W × Depth × (1 + Waste%/100)", substituted: `${formatNum(lM, 2)} × ${formatNum(wM, 2)} × ${formatNum(dM, 3)} × ${formatNum(1 + wastePct / 100, 2)}`, result: `${formatNum(totalVolCum, 3)} m³ (${formatNum(totalCuyd, 2)} cu yd)` },
    ],
    assumptions: [`Assumed material bulk density of ${density} kg/m³. Bag count assumes ${formatNum(bagLitres, 1)} L (approx. ${(bagLitres / 28.3168).toFixed(1)} cu ft) per bag.`],
    diagramDimensions: [{ label: "Length", value: `${formatNum(lM, 2)} m` }, { label: "Width", value: `${formatNum(wM, 2)} m` }, { label: "Depth", value: `${(dM * 1000).toFixed(0)} mm` }],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
    wasteImpact: { baseQuantity: `${formatNum(netVolCum, 2)} m³`, wasteQuantity: `${formatNum(totalVolCum - netVolCum, 2)} m³`, totalWithWaste: `${formatNum(totalVolCum, 2)} m³`, wastePercent: wastePct },
  };
}
