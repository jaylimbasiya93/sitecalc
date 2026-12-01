import type { AreaUnit, LengthUnit, MassUnit, VolumeUnit } from "@/types";

/** Conversion factors TO base SI units (meters, sq meters, cubic meters, kg) */
export const LENGTH_TO_METERS: Record<LengthUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
};

export const AREA_TO_SQM: Record<AreaUnit, number> = {
  sqcm: 0.0001,
  sqm: 1,
  sqin: 0.00064516,
  sqft: 0.09290304,
  sqyd: 0.83612736,
};

export const VOLUME_TO_CUM: Record<VolumeUnit, number> = {
  cum: 1,
  cuft: 0.028316846592,
  cuyd: 0.764554857984,
  L: 0.001,
  gal_us: 0.003785411784,
  gal_uk: 0.00454609,
};

export const MASS_TO_KG: Record<MassUnit, number> = {
  kg: 1,
  lb: 0.45359237,
  ton_metric: 1000,
  ton_us: 907.18474,
};

export const LENGTH_UNIT_LABELS: Record<LengthUnit, string> = {
  mm: "mm",
  cm: "cm",
  m: "m",
  in: "in",
  ft: "ft",
  yd: "yd",
};

export const AREA_UNIT_LABELS: Record<AreaUnit, string> = {
  sqcm: "cm²",
  sqm: "m²",
  sqin: "in²",
  sqft: "sq ft",
  sqyd: "sq yd",
};

export const VOLUME_UNIT_LABELS: Record<VolumeUnit, string> = {
  cum: "m³",
  cuft: "cu ft",
  cuyd: "cu yd",
  L: "L",
  gal_us: "US gal",
  gal_uk: "UK gal",
};

export const MASS_UNIT_LABELS: Record<MassUnit, string> = {
  kg: "kg",
  lb: "lb",
  ton_metric: "metric ton",
  ton_us: "US short ton",
};

export function toMeters(value: number, unit: LengthUnit): number {
  if (!Number.isFinite(value)) return 0;
  return value * LENGTH_TO_METERS[unit];
}

export function fromMeters(meters: number, unit: LengthUnit): number {
  if (!Number.isFinite(meters)) return 0;
  return meters / LENGTH_TO_METERS[unit];
}

export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  if (from === to) return value;
  return fromMeters(toMeters(value, from), to);
}

export function toSqMeters(value: number, unit: AreaUnit): number {
  if (!Number.isFinite(value)) return 0;
  return value * AREA_TO_SQM[unit];
}

export function fromSqMeters(sqm: number, unit: AreaUnit): number {
  if (!Number.isFinite(sqm)) return 0;
  return sqm / AREA_TO_SQM[unit];
}

export function convertArea(value: number, from: AreaUnit, to: AreaUnit): number {
  if (from === to) return value;
  return fromSqMeters(toSqMeters(value, from), to);
}

export function toCuMeters(value: number, unit: VolumeUnit): number {
  if (!Number.isFinite(value)) return 0;
  return value * VOLUME_TO_CUM[unit];
}

export function fromCuMeters(cum: number, unit: VolumeUnit): number {
  if (!Number.isFinite(cum)) return 0;
  return cum / VOLUME_TO_CUM[unit];
}

export function convertVolume(value: number, from: VolumeUnit, to: VolumeUnit): number {
  if (from === to) return value;
  return fromCuMeters(toCuMeters(value, from), to);
}

export function toKg(value: number, unit: MassUnit): number {
  if (!Number.isFinite(value)) return 0;
  return value * MASS_TO_KG[unit];
}

export function fromKg(kg: number, unit: MassUnit): number {
  if (!Number.isFinite(kg)) return 0;
  return kg / MASS_TO_KG[unit];
}

export function convertMass(value: number, from: MassUnit, to: MassUnit): number {
  if (from === to) return value;
  return fromKg(toKg(value, from), to);
}

export function formatNum(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "0";
  const rounded = Number(value.toFixed(decimals));
  return rounded.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrency(value: number, symbol = "$"): string {
  if (!Number.isFinite(value)) return `${symbol}0.00`;
  return `${symbol}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function sanitizePositive(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
