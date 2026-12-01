export type LengthUnit = "mm" | "cm" | "m" | "in" | "ft" | "yd";
export type AreaUnit = "sqm" | "sqft" | "sqyd" | "sqin" | "sqcm";
export type VolumeUnit = "cum" | "cuft" | "cuyd" | "L" | "gal_us" | "gal_uk";
export type MassUnit = "kg" | "lb" | "ton_metric" | "ton_us";
export type RegionCode = "US" | "UK" | "IN" | "CA" | "AU";

export type CategorySlug =
  | "concrete"
  | "masonry"
  | "materials"
  | "flooring"
  | "painting"
  | "roofing"
  | "steel"
  | "landscaping"
  | "electrical"
  | "plumbing"
  | "general-construction";

export interface RegionPreset {
  code: RegionCode;
  name: string;
  currencySymbol: string;
  currencyCode: string;
  lengthUnit: LengthUnit;
  smallLengthUnit: LengthUnit;
  areaUnit: AreaUnit;
  volumeUnit: VolumeUnit;
  massUnit: MassUnit;
  liquidUnit: "L" | "gal_us" | "gal_uk";
  cementBagWeightKg: number;
  concreteBagWeightKg: number;
  concreteBagYieldCum: number;
  standardBrickMm: { length: number; width: number; height: number };
  mortarJointMm: number;
  electricalVoltage: number;
  electricalFrequencyHz: number;
  electricalStandardNote: string;
}

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  iconName: string;
  accentColor: "blue" | "emerald" | "slate" | "amber";
}

export type DiagramType =
  | "slab"
  | "footing"
  | "column"
  | "beam"
  | "staircase"
  | "wall"
  | "mix"
  | "tile"
  | "room-paint"
  | "roof"
  | "steel-section"
  | "rebar-grid"
  | "landscape-bed"
  | "retaining-wall"
  | "fence"
  | "deck"
  | "circuit"
  | "pipe"
  | "tank"
  | "slope"
  | "area-shape"
  | "cost-breakdown";

export interface CalculatorFieldOption {
  label: string;
  value: string;
}

export interface CalculatorField {
  key: string;
  label: string;
  type: "number" | "select" | "length" | "small-length" | "area" | "volume" | "mass";
  defaultValue: number | string;
  min?: number;
  max?: number;
  step?: number;
  unitLabel?: string;
  helpText?: string;
  options?: CalculatorFieldOption[];
  group?: "dimensions" | "materials" | "assumptions" | "cost";
  /** Optional key condition: field is visible only when fields[key] === value */
  showWhen?: { key: string; value: string | string[] };
}

export interface MaterialBreakdownRow {
  item: string;
  quantity: string;
  unit: string;
  notes?: string;
  estimatedCost?: number;
}

export interface CalculationStep {
  label: string;
  formula: string;
  substituted: string;
  result: string;
}

export interface CalculatorMetric {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
  sublabel?: string;
}

export interface DiagramDimension {
  label: string;
  value: string;
}

export interface CalculationOutput {
  primaryMetrics: CalculatorMetric[];
  secondaryMetrics: CalculatorMetric[];
  materialTable: MaterialBreakdownRow[];
  formulaSteps: CalculationStep[];
  assumptions: string[];
  warnings?: string[];
  disclaimer?: string;
  diagramDimensions?: DiagramDimension[];
  totalEstimatedCost?: number;
  wasteImpact?: {
    baseQuantity: string;
    wasteQuantity: string;
    totalWithWaste: string;
    wastePercent: number;
  };
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface WorkedExample {
  title: string;
  scenario: string;
  inputsSummary: string[];
  steps: string[];
  resultSummary: string;
}

export interface CalculatorDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  category: CategorySlug;
  engineId: string;
  engineVariant?: string;
  popular?: boolean;
  recentlyAdded?: boolean;
  seoTitle: string;
  seoDescription: string;
  longTailKeyword: string;
  intro: string;
  howToUse: string[];
  formulaSummary: string;
  assumptionsNote: string;
  example: WorkedExample;
  faqs: FAQItem[];
  relatedSlugs: string[];
  relatedGuideSlug?: string;
  diagramType: DiagramType;
  fields: CalculatorField[];
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  formulaBox?: { title: string; formula: string; explanation: string };
}

export interface EducationalGuide {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  category: CategorySlug;
  readTimeMinutes: number;
  updatedDate: string;
  summary: string;
  sections: GuideSection[];
  relatedCalculatorSlugs: string[];
  faqs: FAQItem[];
}

export interface SavedCalculation {
  id: string;
  toolSlug: string;
  toolTitle: string;
  timestamp: string;
  region: RegionCode;
  inputs: Record<string, number | string>;
  units: Record<string, string>;
  summaryMetric: string;
}

export interface SavedProjectEstimate {
  id: string;
  name: string;
  buildingType: "residential" | "commercial" | "renovation" | "industrial" | "extension";
  region: RegionCode;
  createdAt: string;
  updatedAt: string;
  floors: number;
  builtUpAreaSqm: number;
  rooms: number;
  wallLengthM: number;
  wallHeightM: number;
  wallThicknessM: number;
  floorLengthM: number;
  floorWidthM: number;
  ceilingAreaSqm: number;
  foundationVolumeCum: number;
  roofAreaSqm: number;
  roofPitchDeg: number;
  concreteGrade: "M15" | "M20" | "M25";
  masonryType: "clay-brick" | "aac-block" | "concrete-block";
  flooringType: "ceramic-tile" | "porcelain-tile" | "hardwood" | "laminate";
  roofingType: "asphalt-shingle" | "metal-sheet" | "clay-tile";
  wastageConcretePct: number;
  wastageMasonryPct: number;
  wastageTilePct: number;
  wastagePaintPct: number;
  wastageSteelPct: number;
  wastageRoofPct: number;
  steelKgPerSqm: number;
  prices: {
    cementPerBag: number;
    sandPerCum: number;
    aggregatePerCum: number;
    brickPerUnit: number;
    steelPerKg: number;
    tilePerSqm: number;
    paintPerLitre: number;
    roofingPerSqm: number;
    labourPerSqm: number;
    concreteReadyMixPerCum: number;
  };
}
