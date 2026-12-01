"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { RegionCode } from "@/types";

interface ToolkitContextValue {
  region: RegionCode;
  setRegion: (r: RegionCode) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  recentSlugs: string[];
  recordRecentTool: (slug: string) => void;
  favoriteSlugs: string[];
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  customPrices: Record<string, number>;
  saveCustomPrice: (key: string, value: number) => void;
}

const ToolkitContext = createContext<ToolkitContextValue | null>(null);

const KEY_REGION = "buildcalc_region_v1";
const KEY_THEME = "buildcalc_theme_v1";
const KEY_RECENT = "buildcalc_recent_v1";
const KEY_FAV = "buildcalc_favorites_v1";
const KEY_PRICES = "buildcalc_custom_prices_v1";

export function ToolkitProvider({ children }: { children: React.ReactNode }) {
  const [region, setRegionState] = useState<RegionCode>("US");
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [customPrices, setCustomPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const savedRegion = localStorage.getItem(KEY_REGION) as RegionCode | null;
      if (savedRegion && ["US", "UK", "IN", "CA", "AU"].includes(savedRegion)) {
        setRegionState(savedRegion);
      }
      const savedTheme = localStorage.getItem(KEY_THEME);
      if (savedTheme === "dark") {
        setThemeState("dark");
        document.documentElement.classList.add("dark");
      }
      const savedRecent = localStorage.getItem(KEY_RECENT);
      if (savedRecent) {
        const parsed = JSON.parse(savedRecent);
        if (Array.isArray(parsed)) setRecentSlugs(parsed.slice(0, 8));
      }
      const savedFav = localStorage.getItem(KEY_FAV);
      if (savedFav) {
        const parsed = JSON.parse(savedFav);
        if (Array.isArray(parsed)) setFavoriteSlugs(parsed);
      }
      const savedPrices = localStorage.getItem(KEY_PRICES);
      if (savedPrices) {
        const parsed = JSON.parse(savedPrices);
        if (parsed && typeof parsed === "object") setCustomPrices(parsed);
      }
    } catch {
      // Ignore storage access failures in private browsing
    }
  }, []);

  const setRegion = useCallback((r: RegionCode) => {
    setRegionState(r);
    try {
      localStorage.setItem(KEY_REGION, r);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem(KEY_THEME, next);
      } catch {
        // ignore
      }
      if (next === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return next;
    });
  }, []);

  const recordRecentTool = useCallback((slug: string) => {
    setRecentSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 8);
      try {
        localStorage.setItem(KEY_RECENT, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavoriteSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem(KEY_FAV, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback((slug: string) => favoriteSlugs.includes(slug), [favoriteSlugs]);

  const saveCustomPrice = useCallback((key: string, value: number) => {
    setCustomPrices((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(KEY_PRICES, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <ToolkitContext.Provider
      value={{
        region,
        setRegion,
        theme,
        toggleTheme,
        recentSlugs,
        recordRecentTool,
        favoriteSlugs,
        toggleFavorite,
        isFavorite,
        customPrices,
        saveCustomPrice,
      }}
    >
      {children}
    </ToolkitContext.Provider>
  );
}

export function useToolkit() {
  const ctx = useContext(ToolkitContext);
  if (!ctx) {
    throw new Error("useToolkit must be used within ToolkitProvider");
  }
  return ctx;
}
