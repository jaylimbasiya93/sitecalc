import type { CalculationOutput, LengthUnit, RegionCode } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { formatCurrency, formatNum, sanitizePositive, toMeters } from "@/lib/units";

// Standard copper & aluminum DC/60Hz resistance (ohms per km at ~75°C operating temp)
const CONDUCTOR_GAUGES = [
  { awg: "14 AWG", mm2: 2.08, cuOhmKm: 10.1, alOhmKm: 16.6, cuAmp: 15 },
  { awg: "12 AWG", mm2: 3.31, cuOhmKm: 6.34, alOhmKm: 10.4, cuAmp: 20 },
  { awg: "10 AWG", mm2: 5.26, cuOhmKm: 3.98, alOhmKm: 6.54, alAmp: 25, cuAmp: 30 },
  { awg: "8 AWG", mm2: 8.37, cuOhmKm: 2.51, alOhmKm: 4.12, cuAmp: 50 },
  { awg: "6 AWG", mm2: 13.3, cuOhmKm: 1.58, alOhmKm: 2.59, cuAmp: 65 },
  { awg: "4 AWG", mm2: 21.15, cuOhmKm: 0.992, alOhmKm: 1.63, cuAmp: 85 },
  { awg: "2 AWG", mm2: 33.62, cuOhmKm: 0.624, alOhmKm: 1.03, cuAmp: 115 },
  { awg: "1/0 AWG", mm2: 53.49, cuOhmKm: 0.392, alOhmKm: 0.644, cuAmp: 150 },
  { awg: "2/0 AWG", mm2: 67.43, cuOhmKm: 0.311, alOhmKm: 0.511, cuAmp: 175 },
  { awg: "4/0 AWG", mm2: 107.2, cuOhmKm: 0.196, alOhmKm: 0.322, cuAmp: 230 },
];

export interface ElectricalInput {
  variant?: string;
  voltage: number;
  currentAmps: number;
  powerWatts: number;
  resistanceOhms: number;
  powerFactor: number;
  phase: "single" | "three";
  conductor: "copper" | "aluminum";
  wireSizeIndex: number; // index into CONDUCTOR_GAUGES
  runLength: number;
  runLengthUnit: LengthUnit;
  maxDropPercent: number;
  hoursPerDay: number;
  daysPerMonth: number;
  costPerKwh?: number;
  // Cable length / lighting
  verticalDropsCount: number;
  verticalDropHeightM: number;
  slackPercent: number;
  roomAreaSqm: number;
  targetLux: number;
  fixtureLumens: number;
  fixtureWatts: number;
  region: RegionCode;
}

export function calculateElectrical(input: ElectricalInput): CalculationOutput {
  const preset = REGION_PRESETS[input.region];
  const variant = input.variant ?? "voltage-drop";
  const V = Math.max(1, sanitizePositive(input.voltage, preset.electricalVoltage));
  const I = sanitizePositive(input.currentAmps, 15);
  const PF = Math.min(1, Math.max(0.1, sanitizePositive(input.powerFactor, 0.95)));
  const lenM = toMeters(sanitizePositive(input.runLength, 30), input.runLengthUnit);

  const disclaimer =
    "Electrical calculations use simplified steady-state resistive estimates for preliminary planning only. Final conductor sizing, ampacity derating, fault protection, and installation must comply with local electrical codes (e.g., NEC, BS 7671, CEC, AS/NZS 3000, IS) and be verified by a licensed electrician or electrical engineer.";

  if (variant === "ohms-law" || variant === "power") {
    const R = Math.max(0.01, sanitizePositive(input.resistanceOhms, 8));
    const phaseMult = input.phase === "three" ? Math.sqrt(3) : 1;
    const apparentVA = phaseMult * V * I;
    const realWatts = apparentVA * PF;
    const ohmWatts = I * I * R;
    const derivedVoltsFromIR = I * R;

    return {
      primaryMetrics: [
        { label: "AC Real Power (P)", value: formatNum(realWatts, 1), unit: "W", highlight: true, sublabel: `${formatNum(realWatts / 1000, 3)} kW` },
        { label: "Apparent Power (S)", value: formatNum(apparentVA, 1), unit: "VA", sublabel: `${formatNum(apparentVA / 1000, 3)} kVA (PF = ${PF})` },
        { label: "Ohm's Law Voltage (V = I × R)", value: formatNum(derivedVoltsFromIR, 2), unit: "V", sublabel: `From ${I} A × ${R} Ω` },
        { label: "DC/Resistive Power (I²R)", value: formatNum(ohmWatts, 1), unit: "W", sublabel: "Purely resistive load" },
      ],
      secondaryMetrics: [
        { label: "Supply Voltage", value: `${V}`, unit: "V" },
        { label: "Load Current", value: `${I}`, unit: "A" },
        { label: "Phase System", value: input.phase === "three" ? "3-Phase" : "Single-Phase", unit: "" },
      ],
      materialTable: [
        { item: "Real Power (P)", quantity: `${formatNum(realWatts, 2)} W`, unit: `${formatNum(realWatts / 1000, 3)} kW`, notes: `P = ${input.phase === "three" ? "√3 × " : ""}V × I × PF` },
        { item: "Apparent Power (S)", quantity: `${formatNum(apparentVA, 2)} VA`, unit: `${formatNum(apparentVA / 1000, 3)} kVA`, notes: "Used for transformer/breaker sizing" },
      ],
      formulaSteps: [
        { label: "AC Power Formula", formula: input.phase === "three" ? "P = √3 × V × I × PF" : "P = V × I × PF", substituted: `${input.phase === "three" ? "1.732 × " : ""}${V} × ${I} × ${PF}`, result: `${formatNum(realWatts, 2)} W` },
        { label: "Ohm's Law", formula: "V_R = I × R; P_R = I² × R", substituted: `${I} × ${R}`, result: `${formatNum(derivedVoltsFromIR, 2)} V, ${formatNum(ohmWatts, 1)} W` },
      ],
      assumptions: [preset.electricalStandardNote, "Power factor defaults to 0.95 for mixed loads (1.0 for pure resistive heaters/incandescent lamps)."],
      disclaimer,
      diagramDimensions: [{ label: "Voltage", value: `${V} V` }, { label: "Current", value: `${I} A` }],
    };
  }

  if (variant === "energy" || variant === "cost") {
    const watts = sanitizePositive(input.powerWatts, 1500);
    const hrs = Math.min(24, sanitizePositive(input.hoursPerDay, 8));
    const days = Math.max(1, sanitizePositive(input.daysPerMonth, 30));
    const rate = sanitizePositive(input.costPerKwh, 0.15);
    const dailyKwh = (watts * hrs) / 1000;
    const monthlyKwh = dailyKwh * days;
    const annualKwh = dailyKwh * 365;
    const monthlyCost = monthlyKwh * rate;
    const annualCost = annualKwh * rate;

    return {
      primaryMetrics: [
        { label: "Monthly Energy Consumption", value: formatNum(monthlyKwh, 1), unit: "kWh", highlight: true, sublabel: `${formatNum(dailyKwh, 2)} kWh/day` },
        { label: "Estimated Monthly Cost", value: formatCurrency(monthlyCost, preset.currencySymbol), unit: preset.currencyCode, sublabel: `At ${formatCurrency(rate, preset.currencySymbol)}/kWh` },
        { label: "Annual Energy Consumption", value: formatNum(annualKwh, 0), unit: "kWh/yr", sublabel: `Est. ${formatCurrency(annualCost, preset.currencySymbol)}/year` },
        { label: "Load Current (@ Supply V)", value: formatNum(watts / (V * PF), 2), unit: "A", sublabel: `At ${V} V, PF ${PF}` },
      ],
      secondaryMetrics: [
        { label: "Connected Load", value: formatNum(watts, 0), unit: "W" },
        { label: "Operating Hours/Day", value: formatNum(hrs, 1), unit: "hrs" },
      ],
      materialTable: [
        { item: "Daily Usage", quantity: `${formatNum(dailyKwh, 2)} kWh`, unit: "per day", estimatedCost: dailyKwh * rate },
        { item: `Period Usage (${days} days)`, quantity: `${formatNum(monthlyKwh, 1)} kWh`, unit: `${days} days`, estimatedCost: monthlyCost },
        { item: "Annualized Usage (365 days)", quantity: `${formatNum(annualKwh, 0)} kWh`, unit: "per year", estimatedCost: annualCost },
      ],
      formulaSteps: [
        { label: "Energy (kWh)", formula: "kWh = (Watts × Hours × Days) / 1000", substituted: `(${watts} × ${hrs} × ${days}) / 1000`, result: `${formatNum(monthlyKwh, 2)} kWh` },
      ],
      assumptions: ["Assumes constant power draw during active operating hours; excludes tiered utility tariffs or demand charges."],
      disclaimer,
      diagramDimensions: [{ label: "Load", value: `${watts} W` }, { label: "Usage", value: `${hrs} h/d` }],
      totalEstimatedCost: monthlyCost,
    };
  }

  if (variant === "cable-length") {
    const drops = sanitizePositive(input.verticalDropsCount, 4);
    const dropH = sanitizePositive(input.verticalDropHeightM, 2.5);
    const slackPct = Math.min(40, sanitizePositive(input.slackPercent, 10));
    const baseLenM = lenM + drops * dropH;
    const totalLenM = baseLenM * (1 + slackPct / 100);
    return {
      primaryMetrics: [
        { label: `Total Cable Length (${slackPct}% slack)`, value: formatNum(totalLenM, 1), unit: "m", highlight: true, sublabel: `${formatNum(totalLenM / 0.3048, 1)} ft` },
        { label: "Horizontal Run", value: formatNum(lenM, 1), unit: "m", sublabel: `${formatNum(lenM / 0.3048, 1)} ft` },
        { label: "Vertical Drops Total", value: formatNum(drops * dropH, 1), unit: "m", sublabel: `${drops} drops × ${dropH} m` },
      ],
      secondaryMetrics: [{ label: "Service Loop / Slack Allowance", value: formatNum(totalLenM - baseLenM, 1), unit: "m" }],
      materialTable: [{ item: "Electrical Cable", quantity: `${formatNum(totalLenM, 1)} m`, unit: `${formatNum(totalLenM / 0.3048, 0)} ft`, notes: `Includes ${slackPct}% termination & routing slack` }],
      formulaSteps: [{ label: "Cable Length", formula: "L_total = (L_run + N_drops × H_drop) × (1 + Slack%)", substituted: `(${formatNum(lenM, 1)} + ${drops}×${dropH}) × ${formatNum(1 + slackPct / 100, 2)}`, result: `${formatNum(totalLenM, 1)} m` }],
      assumptions: ["Add extra allowance for panelboard tails (typically 0.5–1.0 m per termination) and routing around structural obstacles."],
      disclaimer,
      diagramDimensions: [{ label: "Run", value: `${formatNum(lenM, 1)} m` }, { label: "Drops", value: `${drops}` }],
      wasteImpact: { baseQuantity: `${formatNum(baseLenM, 1)} m`, wasteQuantity: `${formatNum(totalLenM - baseLenM, 1)} m`, totalWithWaste: `${formatNum(totalLenM, 1)} m`, wastePercent: slackPct },
    };
  }

  if (variant === "lighting") {
    const areaSqm = Math.max(1, sanitizePositive(input.roomAreaSqm, 25));
    const targetLux = Math.max(50, sanitizePositive(input.targetLux, 300));
    const lumensPerFix = Math.max(100, sanitizePositive(input.fixtureLumens, 800));
    const wattsPerFix = Math.max(1, sanitizePositive(input.fixtureWatts, 10));
    // Lumen method with typical utilization & maintenance factor (~0.70 combined)
    const effectiveFactor = 0.7;
    const totalLumensNeeded = (areaSqm * targetLux) / effectiveFactor;
    const fixturesNeeded = Math.ceil(totalLumensNeeded / lumensPerFix);
    const totalWatts = fixturesNeeded * wattsPerFix;
    const lpdWattsPerSqm = totalWatts / areaSqm;

    return {
      primaryMetrics: [
        { label: "Recommended LED Fixtures", value: `${fixturesNeeded}`, unit: "fixtures", highlight: true, sublabel: `${lumensPerFix} lm / ${wattsPerFix} W each` },
        { label: "Total Lighting Load", value: `${totalWatts}`, unit: "W", sublabel: `${formatNum(lpdWattsPerSqm, 2)} W/m² (${formatNum(totalWatts / V, 2)} A @ ${V}V)` },
        { label: "Required Raw Lumens", value: formatNum(totalLumensNeeded, 0), unit: "lm", sublabel: `For ${targetLux} lux (0.70 UF×MF)` },
      ],
      secondaryMetrics: [
        { label: "Room Area", value: formatNum(areaSqm, 1), unit: "m²" },
        { label: "Target Illuminance", value: `${targetLux}`, unit: "lux" },
      ],
      materialTable: [
        { item: "Lighting Fixtures", quantity: `${fixturesNeeded} units`, unit: `${totalWatts} W total`, notes: `Target ${targetLux} lux using 0.70 combined utilization/maintenance factor` },
      ],
      formulaSteps: [
        { label: "Lumen Method Estimate", formula: "N = ceil((Area × Lux) / (Lumens_fixture × 0.70))", substituted: `ceil((${areaSqm} × ${targetLux}) / (${lumensPerFix} × 0.70))`, result: `${fixturesNeeded} fixtures` },
      ],
      assumptions: ["Uses a simplified lumen-method combined Utilization × Maintenance Factor of 0.70 (typical medium-reflectance room). Dark walls or high ceilings require photometric design."],
      disclaimer,
      diagramDimensions: [{ label: "Area", value: `${areaSqm} m²` }, { label: "Target", value: `${targetLux} lux` }],
    };
  }

  if (variant === "unit-conversion") {
    const watts = sanitizePositive(input.powerWatts, 1500);
    const kw = watts / 1000;
    const hp = watts / 745.7;
    const btuHr = watts * 3.41214;
    const kva = kw / PF;
    const amps = watts / ((input.phase === "three" ? Math.sqrt(3) : 1) * V * PF);
    return {
      primaryMetrics: [
        { label: "Kilowatts (kW)", value: formatNum(kw, 3), unit: "kW", highlight: true, sublabel: `${formatNum(watts, 0)} Watts` },
        { label: "Horsepower (Mechanical HP)", value: formatNum(hp, 3), unit: "HP", sublabel: "1 HP = 745.7 W" },
        { label: "BTU per Hour", value: formatNum(btuHr, 0), unit: "BTU/h", sublabel: "Thermal equivalent" },
        { label: "Estimated Current", value: formatNum(amps, 2), unit: "A", sublabel: `At ${V}V, PF=${PF} (${formatNum(kva, 3)} kVA)` },
      ],
      secondaryMetrics: [{ label: "Apparent Power", value: formatNum(kva, 3), unit: "kVA" }],
      materialTable: [
        { item: "Watts (W)", quantity: formatNum(watts, 1), unit: "W" },
        { item: "Kilowatts (kW)", quantity: formatNum(kw, 4), unit: "kW" },
        { item: "Mechanical Horsepower", quantity: formatNum(hp, 4), unit: "HP" },
        { item: "BTU/hr", quantity: formatNum(btuHr, 1), unit: "BTU/hr" },
      ],
      formulaSteps: [{ label: "Unit Conversions", formula: "kW = W/1000; HP = W/745.7; BTU/h = W × 3.41214", substituted: `W = ${watts}`, result: `${formatNum(kw, 3)} kW | ${formatNum(hp, 3)} HP` }],
      assumptions: ["Mechanical horsepower = 745.7 W; electric motor shaft output requires dividing by motor efficiency."],
      disclaimer,
      diagramDimensions: [{ label: "Power", value: `${watts} W` }],
    };
  }

  // Voltage Drop, Wire Size, Electrical Load
  const gauge = CONDUCTOR_GAUGES[Math.min(CONDUCTOR_GAUGES.length - 1, Math.max(0, input.wireSizeIndex ?? 1))]!;
  const rOhmPerKm = input.conductor === "aluminum" ? gauge.alOhmKm : gauge.cuOhmKm;
  const rTotalOhms = (rOhmPerKm * lenM) / 1000;
  const phaseFactor = input.phase === "three" ? Math.sqrt(3) : 2; // 2*I*R for single phase round trip
  const voltageDropV = phaseFactor * I * rTotalOhms;
  const voltageDropPct = (voltageDropV / V) * 100;
  const endVoltage = Math.max(0, V - voltageDropV);
  const maxAllowedPct = Math.min(15, Math.max(0.5, sanitizePositive(input.maxDropPercent, 3)));

  // Find minimum recommended gauge meeting voltage drop AND basic ampacity
  const recommendedGauge =
    CONDUCTOR_GAUGES.find((g) => {
      const r = ((input.conductor === "aluminum" ? g.alOhmKm : g.cuOhmKm) * lenM) / 1000;
      const vdPct = ((phaseFactor * I * r) / V) * 100;
      return vdPct <= maxAllowedPct && g.cuAmp >= I;
    }) ?? CONDUCTOR_GAUGES[CONDUCTOR_GAUGES.length - 1]!;

  const withinLimit = voltageDropPct <= maxAllowedPct;

  return {
    primaryMetrics: [
      {
        label: "Voltage Drop (%)",
        value: `${formatNum(voltageDropPct, 2)}%`,
        unit: withinLimit ? "Within limit" : `Exceeds ${maxAllowedPct}%`,
        highlight: true,
        sublabel: `${formatNum(voltageDropV, 2)} V drop (${formatNum(endVoltage, 1)} V at load)`,
      },
      {
        label: "Recommended Minimum Wire Size",
        value: recommendedGauge.awg,
        unit: `(${recommendedGauge.mm2} mm²)`,
        sublabel: `Meets ≤${maxAllowedPct}% drop & ${I} A load`,
      },
      {
        label: "Selected Conductor",
        value: gauge.awg,
        unit: `${gauge.mm2} mm²`,
        sublabel: `${input.conductor} (${rOhmPerKm} Ω/km)`,
      },
      {
        label: "Apparent / Real Load",
        value: formatNum((input.phase === "three" ? Math.sqrt(3) : 1) * V * I * PF, 0),
        unit: "W",
        sublabel: `At ${V} V, ${I} A, PF ${PF}`,
      },
    ],
    secondaryMetrics: [
      { label: "One-Way Run Length", value: formatNum(lenM, 1), unit: "m" },
      { label: "One-Way Run Length (ft)", value: formatNum(lenM / 0.3048, 1), unit: "ft" },
      { label: "Conductor Resistance (One-Way)", value: formatNum(rTotalOhms, 4), unit: "Ω" },
    ],
    materialTable: [
      {
        item: `${input.conductor === "copper" ? "Copper" : "Aluminum"} Conductor (${gauge.awg} / ${gauge.mm2} mm²)`,
        quantity: `${formatNum(lenM * (input.phase === "three" ? 3 : 2), 1)} m total conductor`,
        unit: `${formatNum(voltageDropPct, 2)}% drop`,
        notes: `${withinLimit ? "Pass" : "Consider upsizing to " + recommendedGauge.awg} against ${maxAllowedPct}% target`,
      },
    ],
    formulaSteps: [
      {
        label: "One-Way Conductor Resistance",
        formula: "R = (R_km × L_m) / 1000",
        substituted: `(${rOhmPerKm} Ω/km × ${formatNum(lenM, 1)} m) / 1000`,
        result: `${formatNum(rTotalOhms, 4)} Ω`,
      },
      {
        label: "Voltage Drop (DC/Resistive Approximation)",
        formula: input.phase === "three" ? "V_d = √3 × I × R" : "V_d = 2 × I × R",
        substituted: `${input.phase === "three" ? "1.732" : "2"} × ${I} A × ${formatNum(rTotalOhms, 4)} Ω`,
        result: `${formatNum(voltageDropV, 2)} V (${formatNum(voltageDropPct, 2)}%)`,
      },
    ],
    assumptions: [
      preset.electricalStandardNote,
      `Uses 75°C DC/resistive conductor table (${input.conductor}); inductive reactance is negligible for small gauges but relevant for large feeders.`,
      "Common branch-circuit advisory limit is 3% (5% total feeder + branch).",
    ],
    warnings: !withinLimit
      ? [`Calculated voltage drop (${formatNum(voltageDropPct, 2)}%) exceeds your ${maxAllowedPct}% threshold. Consider ${recommendedGauge.awg} (${recommendedGauge.mm2} mm²) or larger.`]
      : undefined,
    disclaimer,
    diagramDimensions: [
      { label: "Length", value: `${formatNum(lenM, 1)} m` },
      { label: "Drop", value: `${formatNum(voltageDropPct, 2)}%` },
    ],
  };
}
