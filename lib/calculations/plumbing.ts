import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

export interface PlumbingInput {
  variant?: string;
  pipeInnerDiameterMm: number;
  pipeLength: number;
  pipeLengthUnit: LengthUnit;
  flowRateLpm: number; // litres per minute
  velocityMps: number; // m/s
  headHeight: number;
  headHeightUnit: LengthUnit;
  // Tank dimensions
  tankShape: "rectangular" | "cylindrical-vertical" | "cylindrical-horizontal";
  tankLength: number;
  tankLengthUnit: LengthUnit;
  tankWidth: number;
  tankWidthUnit: LengthUnit;
  tankHeight: number;
  tankHeightUnit: LengthUnit;
  tankFillPercent: number;
  // Drainage slope
  slopePercent: number;
  // Water consumption
  occupants: number;
  litresPerPersonPerDay: number;
  // Cost
  costPerMeter?: number;
  region: RegionCode;
}

export function calculatePlumbing(input: PlumbingInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const variant = input.variant ?? "pipe-volume";

  const disclaimer =
    "Fluid, pressure, and drainage estimates use standard ideal/simplified hydraulic equations for preliminary planning only. Potable water sizing, backflow, fire flow, and sanitary drainage slopes must be verified against local plumbing codes (e.g., IPC, UPC, BS EN 12056, AS/NZS 3500) by a licensed plumber or hydraulic engineer.";

  if (variant === "water-tank") {
    const lM = toMeters(sanitizePositive(input.tankLength, 2), input.tankLengthUnit);
    const wM = toMeters(sanitizePositive(input.tankWidth, 1.5), input.tankWidthUnit);
    const hM = toMeters(sanitizePositive(input.tankHeight, 1.5), input.tankHeightUnit);
    const fillPct = Math.min(100, Math.max(0, sanitizePositive(input.tankFillPercent, 100)));

    let fullVolCum = 0;
    let formulaExpr = "";
    let substituted = "";
    if (input.tankShape === "rectangular") {
      fullVolCum = lM * wM * hM;
      formulaExpr = "V = L × W × H";
      substituted = `${formatNum(lM, 2)} × ${formatNum(wM, 2)} × ${formatNum(hM, 2)}`;
    } else if (input.tankShape === "cylindrical-vertical") {
      const rM = wM / 2; // diameter entered in width field
      fullVolCum = Math.PI * rM * rM * hM;
      formulaExpr = "V = π × (D/2)² × H";
      substituted = `π × (${formatNum(rM, 2)})² × ${formatNum(hM, 2)}`;
    } else {
      // horizontal cylinder: diameter in width, length in length
      const rM = wM / 2;
      fullVolCum = Math.PI * rM * rM * lM;
      formulaExpr = "V = π × (D/2)² × L";
      substituted = `π × (${formatNum(rM, 2)})² × ${formatNum(lM, 2)}`;
    }

    const activeVolCum = fullVolCum * (fillPct / 100);
    const litres = activeVolCum * 1000;
    const usGal = litres / 3.785411784;
    const ukGal = litres / 4.54609;
    const waterWeightKg = litres; // ~1 kg/L

    return {
      primaryMetrics: [
        { label: `Tank Capacity (${fillPct}% fill)`, value: formatNum(litres, 0), unit: "L", highlight: true, sublabel: `${formatNum(usGal, 0)} US gal | ${formatNum(ukGal, 0)} UK gal` },
        { label: "Volume in Cubic Meters", value: formatNum(activeVolCum, 3), unit: "m³", sublabel: `${formatNum(activeVolCum / 0.0283168, 1)} cu ft` },
        { label: "Full Tank Capacity (100%)", value: formatNum(fullVolCum * 1000, 0), unit: "L", sublabel: `${formatNum((fullVolCum * 1000) / 3.78541, 0)} US gal` },
        { label: "Water Weight (Supporting Load)", value: formatNum(waterWeightKg / 1000, 2), unit: "metric tons", sublabel: `${formatNum(waterWeightKg * 2.20462, 0)} lb (structural load check)` },
      ],
      secondaryMetrics: [
        { label: "Days Supply (4-Person @ 150 L/p/d)", value: formatNum(litres / 600, 1), unit: "days" },
      ],
      materialTable: [
        { item: `Water Storage Tank (${input.tankShape})`, quantity: `${formatNum(litres, 0)} L`, unit: `${formatNum(activeVolCum, 2)} m³`, notes: `Water mass ~${formatNum(waterWeightKg, 0)} kg` },
      ],
      formulaSteps: [
        { label: "Tank Volume", formula: formulaExpr, substituted, result: `${formatNum(fullVolCum, 3)} m³ (${formatNum(fullVolCum * 1000, 0)} L)` },
      ],
      assumptions: ["Water density taken as 1,000 kg/m³ (1 kg/L). Ensure tank slab/platform is structurally designed for full water mass."],
      disclaimer,
      diagramDimensions: [{ label: "Capacity", value: `${formatNum(litres, 0)} L` }, { label: "Height/Dia", value: `${formatNum(hM, 2)} m` }],
    };
  }

  if (variant === "drainage-slope") {
    const runM = toMeters(sanitizePositive(input.pipeLength, 15), input.pipeLengthUnit);
    const slopePct = Math.min(25, Math.max(0.1, sanitizePositive(input.slopePercent, 2.0)));
    const dropM = runM * (slopePct / 100);
    const dropMm = dropM * 1000;
    const dropIn = dropM / 0.0254;
    const ratioDenom = 100 / slopePct;
    const inPerFt = (slopePct / 100) * 12;

    return {
      primaryMetrics: [
        { label: "Total Elevation Drop", value: formatNum(dropMm, 1), unit: "mm", highlight: true, sublabel: `${formatNum(dropIn, 2)} in (${formatNum(dropM, 3)} m)` },
        { label: "Slope Ratio", value: `1 : ${formatNum(ratioDenom, 0)}`, unit: "", sublabel: `${formatNum(slopePct, 2)}% grade` },
        { label: "Imperial Slope Equivalent", value: `${formatNum(inPerFt, 2)}`, unit: "in / ft", sublabel: "Standard 1/4 in/ft ≈ 2.08%" },
      ],
      secondaryMetrics: [{ label: "Horizontal Pipe Run", value: formatNum(runM, 2), unit: "m" }],
      materialTable: [
        { item: "Gravity Drain Line Fall", quantity: `${formatNum(dropMm, 1)} mm total drop`, unit: `over ${formatNum(runM, 2)} m`, notes: `Grade ${slopePct}% (1:${formatNum(ratioDenom, 0)})` },
      ],
      formulaSteps: [
        { label: "Total Fall", formula: "Drop = Run_Length × (Slope% / 100)", substituted: `${formatNum(runM, 2)} m × (${slopePct} / 100)`, result: `${formatNum(dropM, 3)} m (${formatNum(dropMm, 1)} mm)` },
      ],
      assumptions: ["Typical sanitary drain slopes range from 1% to 2% (1/8\" to 1/4\" per ft) depending on pipe diameter and local code to maintain self-cleansing velocity."],
      disclaimer,
      diagramDimensions: [{ label: "Run", value: `${formatNum(runM, 1)} m` }, { label: "Drop", value: `${formatNum(dropMm, 0)} mm` }],
    };
  }

  if (variant === "water-pressure") {
    const headM = toMeters(sanitizePositive(input.headHeight, 10), input.headHeightUnit);
    // Hydrostatic pressure P = rho * g * h (Pa)
    const kPa = 9.80665 * headM;
    const bar = kPa / 100;
    const psi = kPa * 0.1450377;

    return {
      primaryMetrics: [
        { label: "Static Hydrostatic Pressure", value: formatNum(psi, 2), unit: "PSI", highlight: true, sublabel: `${formatNum(kPa, 1)} kPa | ${formatNum(bar, 2)} bar` },
        { label: "Vertical Water Head", value: formatNum(headM, 2), unit: "m", sublabel: `${formatNum(headM / 0.3048, 1)} ft of head` },
      ],
      secondaryMetrics: [
        { label: "Pressure in Bar", value: formatNum(bar, 3), unit: "bar" },
        { label: "Pressure in kPa", value: formatNum(kPa, 1), unit: "kPa" },
      ],
      materialTable: [
        { item: "Static Pressure (Zero Flow)", quantity: `${formatNum(psi, 2)} PSI`, unit: `${formatNum(bar, 2)} bar`, notes: "Dynamic pressure during flow will be lower due to friction losses" },
      ],
      formulaSteps: [
        { label: "Hydrostatic Head Formula", formula: "P = ρ × g × h", substituted: `1000 × 9.80665 × ${formatNum(headM, 2)} m`, result: `${formatNum(kPa, 1)} kPa (${formatNum(psi, 2)} PSI)` },
      ],
      assumptions: ["Represents static (zero-flow) pressure at 1,000 kg/m³ water density; subtract pipe and fitting friction losses for working pressure."],
      disclaimer,
      diagramDimensions: [{ label: "Head", value: `${formatNum(headM, 2)} m` }, { label: "Pressure", value: `${formatNum(psi, 1)} PSI` }],
    };
  }

  if (variant === "water-consumption") {
    const people = Math.max(1, Math.round(sanitizePositive(input.occupants, 4)));
    const lpd = sanitizePositive(input.litresPerPersonPerDay, 150);
    const dailyL = people * lpd;
    const monthlyL = dailyL * 30;
    const annualCum = (dailyL * 365) / 1000;
    return {
      primaryMetrics: [
        { label: "Daily Water Demand", value: formatNum(dailyL, 0), unit: "L/day", highlight: true, sublabel: `${formatNum(dailyL / 3.78541, 0)} US gal/day` },
        { label: "Monthly Demand (30 days)", value: formatNum(monthlyL / 1000, 1), unit: "m³/mo", sublabel: `${formatNum(monthlyL, 0)} L` },
        { label: "Annual Demand", value: formatNum(annualCum, 1), unit: "m³/yr", sublabel: `${formatNum((annualCum * 1000) / 3.78541, 0)} US gal/yr` },
      ],
      secondaryMetrics: [{ label: "Per-Capita Allowance", value: `${lpd}`, unit: "L/person/day" }],
      materialTable: [
        { item: "Household / Building Demand", quantity: `${formatNum(dailyL, 0)} L/day`, unit: `${people} occupants`, notes: "Excludes irrigation or process water unless added to per-capita rate" },
      ],
      formulaSteps: [{ label: "Daily Demand", formula: "Q_day = Occupants × L_per_person_day", substituted: `${people} × ${lpd}`, result: `${formatNum(dailyL, 0)} L/day` }],
      assumptions: ["Standard domestic residential consumption typically ranges from 120–250 L/person/day depending on fixtures and climate."],
      disclaimer,
      diagramDimensions: [{ label: "Occupants", value: `${people}` }, { label: "Daily", value: `${dailyL} L` }],
    };
  }

  if (variant === "flow-rate" || variant === "pipe-size") {
    const idMm = Math.max(4, sanitizePositive(input.pipeInnerDiameterMm, 25));
    const flowLpm = Math.max(0.1, sanitizePositive(input.flowRateLpm, 30));
    const targetV = Math.max(0.2, sanitizePositive(input.velocityMps, 1.5));

    // From flow rate & target velocity -> recommended ID: Q = A * v => D = sqrt(4*Q / (pi*v))
    const qCumPerSec = flowLpm / 60000;
    const recIdM = Math.sqrt((4 * qCumPerSec) / (Math.PI * targetV));
    const recIdMm = recIdM * 1000;

    // From entered pipe ID & flow rate -> actual velocity
    const actualAreaSqm = Math.PI * Math.pow(idMm / 2000, 2);
    const actualV = actualAreaSqm > 0 ? qCumPerSec / actualAreaSqm : 0;
    const actualFlowAtTargetV_Lpm = actualAreaSqm * targetV * 60000;

    return {
      primaryMetrics: [
        { label: "Recommended Minimum Pipe ID", value: formatNum(recIdMm, 1), unit: "mm", highlight: true, sublabel: `${formatNum(recIdMm / 25.4, 2)} in (at ${targetV} m/s target velocity)` },
        { label: `Actual Velocity (in Ø${idMm} mm)`, value: formatNum(actualV, 2), unit: "m/s", sublabel: actualV > 2.4 ? "High velocity (>2.4 m/s noise/erosion risk)" : "Within typical 0.6–2.4 m/s range" },
        { label: `Flow Capacity @ ${targetV} m/s`, value: formatNum(actualFlowAtTargetV_Lpm, 1), unit: "L/min", sublabel: `${formatNum(actualFlowAtTargetV_Lpm / 3.78541, 1)} US GPM` },
      ],
      secondaryMetrics: [
        { label: "Flow Rate", value: formatNum(flowLpm, 1), unit: "L/min" },
        { label: "Flow Rate (GPM)", value: formatNum(flowLpm / 3.78541, 2), unit: "US GPM" },
      ],
      materialTable: [
        { item: `Pipe Continuity Check (ID ${idMm} mm)`, quantity: `${formatNum(actualV, 2)} m/s`, unit: `${formatNum(flowLpm, 1)} L/min`, notes: `Recommended min ID for ${targetV} m/s: ${formatNum(recIdMm, 1)} mm` },
      ],
      formulaSteps: [
        { label: "Continuity Equation", formula: "D_min = √(4 × Q / (π × v))", substituted: `√(4 × ${formatNum(qCumPerSec, 6)} / (π × ${targetV}))`, result: `${formatNum(recIdMm, 1)} mm` },
      ],
      assumptions: ["Uses incompressible continuity equation Q = A × v. Typical potable water design velocities are kept below 1.5–2.4 m/s (5–8 ft/s) to limit water hammer and pipe noise."],
      disclaimer,
      diagramDimensions: [{ label: "Pipe ID", value: `${idMm} mm` }, { label: "Flow", value: `${flowLpm} L/m` }],
    };
  }

  // Pipe Volume, Pipe Length, Plumbing Material, Pipe Cost
  const idM = Math.max(0.002, sanitizePositive(input.pipeInnerDiameterMm, 25) / 1000);
  const lenM = toMeters(sanitizePositive(input.pipeLength, 20), input.pipeLengthUnit);
  const volCum = Math.PI * Math.pow(idM / 2, 2) * lenM;
  const volLitres = volCum * 1000;
  const volUsGal = volLitres / 3.785411784;
  const costPerM = sanitizePositive(input.costPerMeter, 0);
  const totalCost = lenM * costPerM;

  return {
    primaryMetrics: [
      { label: "Internal Pipe Volume", value: formatNum(volLitres, 2), unit: "L", highlight: true, sublabel: `${formatNum(volUsGal, 2)} US gal | ${formatNum(volCum, 4)} m³` },
      { label: "Pipe Length", value: formatNum(lenM, 2), unit: "m", sublabel: `${formatNum(lenM / 0.3048, 1)} ft` },
      { label: "Standard 6m (20ft) Pipe Lengths", value: `${Math.ceil(lenM / 6)}`, unit: "sticks", sublabel: "Rounded up for 6 m stock lengths" },
      ...(totalCost > 0 ? [{ label: "Estimated Pipe Cost", value: formatCurrency(totalCost, preset.currencySymbol), unit: preset.currencyCode }] : []),
    ],
    secondaryMetrics: [
      { label: "Pipe Inner Diameter", value: `${(idM * 1000).toFixed(1)}`, unit: "mm" },
      { label: "Volume per Meter", value: formatNum(volLitres / Math.max(0.001, lenM), 3), unit: "L/m" },
    ],
    materialTable: [
      { item: `Pipe (ID ${(idM * 1000).toFixed(1)} mm)`, quantity: `${formatNum(lenM, 2)} m`, unit: `${formatNum(volLitres, 2)} L internal vol`, notes: `${Math.ceil(lenM / 6)} × 6 m lengths`, estimatedCost: totalCost > 0 ? totalCost : undefined },
    ],
    formulaSteps: [
      { label: "Cylindrical Pipe Volume", formula: "V = π × (ID / 2)² × L", substituted: `π × (${formatNum(idM / 2, 4)} m)² × ${formatNum(lenM, 2)} m`, result: `${formatNum(volCum, 4)} m³ (${formatNum(volLitres, 2)} L)` },
    ],
    assumptions: ["Uses pipe actual inner diameter (ID), not nominal pipe size (NPS), which differs by schedule/wall thickness."],
    disclaimer,
    diagramDimensions: [{ label: "ID", value: `${(idM * 1000).toFixed(0)} mm` }, { label: "Length", value: `${formatNum(lenM, 1)} m` }],
    totalEstimatedCost: totalCost > 0 ? totalCost : undefined,
  };
}
