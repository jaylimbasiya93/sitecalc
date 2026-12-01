import { describe, expect, it } from "vitest";
import { ALL_CALCULATORS, CALCULATOR_MAP } from "@/data/calculators";
import { CATEGORIES } from "@/data/calculators/categories";
import { ALL_GUIDES, GUIDE_MAP } from "@/data/guides";
import { runCalculatorEngine } from "@/lib/calculations/dispatcher";
import { SITE_URL } from "@/lib/seo";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

describe("Catalog & Link Integrity", () => {
  it("contains 150+ unique calculators across all 11 categories", () => {
    expect(ALL_CALCULATORS.length).toBeGreaterThanOrEqual(150);
    const slugSet = new Set(ALL_CALCULATORS.map((c) => c.slug));
    expect(slugSet.size).toBe(ALL_CALCULATORS.length);

    for (const cat of CATEGORIES) {
      const catTools = ALL_CALCULATORS.filter((c) => c.category === cat.slug);
      expect(catTools.length).toBeGreaterThan(0);
    }
  });

  it("has valid relatedSlugs, relatedGuideSlug, and unique SEO titles", () => {
    const seoTitles = new Set<string>();
    for (const tool of ALL_CALCULATORS) {
      expect(seoTitles.has(tool.seoTitle)).toBe(false);
      seoTitles.add(tool.seoTitle);

      for (const rel of tool.relatedSlugs) {
        expect(CALCULATOR_MAP.has(rel)).toBe(true);
      }
      if (tool.relatedGuideSlug) {
        expect(GUIDE_MAP.has(tool.relatedGuideSlug)).toBe(true);
      }
    }
  });

  it("executes every calculator engine cleanly with default field values", () => {
    for (const tool of ALL_CALCULATORS) {
      const values: Record<string, number | string> = {};
      const units: Record<string, string> = {};
      for (const f of tool.fields) {
        values[f.key] = f.defaultValue;
        if (f.type === "length") units[f.key] = "m";
        if (f.type === "small-length") units[f.key] = "mm";
        if (f.type === "volume") units[f.key] = "cum";
      }
      const res = runCalculatorEngine(tool, values, units, "US");
      expect(res.primaryMetrics.length).toBeGreaterThan(0);
      for (const m of res.primaryMetrics) {
        expect(m.value).not.toContain("NaN");
        expect(m.value).not.toContain("Infinity");
      }
    }
  });

  it("contains 20 educational guides with valid calculator links", () => {
    expect(ALL_GUIDES.length).toBe(20);
    for (const guide of ALL_GUIDES) {
      expect(guide.relatedCalculatorSlugs.length).toBeGreaterThan(0);
      for (const slug of guide.relatedCalculatorSlugs) {
        expect(CALCULATOR_MAP.has(slug)).toBe(true);
      }
    }
  });

  it("uses https://sitecalc.site in sitemap, robots, and SEO config", () => {
    expect(SITE_URL).toBe("https://sitecalc.site");
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(180);
    expect(entries.every((e) => e.url.startsWith("https://sitecalc.site/"))).toBe(true);
    const robotsCfg = robots();
    expect(robotsCfg.sitemap).toBe("https://sitecalc.site/sitemap.xml");
    expect(robotsCfg.host).toBe("https://sitecalc.site");
  });
});
