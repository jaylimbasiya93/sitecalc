import type { CalculatorDefinition, CategorySlug } from "@/types";
import { PART1_CALCULATORS } from "@/data/calculators/part1-concrete-masonry";
import { PART2_CALCULATORS } from "@/data/calculators/part2-finishes-steel";
import { PART3_CALCULATORS } from "@/data/calculators/part3-outdoor-mep-general";

export const ALL_CALCULATORS: CalculatorDefinition[] = [
  ...PART1_CALCULATORS,
  ...PART2_CALCULATORS,
  ...PART3_CALCULATORS,
];

export const CALCULATOR_MAP = new Map<string, CalculatorDefinition>(
  ALL_CALCULATORS.map((calc) => [calc.slug, calc]),
);

export function getCalculatorBySlug(slug: string): CalculatorDefinition | undefined {
  return CALCULATOR_MAP.get(slug);
}

export function getCalculatorsByCategory(category: CategorySlug): CalculatorDefinition[] {
  return ALL_CALCULATORS.filter((c) => c.category === category);
}

export function getPopularCalculators(): CalculatorDefinition[] {
  const prioritySlugs = [
    "concrete-calculator",
    "brick-calculator",
    "cement-calculator",
    "steel-weight-calculator",
    "tile-calculator",
    "paint-calculator",
    "roofing-calculator",
    "construction-cost-calculator",
  ];
  return prioritySlugs
    .map((slug) => CALCULATOR_MAP.get(slug))
    .filter((c): c is CalculatorDefinition => Boolean(c));
}

export function getRecentlyAddedCalculators(): CalculatorDefinition[] {
  const recentSlugs = [
    "aac-block-calculator",
    "concrete-staircase-calculator",
    "rebar-calculator",
    "water-tank-calculator",
    "voltage-drop-calculator",
    "paver-calculator",
    "staircase-calculator",
    "house-construction-cost-calculator",
  ];
  return recentSlugs
    .map((slug) => CALCULATOR_MAP.get(slug))
    .filter((c): c is CalculatorDefinition => Boolean(c));
}

export function searchCalculators(query: string, limit = 12): CalculatorDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  return ALL_CALCULATORS.filter((c) => {
    const haystack = `${c.title} ${c.shortTitle} ${c.longTailKeyword} ${c.category} ${c.intro}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  }).slice(0, limit);
}
