import type { RegionCode, RegionPreset } from "@/types";

export const REGION_PRESETS: Record<RegionCode, RegionPreset> = {
  US: {
    code: "US",
    name: "United States",
    currencySymbol: "$",
    currencyCode: "USD",
    lengthUnit: "ft",
    smallLengthUnit: "in",
    areaUnit: "sqft",
    volumeUnit: "cuyd",
    massUnit: "lb",
    liquidUnit: "gal_us",
    cementBagWeightKg: 42.64, // 94 lb standard Type I/II Portland cement bag
    concreteBagWeightKg: 36.29, // 80 lb premix concrete bag
    concreteBagYieldCum: 0.017, // ~0.60 cu ft per 80 lb bag
    standardBrickMm: { length: 194, width: 92, height: 57 }, // US modular brick (7-5/8 x 3-5/8 x 2-1/4 in)
    mortarJointMm: 9.5, // 3/8 in
    electricalVoltage: 120,
    electricalFrequencyHz: 60,
    electricalStandardNote: "Informational reference aligned with common NEC 120V/240V 60Hz branch-circuit conventions.",
  },
  UK: {
    code: "UK",
    name: "United Kingdom",
    currencySymbol: "£",
    currencyCode: "GBP",
    lengthUnit: "m",
    smallLengthUnit: "mm",
    areaUnit: "sqm",
    volumeUnit: "cum",
    massUnit: "kg",
    liquidUnit: "L",
    cementBagWeightKg: 25,
    concreteBagWeightKg: 25,
    concreteBagYieldCum: 0.0125,
    standardBrickMm: { length: 215, width: 102.5, height: 65 }, // UK standard metric brick
    mortarJointMm: 10,
    electricalVoltage: 230,
    electricalFrequencyHz: 50,
    electricalStandardNote: "Informational reference aligned with UK 230V/400V 50Hz conventions (BS 7671 limits must be verified by a qualified electrician).",
  },
  IN: {
    code: "IN",
    name: "India",
    currencySymbol: "₹",
    currencyCode: "INR",
    lengthUnit: "m",
    smallLengthUnit: "mm",
    areaUnit: "sqm",
    volumeUnit: "cum",
    massUnit: "kg",
    liquidUnit: "L",
    cementBagWeightKg: 50, // 50 kg standard IS cement bag
    concreteBagWeightKg: 50,
    concreteBagYieldCum: 0.025,
    standardBrickMm: { length: 190, width: 90, height: 90 }, // IS 1077 modular brick
    mortarJointMm: 10,
    electricalVoltage: 230,
    electricalFrequencyHz: 50,
    electricalStandardNote: "Informational reference aligned with 230V/415V 50Hz single/three-phase supply.",
  },
  CA: {
    code: "CA",
    name: "Canada",
    currencySymbol: "C$",
    currencyCode: "CAD",
    lengthUnit: "ft",
    smallLengthUnit: "in",
    areaUnit: "sqft",
    volumeUnit: "cum",
    massUnit: "kg",
    liquidUnit: "L",
    cementBagWeightKg: 40, // 40 kg Canadian metric cement bag
    concreteBagWeightKg: 30, // 30 kg premix bag
    concreteBagYieldCum: 0.014,
    standardBrickMm: { length: 190, width: 90, height: 57 },
    mortarJointMm: 10,
    electricalVoltage: 120,
    electricalFrequencyHz: 60,
    electricalStandardNote: "Informational reference aligned with 120V/240V 60Hz Canadian Electrical Code (CEC) conventions.",
  },
  AU: {
    code: "AU",
    name: "Australia",
    currencySymbol: "A$",
    currencyCode: "AUD",
    lengthUnit: "m",
    smallLengthUnit: "mm",
    areaUnit: "sqm",
    volumeUnit: "cum",
    massUnit: "kg",
    liquidUnit: "L",
    cementBagWeightKg: 20, // 20 kg Australian standard cement bag
    concreteBagWeightKg: 20,
    concreteBagYieldCum: 0.01,
    standardBrickMm: { length: 230, width: 110, height: 76 }, // Australian standard brick
    mortarJointMm: 10,
    electricalVoltage: 230,
    electricalFrequencyHz: 50,
    electricalStandardNote: "Informational reference aligned with 230V/400V 50Hz AS/NZS 3000 conventions.",
  },
};

export const REGION_LIST: RegionPreset[] = Object.values(REGION_PRESETS);
