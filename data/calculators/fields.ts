import type { CalculatorField } from "@/types";

const MIX_OPTIONS = [
  { label: "M20 (1 : 1.5 : 3) — Slabs, Columns & Beams", value: "M20" },
  { label: "M15 (1 : 2 : 4) — Footings & Patios", value: "M15" },
  { label: "M10 (1 : 3 : 6) — Lean Concrete / Levelling", value: "M10" },
  { label: "M25 (1 : 1 : 2) — High Strength", value: "M25" },
  { label: "Custom Mix Ratio", value: "CUSTOM" },
];

export function concreteFields(variant: string): CalculatorField[] {
  if (variant === "column-round") {
    return [
      { key: "diameter", label: "Column Diameter", type: "small-length", defaultValue: 300, min: 50, step: 10, group: "dimensions" },
      { key: "thickness", label: "Column Height", type: "length", defaultValue: 3, min: 0.1, step: 0.1, group: "dimensions" },
      { key: "quantity", label: "Number of Columns", type: "number", defaultValue: 4, min: 1, step: 1, group: "dimensions" },
      { key: "mixGrade", label: "Concrete Mix Grade", type: "select", defaultValue: "M20", options: MIX_OPTIONS, group: "materials" },
      { key: "wastePercent", label: "Waste Allowance (%)", type: "number", defaultValue: 8, min: 0, max: 50, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "cementBagWeightKg", label: "Cement Bag Weight (kg)", type: "number", defaultValue: 50, min: 10, max: 100, step: 0.5, unitLabel: "kg", group: "assumptions" },
      { key: "readyMixCostPerCum", label: "Ready-Mix Price / m³ (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
    ];
  }

  if (variant === "staircase") {
    return [
      { key: "steps", label: "Number of Steps (Risers)", type: "number", defaultValue: 12, min: 2, max: 40, step: 1, group: "dimensions" },
      { key: "riser", label: "Riser Height (R)", type: "small-length", defaultValue: 175, min: 50, step: 5, group: "dimensions" },
      { key: "tread", label: "Tread Depth (T)", type: "small-length", defaultValue: 275, min: 100, step: 5, group: "dimensions" },
      { key: "stairWidth", label: "Staircase Width", type: "length", defaultValue: 1.1, min: 0.3, step: 0.05, group: "dimensions" },
      { key: "waistThickness", label: "Waist Slab Thickness", type: "small-length", defaultValue: 150, min: 75, step: 10, group: "dimensions" },
      { key: "mixGrade", label: "Concrete Mix Grade", type: "select", defaultValue: "M20", options: MIX_OPTIONS, group: "materials" },
      { key: "wastePercent", label: "Waste Allowance (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "readyMixCostPerCum", label: "Ready-Mix Price / m³ (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
    ];
  }

  const lenDefault = variant === "driveway" ? 8 : variant === "footing" ? 12 : variant === "beam" ? 5 : 4;
  const widDefault = variant === "driveway" ? 4 : variant === "footing" ? 0.6 : variant === "beam" ? 0.3 : variant === "wall" ? 0.2 : 3;
  const thickDefault = variant === "wall" ? 3 : variant === "beam" ? 0.45 : variant === "footing" ? 0.3 : 150;
  const thickType = variant === "wall" || variant === "beam" || variant === "footing" ? "length" : "small-length";
  const thickLabel = variant === "wall" ? "Wall Height" : variant === "beam" ? "Beam Depth" : variant === "footing" ? "Footing Depth" : "Slab Thickness";

  return [
    { key: "length", label: variant === "wall" ? "Wall Length" : "Length", type: "length", defaultValue: lenDefault, min: 0.01, step: 0.1, group: "dimensions" },
    { key: "width", label: variant === "wall" ? "Wall Thickness" : "Width", type: "length", defaultValue: widDefault, min: 0.01, step: 0.05, group: "dimensions" },
    { key: "thickness", label: thickLabel, type: thickType, defaultValue: thickDefault, min: 0.01, step: 1, group: "dimensions" },
    { key: "quantity", label: "Quantity / Zones", type: "number", defaultValue: 1, min: 1, step: 1, group: "dimensions" },
    { key: "mixGrade", label: "Concrete Mix Ratio", type: "select", defaultValue: "M20", options: MIX_OPTIONS, group: "materials" },
    { key: "customCementPart", label: "Custom Cement Part", type: "number", defaultValue: 1, min: 0.5, step: 0.5, group: "materials", showWhen: { key: "mixGrade", value: "CUSTOM" } },
    { key: "customSandPart", label: "Custom Sand Part", type: "number", defaultValue: 1.5, min: 0.5, step: 0.5, group: "materials", showWhen: { key: "mixGrade", value: "CUSTOM" } },
    { key: "customAggPart", label: "Custom Aggregate Part", type: "number", defaultValue: 3, min: 0.5, step: 0.5, group: "materials", showWhen: { key: "mixGrade", value: "CUSTOM" } },
    { key: "wastePercent", label: "Waste Percentage (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 1, unitLabel: "%", group: "assumptions" },
    { key: "dryVolumeFactor", label: "Dry Volume Factor", type: "number", defaultValue: 1.54, min: 1.3, max: 1.7, step: 0.01, group: "assumptions" },
    { key: "cementBagWeightKg", label: "Cement Bag Weight (kg)", type: "number", defaultValue: 50, min: 10, max: 100, step: 0.5, unitLabel: "kg", group: "assumptions" },
    { key: "readyMixCostPerCum", label: "Ready-Mix Price / m³ (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
    { key: "cementCostPerBag", label: "Cement Price / Bag (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.5, group: "cost" },
  ];
}

export function masonryFields(variant: string): CalculatorField[] {
  const isBlock = variant.includes("block");
  const isAAC = variant === "aac-block";
  return [
    { key: "wallLength", label: "Wall Length", type: "length", defaultValue: 6, min: 0.1, step: 0.1, group: "dimensions" },
    { key: "wallHeight", label: "Wall Height", type: "length", defaultValue: 3, min: 0.1, step: 0.1, group: "dimensions" },
    { key: "wallThickness", label: "Wall Thickness", type: "small-length", defaultValue: isBlock ? 200 : 100, min: 50, step: 5, group: "dimensions" },
    { key: "openingsAreaSqm", label: "Doors & Windows Area (m²)", type: "number", defaultValue: 2.0, min: 0, step: 0.1, unitLabel: "m²", group: "dimensions", helpText: "Total opening area to subtract" },
    { key: "unitLengthMm", label: isBlock ? "Block Length (mm)" : "Brick Length (mm)", type: "number", defaultValue: isAAC ? 600 : isBlock ? 400 : 190, min: 50, step: 1, unitLabel: "mm", group: "materials" },
    { key: "unitWidthMm", label: isBlock ? "Block Width (mm)" : "Brick Width (mm)", type: "number", defaultValue: isBlock ? 200 : 90, min: 40, step: 1, unitLabel: "mm", group: "materials" },
    { key: "unitHeightMm", label: isBlock ? "Block Height (mm)" : "Brick Height (mm)", type: "number", defaultValue: isBlock ? 200 : 90, min: 30, step: 1, unitLabel: "mm", group: "materials" },
    { key: "mortarJointMm", label: "Mortar Joint Thickness (mm)", type: "number", defaultValue: isAAC ? 3 : 10, min: 1, max: 30, step: 0.5, unitLabel: "mm", group: "assumptions" },
    {
      key: "mortarRatioSand",
      label: "Mortar Ratio (Cement : Sand)",
      type: "select",
      defaultValue: "5",
      options: [
        { label: "1 : 4 (Heavy Load / External)", value: "4" },
        { label: "1 : 5 (Standard Masonry)", value: "5" },
        { label: "1 : 6 (Partition / Internal)", value: "6" },
      ],
      group: "assumptions",
    },
    { key: "wastePercent", label: "Wastage Allowance (%)", type: "number", defaultValue: 5, min: 0, max: 35, step: 1, unitLabel: "%", group: "assumptions" },
    { key: "unitCostPerPiece", label: isBlock ? "Price per Block (Optional)" : "Price per Brick (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.05, group: "cost" },
    { key: "cementCostPerBag", label: "Cement Price / Bag (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.5, group: "cost" },
  ];
}

export function materialFields(variant: string): CalculatorField[] {
  const isSingle = ["sand", "gravel", "aggregate", "stone", "sand-volume", "aggregate-volume", "sand-cost", "aggregate-cost"].includes(variant);
  return [
    {
      key: "inputMode",
      label: "Input Method",
      type: "select",
      defaultValue: "dimensions",
      options: [
        { label: "By Dimensions (L × W × Depth)", value: "dimensions" },
        { label: "By Direct Volume", value: "volume" },
      ],
      group: "dimensions",
    },
    { key: "length", label: "Length", type: "length", defaultValue: 5, min: 0.01, step: 0.1, group: "dimensions", showWhen: { key: "inputMode", value: "dimensions" } },
    { key: "width", label: "Width", type: "length", defaultValue: 4, min: 0.01, step: 0.1, group: "dimensions", showWhen: { key: "inputMode", value: "dimensions" } },
    { key: "depth", label: "Thickness / Depth", type: "small-length", defaultValue: 150, min: 1, step: 5, group: "dimensions", showWhen: { key: "inputMode", value: "dimensions" } },
    { key: "directVolume", label: "Wet Volume", type: "volume", defaultValue: 2, min: 0.01, step: 0.1, group: "dimensions", showWhen: { key: "inputMode", value: "volume" } },
    ...(!isSingle
      ? [
          {
            key: "mixGrade",
            label: "Mix Ratio",
            type: "select" as const,
            defaultValue: "M20",
            options: [
              { label: "M20 Concrete (1 : 1.5 : 3)", value: "M20" },
              { label: "M15 Concrete (1 : 2 : 4)", value: "M15" },
              { label: "M10 Concrete (1 : 3 : 6)", value: "M10" },
              { label: "M25 Concrete (1 : 1 : 2)", value: "M25" },
              { label: "Mortar 1 : 4", value: "MORTAR_1_4" },
              { label: "Mortar 1 : 6", value: "MORTAR_1_6" },
            ],
            group: "materials" as const,
          },
          { key: "dryFactor", label: "Dry Volume Factor", type: "number" as const, defaultValue: 1.54, min: 1.1, max: 1.8, step: 0.01, group: "assumptions" as const },
          { key: "bagWeightKg", label: "Cement Bag Weight (kg)", type: "number" as const, defaultValue: 50, min: 10, max: 100, step: 0.5, unitLabel: "kg", group: "assumptions" as const },
          { key: "costPerBag", label: "Cement Price / Bag (Optional)", type: "number" as const, defaultValue: 0, min: 0, step: 0.5, group: "cost" as const },
        ]
      : [
          { key: "densityKgPerCum", label: "Bulk Density (kg/m³)", type: "number" as const, defaultValue: variant.includes("sand") ? 1600 : 1520, min: 500, max: 3000, step: 10, unitLabel: "kg/m³", group: "assumptions" as const },
          { key: "costPerCum", label: "Price per m³ (Optional)", type: "number" as const, defaultValue: 0, min: 0, step: 1, group: "cost" as const },
          { key: "costPerTon", label: "Or Price per Metric Ton (Optional)", type: "number" as const, defaultValue: 0, min: 0, step: 1, group: "cost" as const },
        ]),
    { key: "wastePercent", label: "Waste / Compaction (%)", type: "number", defaultValue: 5, min: 0, max: 50, step: 1, unitLabel: "%", group: "assumptions" },
  ];
}

export function flooringFields(variant: string): CalculatorField[] {
  const isPlank = ["carpet", "hardwood", "laminate", "vinyl"].includes(variant);
  return [
    { key: "roomLength", label: variant === "wall-tile" ? "Wall Length" : "Room Length", type: "length", defaultValue: 5, min: 0.1, step: 0.1, group: "dimensions" },
    { key: "roomWidth", label: variant === "wall-tile" ? "Wall Height" : "Room Width", type: "length", defaultValue: 4, min: 0.1, step: 0.1, group: "dimensions" },
    { key: "deductionAreaSqm", label: "Cutouts / Obstacles (m²)", type: "number", defaultValue: 0, min: 0, step: 0.1, unitLabel: "m²", group: "dimensions" },
    ...(!isPlank
      ? [
          { key: "tileLengthMm", label: "Tile Length (mm)", type: "number" as const, defaultValue: variant === "bathroom-tile" ? 300 : 600, min: 20, step: 10, unitLabel: "mm", group: "materials" as const },
          { key: "tileWidthMm", label: "Tile Width (mm)", type: "number" as const, defaultValue: variant === "bathroom-tile" ? 300 : 600, min: 20, step: 10, unitLabel: "mm", group: "materials" as const },
          { key: "tileThicknessMm", label: "Tile Thickness (mm)", type: "number" as const, defaultValue: 9, min: 3, max: 30, step: 1, unitLabel: "mm", group: "materials" as const },
          { key: "groutJointMm", label: "Grout Joint Gap (mm)", type: "number" as const, defaultValue: 3, min: 0.5, max: 15, step: 0.5, unitLabel: "mm", group: "assumptions" as const },
          { key: "tilesPerBox", label: "Tiles per Box", type: "number" as const, defaultValue: 4, min: 1, max: 100, step: 1, group: "materials" as const },
          { key: "adhesiveCoverageKgPerSqm", label: "Adhesive Rate (kg/m²)", type: "number" as const, defaultValue: 4.5, min: 1, max: 15, step: 0.5, unitLabel: "kg/m²", group: "assumptions" as const },
        ]
      : [{ key: "boxCoverageSqm", label: variant === "carpet" ? "Roll / Cut Coverage (m²)" : "Box Coverage (m²)", type: "number" as const, defaultValue: variant === "carpet" ? 4.0 : 2.2, min: 0.2, step: 0.1, unitLabel: "m²", group: "materials" as const }]),
    {
      key: "pattern",
      label: "Layout Pattern",
      type: "select",
      defaultValue: "straight",
      options: [
        { label: "Straight / Grid (10% waste)", value: "straight" },
        { label: "Diagonal 45° (15% waste)", value: "diagonal" },
        { label: "Herringbone (18% waste)", value: "herringbone" },
      ],
      group: "assumptions",
    },
    { key: "customWastePercent", label: "Custom Waste (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 1, unitLabel: "%", group: "assumptions" },
    { key: "costPerSqm", label: "Price per m² (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
  ];
}

export function paintingFields(variant: string): CalculatorField[] {
  const isWallpaper = variant === "wallpaper";
  const isCeiling = variant === "ceiling-paint";
  return [
    { key: "roomLength", label: "Room / Wall Length", type: "length", defaultValue: 5, min: 0.2, step: 0.1, group: "dimensions" },
    { key: "roomWidth", label: "Room Width", type: "length", defaultValue: 4, min: 0.2, step: 0.1, group: "dimensions" },
    ...(!isCeiling ? [{ key: "wallHeight", label: "Wall Height", type: "length" as const, defaultValue: 3, min: 0.5, step: 0.1, group: "dimensions" as const }] : []),
    ...(!isCeiling
      ? [
          { key: "doorsCount", label: "Number of Doors", type: "number" as const, defaultValue: 1, min: 0, step: 1, group: "dimensions" as const },
          { key: "windowsCount", label: "Number of Windows", type: "number" as const, defaultValue: 2, min: 0, step: 1, group: "dimensions" as const },
        ]
      : []),
    ...(!isWallpaper
      ? [
          {
            key: "includeCeiling",
            label: "Include Ceiling?",
            type: "select" as const,
            defaultValue: isCeiling ? "yes" : "no",
            options: [
              { label: "No (Walls only)", value: "no" },
              { label: "Yes (Add ceiling area)", value: "yes" },
            ],
            group: "materials" as const,
          },
          { key: "coats", label: "Number of Coats", type: "number" as const, defaultValue: 2, min: 1, max: 6, step: 1, group: "materials" as const },
          {
            key: "includePrimer",
            label: "Include Primer Coat?",
            type: "select" as const,
            defaultValue: variant === "primer" ? "yes" : "no",
            options: [
              { label: "No", value: "no" },
              { label: "Yes (1 coat primer)", value: "yes" },
            ],
            group: "materials" as const,
          },
          { key: "coverageSqmPerLitre", label: "Coverage (m² per Litre)", type: "number" as const, defaultValue: 10, min: 2, max: 25, step: 0.5, unitLabel: "m²/L", group: "assumptions" as const },
          { key: "costPerLitre", label: "Paint Price / Litre (Optional)", type: "number" as const, defaultValue: 0, min: 0, step: 0.5, group: "cost" as const },
        ]
      : [
          { key: "rollWidthM", label: "Roll Width (m)", type: "number" as const, defaultValue: 0.53, min: 0.2, max: 2, step: 0.01, unitLabel: "m", group: "materials" as const },
          { key: "rollLengthM", label: "Roll Length (m)", type: "number" as const, defaultValue: 10.05, min: 1, max: 50, step: 0.05, unitLabel: "m", group: "materials" as const },
          { key: "costPerRoll", label: "Price per Roll (Optional)", type: "number" as const, defaultValue: 0, min: 0, step: 1, group: "cost" as const },
        ]),
    { key: "wastePercent", label: isWallpaper ? "Pattern Repeat / Waste (%)" : "Touch-up / Waste (%)", type: "number", defaultValue: isWallpaper ? 10 : 5, min: 0, max: 40, step: 1, unitLabel: "%", group: "assumptions" },
  ];
}

export function roofingFields(variant: string): CalculatorField[] {
  return [
    { key: "buildingLength", label: "Building Length", type: "length", defaultValue: 12, min: 1, step: 0.5, group: "dimensions" },
    { key: "buildingWidth", label: "Building Width", type: "length", defaultValue: 8, min: 1, step: 0.5, group: "dimensions" },
    { key: "overhang", label: "Eave Overhang", type: "small-length", defaultValue: 450, min: 0, step: 25, group: "dimensions" },
    {
      key: "roofType",
      label: "Roof Style",
      type: "select",
      defaultValue: "gable",
      options: [
        { label: "Gable (2 Slopes)", value: "gable" },
        { label: "Hip (4 Slopes)", value: "hip" },
        { label: "Shed / Mono-Pitch (1 Slope)", value: "shed" },
        { label: "Flat Roof (Minimal drainage pitch)", value: "flat" },
      ],
      group: "materials",
    },
    {
      key: "pitchMode",
      label: "Pitch Input Format",
      type: "select",
      defaultValue: "rise_12",
      options: [
        { label: "Rise : 12 (e.g. 5:12)", value: "rise_12" },
        { label: "Angle in Degrees (°)", value: "degrees" },
      ],
      group: "materials",
    },
    { key: "pitchRisePer12", label: "Pitch Rise (per 12)", type: "number", defaultValue: 5, min: 0.25, max: 24, step: 0.5, group: "materials", showWhen: { key: "pitchMode", value: "rise_12" } },
    { key: "pitchDegrees", label: "Roof Angle (°)", type: "number", defaultValue: 22.6, min: 1, max: 75, step: 0.5, unitLabel: "°", group: "materials", showWhen: { key: "pitchMode", value: "degrees" } },
    ...(variant === "metal"
      ? [
          { key: "metalSheetEffectiveWidthM", label: "Sheet Effective Width (m)", type: "number" as const, defaultValue: 0.91, min: 0.3, max: 2, step: 0.01, unitLabel: "m", group: "assumptions" as const },
          { key: "metalSheetLengthM", label: "Sheet Length (m)", type: "number" as const, defaultValue: 3.0, min: 1, max: 12, step: 0.1, unitLabel: "m", group: "assumptions" as const },
        ]
      : []),
    ...(variant === "tile" ? [{ key: "roofTilesPerSqm", label: "Roof Tiles per m²", type: "number" as const, defaultValue: 10.5, min: 4, max: 30, step: 0.5, group: "assumptions" as const }] : []),
    { key: "wastePercent", label: "Cutting Waste (%)", type: "number", defaultValue: 10, min: 0, max: 40, step: 1, unitLabel: "%", group: "assumptions" },
    { key: "costPerSqm", label: "Material Price / m² (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
  ];
}

export function steelFields(shape: string): CalculatorField[] {
  if (shape === "rebar-grid") {
    return [
      { key: "gridLength", label: "Slab / Area Length", type: "length", defaultValue: 6, min: 0.5, step: 0.1, group: "dimensions" },
      { key: "gridWidth", label: "Slab / Area Width", type: "length", defaultValue: 4, min: 0.5, step: 0.1, group: "dimensions" },
      { key: "diameterMm", label: "Rebar Diameter (mm)", type: "number", defaultValue: 12, min: 6, max: 40, step: 1, unitLabel: "mm", group: "materials" },
      { key: "spacingXMm", label: "Spacing X-Direction (mm)", type: "number", defaultValue: 150, min: 50, max: 600, step: 10, unitLabel: "mm", group: "materials" },
      { key: "spacingYMm", label: "Spacing Y-Direction (mm)", type: "number", defaultValue: 150, min: 50, max: 600, step: 10, unitLabel: "mm", group: "materials" },
      { key: "lapSplicePercent", label: "Lap Splice / Waste (%)", type: "number", defaultValue: 5, min: 0, max: 35, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "densityKgPerCum", label: "Steel Density (kg/m³)", type: "number", defaultValue: 7850, min: 2000, max: 9000, step: 10, unitLabel: "kg/m³", group: "assumptions" },
      { key: "costPerKg", label: "Steel Price / kg (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.05, group: "cost" },
    ];
  }

  const fields: CalculatorField[] = [];
  if (shape === "rebar" || shape === "round-bar") {
    fields.push({ key: "diameterMm", label: "Bar Diameter (mm)", type: "number", defaultValue: 12, min: 3, max: 100, step: 1, unitLabel: "mm", group: "dimensions" });
  } else if (shape === "square-bar") {
    fields.push({ key: "widthMm", label: "Side Width (mm)", type: "number", defaultValue: 20, min: 4, max: 200, step: 1, unitLabel: "mm", group: "dimensions" });
  } else if (shape === "flat-bar" || shape === "plate") {
    fields.push({ key: "widthMm", label: shape === "plate" ? "Plate Width (mm)" : "Bar Width (mm)", type: "number", defaultValue: shape === "plate" ? 1200 : 50, min: 10, step: 5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "thicknessMm", label: "Thickness (mm)", type: "number", defaultValue: shape === "plate" ? 10 : 6, min: 1, step: 0.5, unitLabel: "mm", group: "dimensions" });
  } else if (shape === "pipe") {
    fields.push({ key: "outerDiameterMm", label: "Outer Diameter (mm)", type: "number", defaultValue: 60.3, min: 10, step: 0.5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "wallThicknessMm", label: "Wall Thickness (mm)", type: "number", defaultValue: 3.6, min: 0.5, step: 0.2, unitLabel: "mm", group: "dimensions" });
  } else if (shape === "angle") {
    fields.push({ key: "legAMm", label: "Leg A Width (mm)", type: "number", defaultValue: 50, min: 15, step: 5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "legBMm", label: "Leg B Width (mm)", type: "number", defaultValue: 50, min: 15, step: 5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "thicknessMm", label: "Thickness (mm)", type: "number", defaultValue: 5, min: 2, step: 0.5, unitLabel: "mm", group: "dimensions" });
  } else if (shape === "beam") {
    fields.push({ key: "beamHeightMm", label: "Beam Height (mm)", type: "number", defaultValue: 200, min: 50, step: 5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "flangeWidthMm", label: "Flange Width (mm)", type: "number", defaultValue: 100, min: 30, step: 5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "flangeThicknessMm", label: "Flange Thickness (mm)", type: "number", defaultValue: 8.5, min: 2, step: 0.5, unitLabel: "mm", group: "dimensions" });
    fields.push({ key: "webThicknessMm", label: "Web Thickness (mm)", type: "number", defaultValue: 5.6, min: 2, step: 0.5, unitLabel: "mm", group: "dimensions" });
  }

  fields.push(
    { key: "length", label: "Piece Length", type: "length", defaultValue: shape === "plate" ? 2.4 : 12, min: 0.1, step: 0.1, group: "dimensions" },
    { key: "quantity", label: "Number of Pieces", type: "number", defaultValue: shape === "rebar" ? 20 : 4, min: 1, step: 1, group: "dimensions" },
    { key: "densityKgPerCum", label: "Steel Density (kg/m³)", type: "number", defaultValue: 7850, min: 2000, max: 9000, step: 10, unitLabel: "kg/m³", group: "assumptions" },
    { key: "costPerKg", label: "Price per kg (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.05, group: "cost" },
  );
  return fields;
}

export function landscapingFields(variant: string): CalculatorField[] {
  if (variant === "fence") {
    return [
      { key: "length", label: "Total Fence Run Length", type: "length", defaultValue: 30, min: 1, step: 0.5, group: "dimensions" },
      { key: "postSpacing", label: "Post Spacing (On-Center)", type: "length", defaultValue: 2.4, min: 0.5, step: 0.1, group: "dimensions" },
      { key: "railsPerBay", label: "Horizontal Rails per Bay", type: "number", defaultValue: 2, min: 1, max: 5, step: 1, group: "materials" },
      { key: "boardWidthMm", label: "Picket / Board Width (mm)", type: "number", defaultValue: 100, min: 40, step: 5, unitLabel: "mm", group: "materials" },
      { key: "boardGapMm", label: "Gap Between Pickets (mm)", type: "number", defaultValue: 10, min: 0, max: 100, step: 1, unitLabel: "mm", group: "materials" },
      { key: "wastePercent", label: "Picket Waste (%)", type: "number", defaultValue: 5, min: 0, max: 30, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "costPerUnit", label: "Estimated Cost / Meter (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
    ];
  }
  if (variant === "retaining-wall") {
    return [
      { key: "length", label: "Wall Length", type: "length", defaultValue: 10, min: 0.5, step: 0.5, group: "dimensions" },
      { key: "wallHeight", label: "Exposed Wall Height", type: "length", defaultValue: 0.9, min: 0.2, step: 0.1, group: "dimensions" },
      { key: "blockLengthMm", label: "Block Face Length (mm)", type: "number", defaultValue: 400, min: 100, step: 10, unitLabel: "mm", group: "materials" },
      { key: "blockHeightMm", label: "Block Height (mm)", type: "number", defaultValue: 150, min: 50, step: 10, unitLabel: "mm", group: "materials" },
      { key: "wastePercent", label: "Cutting / Breakage (%)", type: "number", defaultValue: 5, min: 0, max: 30, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "costPerUnit", label: "Price per Block (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.5, group: "cost" },
    ];
  }
  if (variant === "deck") {
    return [
      { key: "length", label: "Deck Length", type: "length", defaultValue: 6, min: 1, step: 0.2, group: "dimensions" },
      { key: "width", label: "Deck Width", type: "length", defaultValue: 4, min: 1, step: 0.2, group: "dimensions" },
      { key: "boardWidthMm", label: "Decking Board Width (mm)", type: "number", defaultValue: 140, min: 70, step: 5, unitLabel: "mm", group: "materials" },
      { key: "boardGapMm", label: "Board Gap (mm)", type: "number", defaultValue: 5, min: 2, max: 15, step: 1, unitLabel: "mm", group: "materials" },
      { key: "joistSpacingMm", label: "Joist Spacing (mm O.C.)", type: "number", defaultValue: 400, min: 250, step: 25, unitLabel: "mm", group: "assumptions" },
      { key: "wastePercent", label: "Board Cut Waste (%)", type: "number", defaultValue: 10, min: 0, max: 35, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "costPerUnit", label: "Estimated Cost / m² (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
    ];
  }
  if (variant === "paver") {
    return [
      { key: "length", label: "Patio / Path Length", type: "length", defaultValue: 6, min: 0.5, step: 0.2, group: "dimensions" },
      { key: "width", label: "Patio / Path Width", type: "length", defaultValue: 4, min: 0.5, step: 0.2, group: "dimensions" },
      { key: "paverLengthMm", label: "Paver Length (mm)", type: "number", defaultValue: 200, min: 50, step: 10, unitLabel: "mm", group: "materials" },
      { key: "paverWidthMm", label: "Paver Width (mm)", type: "number", defaultValue: 100, min: 50, step: 10, unitLabel: "mm", group: "materials" },
      { key: "wastePercent", label: "Cutting Waste (%)", type: "number", defaultValue: 10, min: 0, max: 35, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "costPerUnit", label: "Price per Paver (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.1, group: "cost" },
    ];
  }
  if (variant === "lawn" || variant === "sod") {
    return [
      { key: "length", label: "Lawn Length", type: "length", defaultValue: 12, min: 0.5, step: 0.5, group: "dimensions" },
      { key: "width", label: "Lawn Width", type: "length", defaultValue: 8, min: 0.5, step: 0.5, group: "dimensions" },
      { key: "wastePercent", label: "Trimming Allowance (%)", type: "number", defaultValue: 8, min: 0, max: 30, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "costPerUnit", label: "Sod Price / m² (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.5, group: "cost" },
    ];
  }
  return [
    { key: "length", label: "Area Length", type: "length", defaultValue: 8, min: 0.2, step: 0.2, group: "dimensions" },
    { key: "width", label: "Area Width", type: "length", defaultValue: 4, min: 0.2, step: 0.2, group: "dimensions" },
    { key: "depth", label: "Layer Depth", type: "small-length", defaultValue: variant === "gravel-driveway" ? 100 : 75, min: 10, step: 5, group: "dimensions" },
    { key: "densityKgPerCum", label: "Bulk Density (kg/m³)", type: "number", defaultValue: variant === "mulch" ? 400 : variant === "gravel-driveway" ? 1600 : 1250, min: 200, max: 2500, step: 50, unitLabel: "kg/m³", group: "assumptions" },
    { key: "bagLitres", label: "Bag Volume (Litres)", type: "number", defaultValue: 56.6, min: 10, max: 200, step: 1, unitLabel: "L", group: "assumptions" },
    { key: "wastePercent", label: "Settling / Waste (%)", type: "number", defaultValue: 10, min: 0, max: 40, step: 1, unitLabel: "%", group: "assumptions" },
    { key: "costPerUnit", label: "Price per m³ (Optional)", type: "number", defaultValue: 0, min: 0, step: 1, group: "cost" },
  ];
}

export function electricalFields(variant: string): CalculatorField[] {
  if (variant === "ohms-law" || variant === "power") {
    return [
      { key: "voltage", label: "Voltage (V)", type: "number", defaultValue: 230, min: 1, step: 1, unitLabel: "V", group: "dimensions" },
      { key: "currentAmps", label: "Current (I)", type: "number", defaultValue: 15, min: 0.1, step: 0.5, unitLabel: "A", group: "dimensions" },
      { key: "resistanceOhms", label: "Resistance (R)", type: "number", defaultValue: 12, min: 0.01, step: 0.5, unitLabel: "Ω", group: "dimensions" },
      { key: "powerFactor", label: "Power Factor (cos φ)", type: "number", defaultValue: 0.95, min: 0.1, max: 1, step: 0.05, group: "assumptions" },
      {
        key: "phase",
        label: "Phase System",
        type: "select",
        defaultValue: "single",
        options: [
          { label: "Single-Phase", value: "single" },
          { label: "Three-Phase", value: "three" },
        ],
        group: "assumptions",
      },
    ];
  }
  if (variant === "energy" || variant === "cost") {
    return [
      { key: "powerWatts", label: "Appliance / Load Power (W)", type: "number", defaultValue: 1500, min: 1, step: 50, unitLabel: "W", group: "dimensions" },
      { key: "hoursPerDay", label: "Hours Used per Day", type: "number", defaultValue: 6, min: 0.1, max: 24, step: 0.5, unitLabel: "hrs", group: "dimensions" },
      { key: "daysPerMonth", label: "Days per Billing Period", type: "number", defaultValue: 30, min: 1, max: 365, step: 1, unitLabel: "days", group: "dimensions" },
      { key: "costPerKwh", label: "Electricity Rate (per kWh)", type: "number", defaultValue: 0.15, min: 0, step: 0.01, group: "cost" },
    ];
  }
  if (variant === "cable-length") {
    return [
      { key: "runLength", label: "Horizontal Route Length", type: "length", defaultValue: 25, min: 1, step: 1, group: "dimensions" },
      { key: "verticalDropsCount", label: "Vertical Drops / Risers", type: "number", defaultValue: 4, min: 0, step: 1, group: "dimensions" },
      { key: "verticalDropHeightM", label: "Avg Drop Height (m)", type: "number", defaultValue: 2.5, min: 0, step: 0.1, unitLabel: "m", group: "dimensions" },
      { key: "slackPercent", label: "Service Loop / Slack (%)", type: "number", defaultValue: 10, min: 0, max: 40, step: 1, unitLabel: "%", group: "assumptions" },
    ];
  }
  if (variant === "lighting") {
    return [
      { key: "roomAreaSqm", label: "Room Area (m²)", type: "number", defaultValue: 25, min: 1, step: 1, unitLabel: "m²", group: "dimensions" },
      { key: "targetLux", label: "Target Illuminance (Lux)", type: "number", defaultValue: 300, min: 50, max: 1500, step: 50, unitLabel: "lux", group: "materials" },
      { key: "fixtureLumens", label: "Lumens per Fixture", type: "number", defaultValue: 900, min: 100, step: 50, unitLabel: "lm", group: "materials" },
      { key: "fixtureWatts", label: "Watts per Fixture", type: "number", defaultValue: 10, min: 1, step: 1, unitLabel: "W", group: "materials" },
    ];
  }
  if (variant === "unit-conversion") {
    return [
      { key: "powerWatts", label: "Input Power (Watts)", type: "number", defaultValue: 2200, min: 1, step: 50, unitLabel: "W", group: "dimensions" },
      { key: "voltage", label: "Reference Voltage (V)", type: "number", defaultValue: 230, min: 12, step: 1, unitLabel: "V", group: "assumptions" },
      { key: "powerFactor", label: "Power Factor", type: "number", defaultValue: 0.9, min: 0.1, max: 1, step: 0.05, group: "assumptions" },
    ];
  }
  return [
    { key: "voltage", label: "System Voltage (V)", type: "number", defaultValue: 120, min: 12, max: 1000, step: 1, unitLabel: "V", group: "dimensions" },
    { key: "currentAmps", label: "Load Current (Amps)", type: "number", defaultValue: 16, min: 0.5, max: 400, step: 0.5, unitLabel: "A", group: "dimensions" },
    { key: "runLength", label: "One-Way Cable Run", type: "length", defaultValue: 30, min: 1, step: 1, group: "dimensions" },
    {
      key: "wireSizeIndex",
      label: "Conductor Size",
      type: "select",
      defaultValue: "1",
      options: [
        { label: "14 AWG (2.08 mm²)", value: "0" },
        { label: "12 AWG (3.31 mm²)", value: "1" },
        { label: "10 AWG (5.26 mm²)", value: "2" },
        { label: "8 AWG (8.37 mm²)", value: "3" },
        { label: "6 AWG (13.3 mm²)", value: "4" },
        { label: "4 AWG (21.15 mm²)", value: "5" },
        { label: "2 AWG (33.62 mm²)", value: "6" },
        { label: "1/0 AWG (53.5 mm²)", value: "7" },
      ],
      group: "materials",
    },
    {
      key: "conductor",
      label: "Conductor Material",
      type: "select",
      defaultValue: "copper",
      options: [
        { label: "Copper", value: "copper" },
        { label: "Aluminum", value: "aluminum" },
      ],
      group: "materials",
    },
    {
      key: "phase",
      label: "Phase",
      type: "select",
      defaultValue: "single",
      options: [
        { label: "Single-Phase", value: "single" },
        { label: "Three-Phase", value: "three" },
      ],
      group: "assumptions",
    },
    { key: "maxDropPercent", label: "Max Target Drop (%)", type: "number", defaultValue: 3, min: 0.5, max: 10, step: 0.5, unitLabel: "%", group: "assumptions" },
  ];
}

export function plumbingFields(variant: string): CalculatorField[] {
  if (variant === "water-tank") {
    return [
      {
        key: "tankShape",
        label: "Tank Geometry",
        type: "select",
        defaultValue: "cylindrical-vertical",
        options: [
          { label: "Cylindrical (Vertical)", value: "cylindrical-vertical" },
          { label: "Rectangular / Cuboid", value: "rectangular" },
          { label: "Cylindrical (Horizontal)", value: "cylindrical-horizontal" },
        ],
        group: "dimensions",
      },
      { key: "tankLength", label: "Tank Length", type: "length", defaultValue: 2, min: 0.1, step: 0.1, group: "dimensions", showWhen: { key: "tankShape", value: ["rectangular", "cylindrical-horizontal"] } },
      { key: "tankWidth", label: "Diameter / Width", type: "length", defaultValue: 1.5, min: 0.1, step: 0.1, group: "dimensions" },
      { key: "tankHeight", label: "Tank Height", type: "length", defaultValue: 2.0, min: 0.1, step: 0.1, group: "dimensions", showWhen: { key: "tankShape", value: ["rectangular", "cylindrical-vertical"] } },
      { key: "tankFillPercent", label: "Usable Fill Level (%)", type: "number", defaultValue: 95, min: 10, max: 100, step: 5, unitLabel: "%", group: "assumptions" },
    ];
  }
  if (variant === "drainage-slope") {
    return [
      { key: "pipeLength", label: "Horizontal Pipe Run", type: "length", defaultValue: 15, min: 0.5, step: 0.5, group: "dimensions" },
      { key: "slopePercent", label: "Slope Grade (%)", type: "number", defaultValue: 2.0, min: 0.25, max: 15, step: 0.25, unitLabel: "%", group: "assumptions", helpText: "1/4 in per ft ≈ 2.08%; 1:50 = 2.0%" },
    ];
  }
  if (variant === "water-pressure") {
    return [{ key: "headHeight", label: "Vertical Water Elevation Head", type: "length", defaultValue: 10, min: 0.5, step: 0.5, group: "dimensions" }];
  }
  if (variant === "water-consumption") {
    return [
      { key: "occupants", label: "Number of Occupants", type: "number", defaultValue: 4, min: 1, step: 1, group: "dimensions" },
      { key: "litresPerPersonPerDay", label: "Litres / Person / Day", type: "number", defaultValue: 150, min: 20, step: 10, unitLabel: "L/p/d", group: "assumptions" },
    ];
  }
  if (variant === "flow-rate" || variant === "pipe-size") {
    return [
      { key: "flowRateLpm", label: "Design Flow Rate (L/min)", type: "number", defaultValue: 30, min: 1, step: 1, unitLabel: "L/min", group: "dimensions" },
      { key: "pipeInnerDiameterMm", label: "Check Pipe Inner Dia (mm)", type: "number", defaultValue: 25, min: 6, step: 1, unitLabel: "mm", group: "materials" },
      { key: "velocityMps", label: "Target Velocity (m/s)", type: "number", defaultValue: 1.5, min: 0.3, max: 4, step: 0.1, unitLabel: "m/s", group: "assumptions" },
    ];
  }
  return [
    { key: "pipeInnerDiameterMm", label: "Pipe Inner Diameter (mm)", type: "number", defaultValue: 25, min: 4, step: 1, unitLabel: "mm", group: "dimensions" },
    { key: "pipeLength", label: "Pipe Run Length", type: "length", defaultValue: 20, min: 0.5, step: 0.5, group: "dimensions" },
    { key: "costPerMeter", label: "Pipe Price / Meter (Optional)", type: "number", defaultValue: 0, min: 0, step: 0.5, group: "cost" },
  ];
}

export function generalFields(variant: string): CalculatorField[] {
  if (variant === "staircase") {
    return [
      { key: "totalRise", label: "Total Floor-to-Floor Rise", type: "length", defaultValue: 3.0, min: 0.3, step: 0.05, group: "dimensions" },
      { key: "targetRiserMm", label: "Target Riser Height (mm)", type: "number", defaultValue: 175, min: 120, max: 220, step: 5, unitLabel: "mm", group: "assumptions" },
      { key: "treadDepthMm", label: "Tread Depth / Going (mm)", type: "number", defaultValue: 270, min: 220, max: 350, step: 5, unitLabel: "mm", group: "assumptions" },
    ];
  }
  if (variant === "building-cost") {
    return [
      { key: "builtUpAreaSqm", label: "Built-up Area per Floor (m²)", type: "number", defaultValue: 120, min: 10, step: 5, unitLabel: "m²", group: "dimensions" },
      { key: "floors", label: "Number of Floors", type: "number", defaultValue: 1, min: 1, max: 20, step: 1, group: "dimensions" },
      { key: "costPerSqm", label: "Construction Rate (per m²)", type: "number", defaultValue: 1400, min: 100, step: 50, group: "cost", helpText: "Enter your local all-in rate per m²" },
      { key: "materialSharePct", label: "Material Share (%)", type: "number", defaultValue: 62, min: 20, max: 85, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "labourSharePct", label: "Labour Share (%)", type: "number", defaultValue: 38, min: 15, max: 80, step: 1, unitLabel: "%", group: "assumptions" },
      { key: "contingencyPct", label: "Contingency Reserve (%)", type: "number", defaultValue: 10, min: 0, max: 30, step: 1, unitLabel: "%", group: "assumptions" },
    ];
  }
  if (variant === "door-window") {
    return [
      { key: "length", label: "Wall Length", type: "length", defaultValue: 6, min: 0.5, step: 0.1, group: "dimensions" },
      { key: "height", label: "Wall Height", type: "length", defaultValue: 3, min: 0.5, step: 0.1, group: "dimensions" },
      { key: "doorsCount", label: "Number of Doors", type: "number", defaultValue: 1, min: 0, step: 1, group: "materials" },
      { key: "doorWidthM", label: "Door Width (m)", type: "number", defaultValue: 0.9, min: 0.3, step: 0.05, unitLabel: "m", group: "materials" },
      { key: "doorHeightM", label: "Door Height (m)", type: "number", defaultValue: 2.1, min: 0.5, step: 0.05, unitLabel: "m", group: "materials" },
      { key: "windowsCount", label: "Number of Windows", type: "number", defaultValue: 2, min: 0, step: 1, group: "materials" },
      { key: "windowWidthM", label: "Window Width (m)", type: "number", defaultValue: 1.2, min: 0.3, step: 0.05, unitLabel: "m", group: "materials" },
      { key: "windowHeightM", label: "Window Height (m)", type: "number", defaultValue: 1.2, min: 0.3, step: 0.05, unitLabel: "m", group: "materials" },
    ];
  }
  if (variant === "unit-conversion") {
    const unitOpts = [
      { label: "Feet (ft)", value: "ft" },
      { label: "Inches (in)", value: "in" },
      { label: "Meters (m)", value: "m" },
      { label: "Centimeters (cm)", value: "cm" },
      { label: "Millimeters (mm)", value: "mm" },
      { label: "Yards (yd)", value: "yd" },
    ];
    return [
      { key: "convertValue", label: "Value to Convert", type: "number", defaultValue: 10, min: 0, step: 0.1, group: "dimensions" },
      { key: "convertFromUnit", label: "From Unit", type: "select", defaultValue: "ft", options: unitOpts, group: "dimensions" },
      { key: "convertToUnit", label: "To Unit", type: "select", defaultValue: "m", options: unitOpts, group: "dimensions" },
    ];
  }
  return [
    { key: "length", label: "Length", type: "length", defaultValue: 6, min: 0.01, step: 0.1, group: "dimensions" },
    { key: "width", label: "Width", type: "length", defaultValue: 4, min: 0.01, step: 0.1, group: "dimensions" },
    { key: "height", label: "Depth / Height", type: "length", defaultValue: 0.15, min: 0.01, step: 0.05, group: "dimensions" },
    { key: "quantity", label: "Zones / Multiplier", type: "number", defaultValue: 1, min: 1, step: 1, group: "dimensions" },
    { key: "wastePercent", label: "Waste Allowance (%)", type: "number", defaultValue: variant === "waste" ? 10 : 0, min: 0, max: 50, step: 1, unitLabel: "%", group: "assumptions" },
  ];
}
