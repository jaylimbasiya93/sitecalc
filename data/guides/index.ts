import type { EducationalGuide } from "@/types";
import { GUIDES_PART1 } from "@/data/guides/guides-part1";
import { GUIDES_PART2 } from "@/data/guides/guides-part2";

export const ALL_GUIDES: EducationalGuide[] = [...GUIDES_PART1, ...GUIDES_PART2];

export const GUIDE_MAP = new Map<string, EducationalGuide>(ALL_GUIDES.map((g) => [g.slug, g]));

export function getGuideBySlug(slug: string): EducationalGuide | undefined {
  return GUIDE_MAP.get(slug);
}
