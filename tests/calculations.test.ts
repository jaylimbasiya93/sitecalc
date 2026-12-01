import { describe, expect, it } from "vitest";
import { convertArea, convertLength, convertMass, convertVolume } from "@/lib/units";
import { calculateConcrete } from "@/lib/calculations/concrete";
import { calculateMasonry } from "@/lib/calculations/masonry";
import { calculateFlooring } from "@/lib/calculations/flooring";
import { calculatePainting } from "@/lib/calculations/painting";
import { calculateRoofing } from "@/lib/calculations/roofing";
import { calculateSteel } from "@/lib/calculations/steel";
import { calculateElectrical } from "@/lib/calculations/electrical";
import { calculatePlumbing } from "@/lib/calculations/plumbing";
import { calculateGeneral } from "@/lib/calculations/general";
import { computeProjectEstimate } from "@/lib/calculations/project-estimator";
import type { SavedProjectEstimate } from "@/types";

describe("Unit Conversion Engine", () => {
  it("converts exact imperial and metric lengths", () => {
    expect(convertLength(1, "ft", "m")).toBeCloseTo(0.3048, 6);
    expect(convertLength(1, "in", "mm")).toBeCloseTo(25.4, 6);
    expect(convertLength(10, "m", "ft")).toBeCloseTo(32.8084, 3);
  });

  it("converts area, volume, and mass accurately", () => {
    expect(convertArea(100, "sqm", "sqft")).toBeCloseTo(1076.391, 2);
    expect(convertVolume(1, "cuyd", "cuft")).toBeCloseTo(27, 4);
    expect(convertVolume(1, "cum", "cuyd")).toBeCloseTo(1.30795, 4);
    expect(convertMass(100, "kg", "lb")).toBeCloseTo(220.462, 2);
  });
});

describe("Concrete Calculations", () => {
  it("computes rectangular slab volume, waste, and M20 cement bags", () => {
    const out = calculateConcrete({
      variant: "slab",
      length: 4,
      lengthUnit: "m",
      width: 3,
      widthUnit: "m",
      thickness: 150,
      thicknessUnit: "mm",
      quantity: 1,
      wastePercent: 10,
      mixGrade: "M20",
      dryVolumeFactor: 1.54,
      cementDensityKgPerCum: 1440,
      sandDensityKgPerCum: 1600,
      aggDensityKgPerCum: 1500,
      cementBagWeightKg: 50,
      premixBagWeightKg: 36.29,
      premixBagYieldCum: 0.017,
      region: "IN",
    });
    // 4 * 3 * 0.15 = 1.80 m³ net -> +10% = 1.98 m³
    expect(out.primaryMetrics[0]!.value).toBe("1.98");
    // 1.98 * 1.54 * (1/5.5) * 1440 = 798.336 kg -> ceil(798.336 / 50) = 16 bags
    expect(out.primaryMetrics[2]!.value).toBe("16");
  });

  it("handles zero and negative inputs safely without NaN", () => {
    const out = calculateConcrete({
      variant: "slab",
      length: -5,
      lengthUnit: "m",
      width: 0,
      widthUnit: "m",
      thickness: -10,
      thicknessUnit: "mm",
      quantity: 0,
      wastePercent: -5,
      mixGrade: "M20",
      dryVolumeFactor: 1.54,
      cementDensityKgPerCum: 1440,
      sandDensityKgPerCum: 1600,
      aggDensityKgPerCum: 1500,
      cementBagWeightKg: 50,
      premixBagWeightKg: 36,
      premixBagYieldCum: 0.017,
      region: "US",
    });
    expect(out.primaryMetrics[0]!.value).toBe("0");
  });
});

describe("Masonry Calculations", () => {
  it("deducts openings and calculates bricks + mortar", () => {
    const out = calculateMasonry({
      variant: "brick",
      wallLength: 5,
      wallLengthUnit: "m",
      wallHeight: 3,
      wallHeightUnit: "m",
      wallThickness: 100,
      wallThicknessUnit: "mm",
      unitLengthMm: 190,
      unitWidthMm: 90,
      unitHeightMm: 90,
      mortarJointMm: 10,
      openingsAreaSqm: 3,
      mortarRatioSand: 5,
      dryMortarFactor: 1.33,
      wastePercent: 5,
      cementBagWeightKg: 50,
      region: "IN",
    });
    // Net wall area = 5*3 - 3 = 12 m²
    expect(out.primaryMetrics[1]!.value).toBe("12");
    expect(Number(out.primaryMetrics[0]!.value.replace(/,/g, ""))).toBeGreaterThan(500);
  });
});

describe("Flooring & Painting Calculations", () => {
  it("computes tile counts and boxes with diagonal waste", () => {
    const out = calculateFlooring({
      variant: "tile",
      roomLength: 5,
      roomLengthUnit: "m",
      roomWidth: 4,
      roomWidthUnit: "m",
      deductionAreaSqm: 0,
      tileLengthMm: 500,
      tileWidthMm: 500,
      tileThicknessMm: 9,
      groutJointMm: 0,
      pattern: "diagonal",
      tilesPerBox: 4,
      boxCoverageSqm: 1,
      adhesiveCoverageKgPerSqm: 4.5,
      region: "UK",
    });
    // 20 m² / 0.25 m² = 80 tiles net; diagonal 15% waste => 92 tiles => 23 boxes
    expect(out.primaryMetrics[0]!.value).toBe("92");
    expect(out.primaryMetrics[1]!.value).toBe("23");
  });

  it("computes paint litres after deducting doors and windows", () => {
    const out = calculatePainting({
      variant: "paint",
      roomLength: 5,
      roomLengthUnit: "m",
      roomWidth: 4,
      roomWidthUnit: "m",
      wallHeight: 3,
      wallHeightUnit: "m",
      includeCeiling: false,
      doorsCount: 1,
      doorAreaSqm: 1.9,
      windowsCount: 2,
      windowAreaSqm: 1.5,
      coats: 2,
      includePrimer: false,
      coverageSqmPerLitre: 10,
      primerCoverageSqmPerLitre: 11,
      wastePercent: 5,
      rollWidthM: 0.53,
      rollLengthM: 10.05,
      region: "UK",
    });
    // Net wall area = 2*(5+4)*3 - (1.9 + 3.0) = 54 - 4.9 = 49.1 m²
    // Litres = (49.1 * 2 / 10) * 1.05 = 10.311 L
    expect(out.primaryMetrics[0]!.value).toBe("10.31");
  });
});

describe("Roofing & Steel Calculations", () => {
  it("computes roof pitch multiplier and area", () => {
    const out = calculateRoofing({
      variant: "roofing",
      buildingLength: 10,
      buildingLengthUnit: "m",
      buildingWidth: 8,
      buildingWidthUnit: "m",
      overhang: 0,
      overhangUnit: "m",
      roofType: "gable",
      pitchMode: "rise_12",
      pitchRisePer12: 5, // 5-12-13 triangle => multiplier = 13/12 = 1.083333
      pitchDegrees: 22.6,
      wastePercent: 0,
      shingleBundlesPerSquare: 3,
      metalSheetEffectiveWidthM: 0.91,
      metalSheetLengthM: 3,
      roofTilesPerSqm: 10.5,
      region: "US",
    });
    // 80 m² * (13/12) = 86.6667 m²
    expect(out.primaryMetrics[0]!.value).toBe("86.67");
  });

  it("computes rebar unit weight and steel plate mass", () => {
    const rebar = calculateSteel({
      shape: "rebar",
      diameterMm: 12,
      widthMm: 50,
      thicknessMm: 6,
      outerDiameterMm: 60.3,
      wallThicknessMm: 3.6,
      legAMm: 50,
      legBMm: 50,
      beamHeightMm: 200,
      flangeWidthMm: 100,
      flangeThicknessMm: 8.5,
      webThicknessMm: 5.6,
      length: 12,
      lengthUnit: "m",
      quantity: 10,
      densityKgPerCum: 7850,
      gridLength: 6,
      gridLengthUnit: "m",
      gridWidth: 4,
      gridWidthUnit: "m",
      spacingXMm: 150,
      spacingYMm: 150,
      lapSplicePercent: 5,
      region: "IN",
    });
    expect(rebar.primaryMetrics[1]!.value).toBe("0.888");

    const plate = calculateSteel({
      shape: "plate",
      diameterMm: 12,
      widthMm: 1000,
      thicknessMm: 10,
      outerDiameterMm: 60.3,
      wallThicknessMm: 3.6,
      legAMm: 50,
      legBMm: 50,
      beamHeightMm: 200,
      flangeWidthMm: 100,
      flangeThicknessMm: 8.5,
      webThicknessMm: 5.6,
      length: 1,
      lengthUnit: "m",
      quantity: 1,
      densityKgPerCum: 7850,
      gridLength: 6,
      gridLengthUnit: "m",
      gridWidth: 4,
      gridWidthUnit: "m",
      spacingXMm: 150,
      spacingYMm: 150,
      lapSplicePercent: 5,
      region: "IN",
    });
    expect(plate.primaryMetrics[0]!.value).toBe("78.5");
  });
});

describe("Electrical, Plumbing, General & Project Estimator", () => {
  it("computes electrical voltage drop accurately", () => {
    const out = calculateElectrical({
      variant: "voltage-drop",
      voltage: 120,
      currentAmps: 16,
      powerWatts: 1500,
      resistanceOhms: 8,
      powerFactor: 0.95,
      phase: "single",
      conductor: "copper",
      wireSizeIndex: 1, // 12 AWG (6.34 ohm/km)
      runLength: 30,
      runLengthUnit: "m",
      maxDropPercent: 3,
      hoursPerDay: 8,
      daysPerMonth: 30,
      verticalDropsCount: 4,
      verticalDropHeightM: 2.5,
      slackPercent: 10,
      roomAreaSqm: 25,
      targetLux: 300,
      fixtureLumens: 900,
      fixtureWatts: 10,
      region: "US",
    });
    // 2 * 16 * (6.34 * 30 / 1000) = 6.0864 V -> 5.07%
    expect(out.primaryMetrics[0]!.value).toBe("5.07%");
    expect(out.warnings?.length).toBe(1);
  });

  it("computes water tank volume and hydrostatic pressure", () => {
    const tank = calculatePlumbing({
      variant: "water-tank",
      pipeInnerDiameterMm: 25,
      pipeLength: 20,
      pipeLengthUnit: "m",
      flowRateLpm: 30,
      velocityMps: 1.5,
      headHeight: 10,
      headHeightUnit: "m",
      tankShape: "rectangular",
      tankLength: 2,
      tankLengthUnit: "m",
      tankWidth: 1.5,
      tankWidthUnit: "m",
      tankHeight: 1,
      tankHeightUnit: "m",
      tankFillPercent: 100,
      slopePercent: 2,
      occupants: 4,
      litresPerPersonPerDay: 150,
      region: "AU",
    });
    expect(tank.primaryMetrics[0]!.value).toBe("3,000");

    const pressure = calculatePlumbing({
      variant: "water-pressure",
      pipeInnerDiameterMm: 25,
      pipeLength: 20,
      pipeLengthUnit: "m",
      flowRateLpm: 30,
      velocityMps: 1.5,
      headHeight: 10,
      headHeightUnit: "m",
      tankShape: "rectangular",
      tankLength: 2,
      tankLengthUnit: "m",
      tankWidth: 1.5,
      tankWidthUnit: "m",
      tankHeight: 1,
      tankHeightUnit: "m",
      tankFillPercent: 100,
      slopePercent: 2,
      occupants: 4,
      litresPerPersonPerDay: 150,
      region: "US",
    });
    expect(pressure.primaryMetrics[0]!.value).toBe("14.22");
  });

  it("computes stair risers and treads correctly", () => {
    const stairs = calculateGeneral({
      variant: "staircase",
      length: 6,
      lengthUnit: "m",
      width: 4,
      widthUnit: "m",
      height: 0.15,
      heightUnit: "m",
      quantity: 1,
      totalRise: 3.0,
      totalRiseUnit: "m",
      targetRiserMm: 175,
      treadDepthMm: 270,
      doorsCount: 1,
      doorWidthM: 0.9,
      doorHeightM: 2.1,
      windowsCount: 2,
      windowWidthM: 1.2,
      windowHeightM: 1.2,
      builtUpAreaSqm: 120,
      floors: 1,
      costPerSqm: 1400,
      materialSharePct: 62,
      labourSharePct: 38,
      contingencyPct: 10,
      convertValue: 10,
      convertFromUnit: "ft",
      convertToUnit: "m",
      wastePercent: 0,
      region: "UK",
    });
    // round(3000 / 175) = 17 risers -> 176.5 mm riser
    expect(stairs.primaryMetrics[0]!.value).toBe("17");
    expect(stairs.primaryMetrics[1]!.value).toBe("176.5");
  });

  it("computes full Project Estimator BOQ totals", () => {
    const project: SavedProjectEstimate = {
      id: "test",
      name: "Test House",
      buildingType: "residential",
      region: "IN",
      createdAt: "",
      updatedAt: "",
      floors: 2,
      builtUpAreaSqm: 100,
      rooms: 6,
      wallLengthM: 40,
      wallHeightM: 3,
      wallThicknessM: 0.2,
      floorLengthM: 10,
      floorWidthM: 10,
      ceilingAreaSqm: 100,
      foundationVolumeCum: 15,
      roofAreaSqm: 110,
      roofPitchDeg: 15,
      concreteGrade: "M20",
      masonryType: "clay-brick",
      flooringType: "porcelain-tile",
      roofingType: "metal-sheet",
      wastageConcretePct: 8,
      wastageMasonryPct: 5,
      wastageTilePct: 10,
      wastagePaintPct: 5,
      wastageSteelPct: 5,
      wastageRoofPct: 10,
      steelKgPerSqm: 35,
      prices: {
        cementPerBag: 400,
        sandPerCum: 1500,
        aggregatePerCum: 1200,
        brickPerUnit: 8,
        steelPerKg: 70,
        tilePerSqm: 800,
        paintPerLitre: 350,
        roofingPerSqm: 650,
        labourPerSqm: 3000,
        concreteReadyMixPerCum: 0,
      },
    };
    const summary = computeProjectEstimate(project);
    expect(summary.totalBuiltUpAreaSqm).toBe(200);
    expect(summary.labourTotal).toBe(600000);
    expect(summary.grandTotal).toBeGreaterThan(summary.labourTotal);
    expect(summary.lineItems.length).toBe(9);
  });
});
