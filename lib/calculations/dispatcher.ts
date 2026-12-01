import type { CalculationOutput, CalculatorDefinition, LengthUnit, RegionCode, VolumeUnit } from "@/types";
import { REGION_PRESETS } from "@/data/units/presets";
import { calculateConcrete } from "@/lib/calculations/concrete";
import { calculateMasonry } from "@/lib/calculations/masonry";
import { calculateMaterials } from "@/lib/calculations/materials";
import { calculateFlooring } from "@/lib/calculations/flooring";
import { calculatePainting } from "@/lib/calculations/painting";
import { calculateRoofing } from "@/lib/calculations/roofing";
import { calculateSteel, type SteelShape } from "@/lib/calculations/steel";
import { calculateLandscaping } from "@/lib/calculations/landscaping";
import { calculateElectrical } from "@/lib/calculations/electrical";
import { calculatePlumbing } from "@/lib/calculations/plumbing";
import { calculateGeneral } from "@/lib/calculations/general";

function num(values: Record<string, number | string>, key: string, fallback = 0): number {
  const raw = values[key];
  if (raw === undefined || raw === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function str(values: Record<string, number | string>, key: string, fallback = ""): string {
  const raw = values[key];
  return raw !== undefined && raw !== "" ? String(raw) : fallback;
}

function lenUnit(units: Record<string, string>, key: string, fallback: LengthUnit): LengthUnit {
  const u = units[key];
  if (u === "mm" || u === "cm" || u === "m" || u === "in" || u === "ft" || u === "yd") return u;
  return fallback;
}

function volUnit(units: Record<string, string>, key: string, fallback: VolumeUnit): VolumeUnit {
  const u = units[key];
  if (u === "cum" || u === "cuft" || u === "cuyd" || u === "L" || u === "gal_us" || u === "gal_uk") return u;
  return fallback;
}

export function runCalculatorEngine(
  def: CalculatorDefinition,
  values: Record<string, number | string>,
  units: Record<string, string>,
  region: RegionCode,
): CalculationOutput {
  const preset = REGION_PRESETS[region];
  const defL = preset.lengthUnit;
  const defSmall = preset.smallLengthUnit;

  switch (def.engineId) {
    case "concrete":
      return calculateConcrete({
        variant: def.engineVariant ?? "slab",
        length: num(values, "length", 4),
        lengthUnit: lenUnit(units, "length", defL),
        width: num(values, "width", 3),
        widthUnit: lenUnit(units, "width", defL),
        thickness: num(values, "thickness", def.engineVariant === "column-round" ? 3 : 0.15),
        thicknessUnit: lenUnit(units, "thickness", def.engineVariant === "column-round" || def.engineVariant === "wall" ? defL : defSmall),
        diameter: num(values, "diameter", 0.3),
        diameterUnit: lenUnit(units, "diameter", defSmall),
        quantity: num(values, "quantity", 1),
        wastePercent: num(values, "wastePercent", 10),
        mixGrade: str(values, "mixGrade", "M20"),
        customCementPart: num(values, "customCementPart", 1),
        customSandPart: num(values, "customSandPart", 1.5),
        customAggPart: num(values, "customAggPart", 3),
        dryVolumeFactor: num(values, "dryVolumeFactor", 1.54),
        cementDensityKgPerCum: num(values, "cementDensity", 1440),
        sandDensityKgPerCum: num(values, "sandDensity", 1600),
        aggDensityKgPerCum: num(values, "aggDensity", 1500),
        cementBagWeightKg: num(values, "cementBagWeightKg", preset.cementBagWeightKg),
        premixBagWeightKg: num(values, "premixBagWeightKg", preset.concreteBagWeightKg),
        premixBagYieldCum: num(values, "premixBagYieldCum", preset.concreteBagYieldCum),
        steps: num(values, "steps", 12),
        riser: num(values, "riser", 0.175),
        riserUnit: lenUnit(units, "riser", defSmall),
        tread: num(values, "tread", 0.275),
        treadUnit: lenUnit(units, "tread", defSmall),
        stairWidth: num(values, "stairWidth", 1.1),
        stairWidthUnit: lenUnit(units, "stairWidth", defL),
        waistThickness: num(values, "waistThickness", 0.15),
        waistThicknessUnit: lenUnit(units, "waistThickness", defSmall),
        readyMixCostPerCum: num(values, "readyMixCostPerCum", 0),
        cementCostPerBag: num(values, "cementCostPerBag", 0),
        sandCostPerCum: num(values, "sandCostPerCum", 0),
        aggCostPerCum: num(values, "aggCostPerCum", 0),
        region,
      });

    case "masonry":
      return calculateMasonry({
        variant: def.engineVariant ?? "brick",
        wallLength: num(values, "wallLength", 5),
        wallLengthUnit: lenUnit(units, "wallLength", defL),
        wallHeight: num(values, "wallHeight", 3),
        wallHeightUnit: lenUnit(units, "wallHeight", defL),
        wallThickness: num(values, "wallThickness", def.engineVariant?.includes("block") ? 200 : 100),
        wallThicknessUnit: lenUnit(units, "wallThickness", "mm"),
        unitLengthMm: num(values, "unitLengthMm", preset.standardBrickMm.length),
        unitWidthMm: num(values, "unitWidthMm", preset.standardBrickMm.width),
        unitHeightMm: num(values, "unitHeightMm", preset.standardBrickMm.height),
        mortarJointMm: num(values, "mortarJointMm", preset.mortarJointMm),
        openingsAreaSqm: num(values, "openingsAreaSqm", 2),
        mortarRatioSand: num(values, "mortarRatioSand", 5),
        dryMortarFactor: num(values, "dryMortarFactor", 1.33),
        wastePercent: num(values, "wastePercent", 5),
        cementBagWeightKg: num(values, "cementBagWeightKg", preset.cementBagWeightKg),
        unitCostPerPiece: num(values, "unitCostPerPiece", 0),
        cementCostPerBag: num(values, "cementCostPerBag", 0),
        sandCostPerCum: num(values, "sandCostPerCum", 0),
        region,
      });

    case "materials":
      return calculateMaterials({
        variant: def.engineVariant ?? "cement",
        inputMode: str(values, "inputMode", "dimensions") === "volume" ? "volume" : "dimensions",
        length: num(values, "length", 4),
        lengthUnit: lenUnit(units, "length", defL),
        width: num(values, "width", 3),
        widthUnit: lenUnit(units, "width", defL),
        depth: num(values, "depth", 0.15),
        depthUnit: lenUnit(units, "depth", defSmall),
        directVolume: num(values, "directVolume", 1),
        directVolumeUnit: volUnit(units, "directVolume", preset.volumeUnit),
        mixGrade: (str(values, "mixGrade", "M20") as "M10" | "M15" | "M20" | "M25" | "MORTAR_1_4" | "MORTAR_1_6" | "SINGLE_MATERIAL"),
        dryFactor: num(values, "dryFactor", 1.54),
        densityKgPerCum: num(values, "densityKgPerCum", 1600),
        bagWeightKg: num(values, "bagWeightKg", preset.cementBagWeightKg),
        wastePercent: num(values, "wastePercent", 5),
        costPerBag: num(values, "costPerBag", 0),
        costPerCum: num(values, "costPerCum", 0),
        costPerTon: num(values, "costPerTon", 0),
        region,
      });

    case "flooring":
      return calculateFlooring({
        variant: def.engineVariant ?? "tile",
        roomLength: num(values, "roomLength", 5),
        roomLengthUnit: lenUnit(units, "roomLength", defL),
        roomWidth: num(values, "roomWidth", 4),
        roomWidthUnit: lenUnit(units, "roomWidth", defL),
        deductionAreaSqm: num(values, "deductionAreaSqm", 0),
        tileLengthMm: num(values, "tileLengthMm", 600),
        tileWidthMm: num(values, "tileWidthMm", 600),
        tileThicknessMm: num(values, "tileThicknessMm", 9),
        groutJointMm: num(values, "groutJointMm", 3),
        pattern: (str(values, "pattern", "straight") as "straight" | "diagonal" | "herringbone"),
        customWastePercent: values.customWastePercent !== undefined ? num(values, "customWastePercent", 10) : undefined,
        tilesPerBox: num(values, "tilesPerBox", 4),
        boxCoverageSqm: num(values, "boxCoverageSqm", 2.2),
        adhesiveCoverageKgPerSqm: num(values, "adhesiveCoverageKgPerSqm", 4.5),
        costPerSqm: num(values, "costPerSqm", 0),
        costPerBox: num(values, "costPerBox", 0),
        adhesiveCostPer20KgBag: num(values, "adhesiveCostPer20KgBag", 0),
        groutCostPer5KgBag: num(values, "groutCostPer5KgBag", 0),
        region,
      });

    case "painting":
      return calculatePainting({
        variant: def.engineVariant ?? "paint",
        roomLength: num(values, "roomLength", 5),
        roomLengthUnit: lenUnit(units, "roomLength", defL),
        roomWidth: num(values, "roomWidth", 4),
        roomWidthUnit: lenUnit(units, "roomWidth", defL),
        wallHeight: num(values, "wallHeight", 3),
        wallHeightUnit: lenUnit(units, "wallHeight", defL),
        includeCeiling: str(values, "includeCeiling", "no") === "yes",
        doorsCount: num(values, "doorsCount", 1),
        doorAreaSqm: num(values, "doorAreaSqm", 1.9),
        windowsCount: num(values, "windowsCount", 2),
        windowAreaSqm: num(values, "windowAreaSqm", 1.5),
        coats: num(values, "coats", 2),
        includePrimer: str(values, "includePrimer", "no") === "yes",
        coverageSqmPerLitre: num(values, "coverageSqmPerLitre", 10),
        primerCoverageSqmPerLitre: num(values, "primerCoverageSqmPerLitre", 11),
        wastePercent: num(values, "wastePercent", 5),
        rollWidthM: num(values, "rollWidthM", 0.53),
        rollLengthM: num(values, "rollLengthM", 10.05),
        costPerLitre: num(values, "costPerLitre", 0),
        primerCostPerLitre: num(values, "primerCostPerLitre", 0),
        costPerRoll: num(values, "costPerRoll", 0),
        region,
      });

    case "roofing":
      return calculateRoofing({
        variant: def.engineVariant ?? "roofing",
        buildingLength: num(values, "buildingLength", 12),
        buildingLengthUnit: lenUnit(units, "buildingLength", defL),
        buildingWidth: num(values, "buildingWidth", 8),
        buildingWidthUnit: lenUnit(units, "buildingWidth", defL),
        overhang: num(values, "overhang", 0.45),
        overhangUnit: lenUnit(units, "overhang", defSmall),
        roofType: (str(values, "roofType", "gable") as "gable" | "hip" | "shed" | "flat"),
        pitchMode: str(values, "pitchMode", "rise_12") === "degrees" ? "degrees" : "rise_12",
        pitchRisePer12: num(values, "pitchRisePer12", 5),
        pitchDegrees: num(values, "pitchDegrees", 22.6),
        wastePercent: num(values, "wastePercent", 10),
        shingleBundlesPerSquare: num(values, "shingleBundlesPerSquare", 3),
        metalSheetEffectiveWidthM: num(values, "metalSheetEffectiveWidthM", 0.91),
        metalSheetLengthM: num(values, "metalSheetLengthM", 3.0),
        roofTilesPerSqm: num(values, "roofTilesPerSqm", 10.5),
        costPerSqm: num(values, "costPerSqm", 0),
        costPerBundle: num(values, "costPerBundle", 0),
        gutterCostPerMeter: num(values, "gutterCostPerMeter", 0),
        region,
      });

    case "steel":
      return calculateSteel({
        shape: (str(values, "shape", def.engineVariant ?? "rebar") as SteelShape),
        diameterMm: num(values, "diameterMm", 12),
        widthMm: num(values, "widthMm", 50),
        thicknessMm: num(values, "thicknessMm", 6),
        outerDiameterMm: num(values, "outerDiameterMm", 60.3),
        wallThicknessMm: num(values, "wallThicknessMm", 3.6),
        legAMm: num(values, "legAMm", 50),
        legBMm: num(values, "legBMm", 50),
        beamHeightMm: num(values, "beamHeightMm", 200),
        flangeWidthMm: num(values, "flangeWidthMm", 100),
        flangeThicknessMm: num(values, "flangeThicknessMm", 8.5),
        webThicknessMm: num(values, "webThicknessMm", 5.6),
        length: num(values, "length", 12),
        lengthUnit: lenUnit(units, "length", defL),
        quantity: num(values, "quantity", 10),
        densityKgPerCum: num(values, "densityKgPerCum", 7850),
        gridLength: num(values, "gridLength", 6),
        gridLengthUnit: lenUnit(units, "gridLength", defL),
        gridWidth: num(values, "gridWidth", 4),
        gridWidthUnit: lenUnit(units, "gridWidth", defL),
        spacingXMm: num(values, "spacingXMm", 150),
        spacingYMm: num(values, "spacingYMm", 150),
        lapSplicePercent: num(values, "lapSplicePercent", 5),
        costPerKg: num(values, "costPerKg", 0),
        costPerTon: num(values, "costPerTon", 0),
        region,
      });

    case "landscaping":
      return calculateLandscaping({
        variant: def.engineVariant ?? "mulch",
        length: num(values, "length", 8),
        lengthUnit: lenUnit(units, "length", defL),
        width: num(values, "width", 4),
        widthUnit: lenUnit(units, "width", defL),
        depth: num(values, "depth", 0.075),
        depthUnit: lenUnit(units, "depth", defSmall),
        wastePercent: num(values, "wastePercent", 10),
        densityKgPerCum: num(values, "densityKgPerCum", def.engineVariant === "mulch" ? 400 : 1400),
        bagLitres: num(values, "bagLitres", 56.6),
        paverLengthMm: num(values, "paverLengthMm", 200),
        paverWidthMm: num(values, "paverWidthMm", 100),
        wallHeight: num(values, "wallHeight", 0.9),
        wallHeightUnit: lenUnit(units, "wallHeight", defL),
        blockLengthMm: num(values, "blockLengthMm", 400),
        blockHeightMm: num(values, "blockHeightMm", 150),
        postSpacing: num(values, "postSpacing", 2.4),
        postSpacingUnit: lenUnit(units, "postSpacing", defL),
        railsPerBay: num(values, "railsPerBay", 2),
        boardWidthMm: num(values, "boardWidthMm", 140),
        boardGapMm: num(values, "boardGapMm", 5),
        joistSpacingMm: num(values, "joistSpacingMm", 400),
        costPerUnit: num(values, "costPerUnit", 0),
        region,
      });

    case "electrical":
      return calculateElectrical({
        variant: def.engineVariant ?? "voltage-drop",
        voltage: num(values, "voltage", preset.electricalVoltage),
        currentAmps: num(values, "currentAmps", 15),
        powerWatts: num(values, "powerWatts", 1500),
        resistanceOhms: num(values, "resistanceOhms", 8),
        powerFactor: num(values, "powerFactor", 0.95),
        phase: str(values, "phase", "single") === "three" ? "three" : "single",
        conductor: str(values, "conductor", "copper") === "aluminum" ? "aluminum" : "copper",
        wireSizeIndex: num(values, "wireSizeIndex", 1),
        runLength: num(values, "runLength", 30),
        runLengthUnit: lenUnit(units, "runLength", defL),
        maxDropPercent: num(values, "maxDropPercent", 3),
        hoursPerDay: num(values, "hoursPerDay", 8),
        daysPerMonth: num(values, "daysPerMonth", 30),
        costPerKwh: num(values, "costPerKwh", 0.15),
        verticalDropsCount: num(values, "verticalDropsCount", 4),
        verticalDropHeightM: num(values, "verticalDropHeightM", 2.5),
        slackPercent: num(values, "slackPercent", 10),
        roomAreaSqm: num(values, "roomAreaSqm", 25),
        targetLux: num(values, "targetLux", 300),
        fixtureLumens: num(values, "fixtureLumens", 800),
        fixtureWatts: num(values, "fixtureWatts", 10),
        region,
      });

    case "plumbing":
      return calculatePlumbing({
        variant: def.engineVariant ?? "pipe-volume",
        pipeInnerDiameterMm: num(values, "pipeInnerDiameterMm", 25),
        pipeLength: num(values, "pipeLength", 20),
        pipeLengthUnit: lenUnit(units, "pipeLength", defL),
        flowRateLpm: num(values, "flowRateLpm", 30),
        velocityMps: num(values, "velocityMps", 1.5),
        headHeight: num(values, "headHeight", 10),
        headHeightUnit: lenUnit(units, "headHeight", defL),
        tankShape: (str(values, "tankShape", "cylindrical-vertical") as "rectangular" | "cylindrical-vertical" | "cylindrical-horizontal"),
        tankLength: num(values, "tankLength", 2),
        tankLengthUnit: lenUnit(units, "tankLength", defL),
        tankWidth: num(values, "tankWidth", 1.5),
        tankWidthUnit: lenUnit(units, "tankWidth", defL),
        tankHeight: num(values, "tankHeight", 2),
        tankHeightUnit: lenUnit(units, "tankHeight", defL),
        tankFillPercent: num(values, "tankFillPercent", 100),
        slopePercent: num(values, "slopePercent", 2),
        occupants: num(values, "occupants", 4),
        litresPerPersonPerDay: num(values, "litresPerPersonPerDay", 150),
        costPerMeter: num(values, "costPerMeter", 0),
        region,
      });

    case "general":
    default:
      return calculateGeneral({
        variant: def.engineVariant ?? "area",
        length: num(values, "length", 6),
        lengthUnit: lenUnit(units, "length", defL),
        width: num(values, "width", 4),
        widthUnit: lenUnit(units, "width", defL),
        height: num(values, "height", 0.15),
        heightUnit: lenUnit(units, "height", defL),
        quantity: num(values, "quantity", 1),
        totalRise: num(values, "totalRise", 3),
        totalRiseUnit: lenUnit(units, "totalRise", defL),
        targetRiserMm: num(values, "targetRiserMm", 175),
        treadDepthMm: num(values, "treadDepthMm", 270),
        doorsCount: num(values, "doorsCount", 1),
        doorWidthM: num(values, "doorWidthM", 0.9),
        doorHeightM: num(values, "doorHeightM", 2.1),
        windowsCount: num(values, "windowsCount", 2),
        windowWidthM: num(values, "windowWidthM", 1.2),
        windowHeightM: num(values, "windowHeightM", 1.2),
        builtUpAreaSqm: num(values, "builtUpAreaSqm", 120),
        floors: num(values, "floors", 1),
        costPerSqm: num(values, "costPerSqm", 1400),
        materialSharePct: num(values, "materialSharePct", 62),
        labourSharePct: num(values, "labourSharePct", 38),
        contingencyPct: num(values, "contingencyPct", 10),
        convertValue: num(values, "convertValue", 10),
        convertFromUnit: lenUnit(units, "convertFromUnit", "ft"),
        convertToUnit: lenUnit(units, "convertToUnit", "m"),
        wastePercent: num(values, "wastePercent", 0),
        region,
      });
  }
}
