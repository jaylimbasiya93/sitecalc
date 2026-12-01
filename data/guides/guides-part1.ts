import type { EducationalGuide } from "@/types";

export const GUIDES_PART1: EducationalGuide[] = [
  {
    slug: "how-to-calculate-concrete-volume",
    title: "How to Calculate Concrete Volume for Slabs, Footings, and Columns",
    seoTitle: "How to Calculate Concrete Volume (Cubic Yards & m³) | BuildCalc Pro",
    seoDescription: "Step-by-step guide to calculating wet concrete volume for rectangular slabs, continuous footings, and cylindrical columns with waste allowances.",
    category: "concrete",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Learn the geometric formulas to calculate concrete in cubic meters and cubic yards, apply realistic waste factors, and convert wet volume into ready-mix or premix bags.",
    sections: [
      {
        heading: "1. Rectangular Slabs, Patios, and Footings",
        paragraphs: [
          "Every concrete takeoff begins by converting all three dimensions—length, width, and thickness (or depth)—into the same unit. Mixing feet and inches is the most common source of ordering errors.",
          "Convert thickness in inches to feet by dividing by 12, or convert millimeters to meters by dividing by 1,000 before multiplying.",
        ],
        formulaBox: {
          title: "Rectangular Concrete Volume",
          formula: "Volume (m³) = Length (m) × Width (m) × Thickness (m)",
          explanation: "To convert m³ to US cubic yards, multiply by 1.30795 (or divide cubic feet by 27).",
        },
      },
      {
        heading: "2. Round Columns and Sonotube Piers",
        paragraphs: [
          "Cylindrical columns and drilled piers use the circular area multiplied by height. Measure the inside diameter of the form tube, halve it to get the radius, square it, and multiply by pi (3.14159) and height.",
        ],
        formulaBox: {
          title: "Cylindrical Volume",
          formula: "Volume = π × (Diameter / 2)² × Height × Number of Columns",
          explanation: "Always verify pier depth below frost line from your structural or local building plans.",
        },
      },
      {
        heading: "3. Why You Should Include 5%–10% Waste",
        paragraphs: [
          "Subgrade compaction irregularities, trench sidewall over-dig, formwork bowing, and residual concrete left in pump lines or wheelbarrows all consume concrete. Ordering 5%–10% extra prevents costly short loads.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["concrete-calculator", "concrete-slab-calculator", "concrete-cubic-yard-calculator", "concrete-footing-calculator"],
    faqs: [
      { question: "How many cubic feet are in 1 cubic yard of concrete?", answer: "One cubic yard equals 27 cubic feet (3 ft × 3 ft × 3 ft)." },
      { question: "Should I order ready-mix or buy bagged concrete?", answer: "Bags work well for small fence posts or pads under ~1 cubic yard; larger pours are typically faster and more uniform with ready-mix delivery." },
    ],
  },
  {
    slug: "how-to-calculate-bricks-for-a-wall",
    title: "How to Calculate Bricks for a Wall (With Mortar & Openings)",
    seoTitle: "How to Calculate Bricks for a Wall — Formula & Example | BuildCalc Pro",
    seoDescription: "Calculate exact brick counts, door and window deductions, mortar joint allowances, cement bags, and sand for masonry walls.",
    category: "masonry",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Calculate brick or block requirements accurately by including mortar joint thickness and subtracting door and window openings.",
    sections: [
      {
        heading: "1. Measure Net Wall Volume",
        paragraphs: [
          "Multiply wall length by wall height to obtain gross area, then subtract the area of doors and windows. Multiply the net area by wall thickness (e.g., 100 mm for a half-brick wall or 200–230 mm for a single-brick wall).",
        ],
        formulaBox: {
          title: "Net Masonry Volume",
          formula: "V_wall = (Length × Height − Openings Area) × Wall Thickness",
          explanation: "Keep all dimensions in meters (divide mm by 1000) for consistent cubic meter calculations.",
        },
      },
      {
        heading: "2. Account for Mortar Joint Thickness",
        paragraphs: [
          "A brick laid in a wall occupies more space than the dry brick alone because of the 10 mm (3/8 in) mortar bed and head joints. Add the joint thickness to length, width, and height before dividing into wall volume.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["brick-calculator", "brick-wall-calculator", "concrete-block-calculator", "mortar-calculator"],
    faqs: [
      { question: "How much wastage should I add to brick orders?", answer: "A 5% breakage and cutting allowance is typical for straight walls; allow 8%–10% for corners, gables, or decorative bonds." },
    ],
  },
  {
    slug: "how-to-calculate-cement-bags",
    title: "How to Calculate Cement Bags for Concrete and Mortar",
    seoTitle: "How to Calculate Cement Bags from Concrete Volume | BuildCalc Pro",
    seoDescription: "Learn how to convert wet concrete volume into dry volume and determine exact cement bag quantities using regional bag weights.",
    category: "materials",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Understand dry volume conversion (1.54 factor), nominal mix ratios like 1:1.5:3 and 1:2:4, and how bag weights affect your order.",
    sections: [
      {
        heading: "1. Wet Volume vs Dry Volume",
        paragraphs: [
          "When dry cement, sand, and coarse aggregate are mixed with water, fine particles fill the air voids between larger stones. Therefore, 1 m³ of finished wet concrete requires roughly 1.54 m³ of loose dry ingredients.",
        ],
        formulaBox: {
          title: "Cement Mass & Bag Count",
          formula: "Bags = ceil((Wet_Volume × 1.54 × (Cement_Part / Sum_Parts) × 1440) / Bag_Weight_kg)",
          explanation: "Standard loose Portland cement bulk density is 1,440 kg/m³.",
        },
      },
      {
        heading: "2. Regional Cement Bag Weights",
        paragraphs: [
          "Always verify local bag weights before ordering: 50 kg is standard in India and many metric regions, 40 kg in Canada, 25 kg in the UK, 20 kg in Australia, and 94 lb (42.6 kg) in the US.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["cement-calculator", "cement-bag-calculator", "concrete-mix-ratio-calculator", "concrete-calculator"],
    faqs: [
      { question: "Why does M20 concrete use roughly 8 bags (50 kg) per m³?", answer: "1 m³ × 1.54 × (1 / 5.5) × 1440 kg/m³ = 403.2 kg, which equals 8.06 bags of 50 kg cement." },
    ],
  },
  {
    slug: "how-to-estimate-sand-quantity",
    title: "How to Estimate Sand Quantity for Concrete, Mortar, and Bedding",
    seoTitle: "How to Estimate Sand Quantity in m³, Cubic Yards & Tons | BuildCalc Pro",
    seoDescription: "Calculate sand volume and tonnage for concrete mixes, brick mortar, and paver bedding with bulk density and bulking tips.",
    category: "materials",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Convert project dimensions or mix ratios into cubic meters, cubic yards, and tons of sand while accounting for moisture bulking.",
    sections: [
      {
        heading: "1. Bulk Density & Weight Conversion",
        paragraphs: [
          "Construction sand is sold by volume (m³ or cu yd) in some areas and by weight (metric tons or short tons) in others. Dry loose sand typically averages 1,600 kg/m³.",
        ],
        formulaBox: {
          title: "Sand Tonnage Formula",
          formula: "Mass (metric tons) = Volume (m³) × Bulk Density (kg/m³) / 1000",
          explanation: "At 1600 kg/m³, 1 cubic yard (0.7646 m³) weighs roughly 1.22 metric tons (1.35 US short tons).",
        },
      },
    ],
    relatedCalculatorSlugs: ["sand-calculator", "sand-volume-calculator", "sand-mortar-calculator", "sand-cost-calculator"],
    faqs: [
      { question: "Does wet sand weigh more per cubic meter?", answer: "Yes—moisture adds water mass and changes packing density, so check with your quarry if ordering by weight." },
    ],
  },
  {
    slug: "how-to-calculate-tile-quantity",
    title: "How to Calculate Tile Quantity, Adhesive, and Grout",
    seoTitle: "How to Calculate Tile Quantity, Boxes, Adhesive & Grout | BuildCalc Pro",
    seoDescription: "Step-by-step guide to measuring floor and wall areas, applying layout waste percentages, and estimating thinset adhesive and grout.",
    category: "flooring",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Plan porcelain and ceramic tile installations accurately from room dimensions, tile size, joint width, and layout pattern.",
    sections: [
      {
        heading: "1. Choose Pattern Waste Allowance",
        paragraphs: [
          "Straight grid installations typically need 10% extra tiles for edge cuts and breakage. Diagonal 45-degree layouts need around 15%, while herringbone patterns often require 18%–20%.",
        ],
        formulaBox: {
          title: "Tile Count Formula",
          formula: "Tiles = ceil((Room Area / ((L_tile + Joint) × (W_tile + Joint))) × (1 + Waste%))",
          explanation: "Round up total boxes to whole cartons and retain 1 spare box for future repairs.",
        },
      },
    ],
    relatedCalculatorSlugs: ["tile-calculator", "floor-tile-calculator", "tile-adhesive-calculator", "grout-calculator"],
    faqs: [
      { question: "How much grout do narrow 2 mm joints use compared to 5 mm joints?", answer: "Grout consumption scales linearly with joint width and tile thickness, so 5 mm joints use 2.5× as much grout as 2 mm joints." },
    ],
  },
  {
    slug: "how-to-calculate-paint-requirements",
    title: "How to Calculate Paint Requirements for Walls and Ceilings",
    seoTitle: "How to Calculate Paint Requirements (Litres & Gallons) | BuildCalc Pro",
    seoDescription: "Calculate interior and exterior paint quantities accurately by deducting doors and windows and factoring in coat count and surface porosity.",
    category: "painting",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Avoid leftover tins or mid-wall shortages by measuring net paintable area and matching coverage rates to surface texture.",
    sections: [
      {
        heading: "1. Calculate Net Wall Area",
        paragraphs: [
          "Multiply room perimeter 2 × (Length + Width) by ceiling height, then subtract standard doors (~1.9 m² / 20 sq ft) and windows (~1.5 m² / 16 sq ft).",
        ],
        formulaBox: {
          title: "Paint Volume Formula",
          formula: "Litres = ((Net Area × Coats) / Coverage_m2_per_L) × (1 + Waste%)",
          explanation: "Standard interior emulsion averages 10 m²/L (~400 sq ft/US gal) per coat on smooth primed drywall.",
        },
      },
    ],
    relatedCalculatorSlugs: ["paint-calculator", "wall-paint-calculator", "primer-calculator", "wallpaper-calculator"],
    faqs: [
      { question: "Does painting dark walls light require more paint?", answer: "Applying a tinted primer coat first usually gives better hiding with two topcoats than applying three or four finish coats." },
    ],
  },
  {
    slug: "how-to-calculate-roof-area",
    title: "How to Calculate Roof Area From Ground Footprint and Pitch",
    seoTitle: "How to Calculate Roof Area From Footprint & Pitch | BuildCalc Pro",
    seoDescription: "Use the roof pitch multiplier formula to compute true sloped roof area, roofing squares, shingle bundles, and metal sheet quantities.",
    category: "roofing",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Never climb onto a roof to estimate materials—compute sloped roof area safely from ground dimensions, overhang, and roof pitch.",
    sections: [
      {
        heading: "1. Add Overhangs and Apply the Pitch Multiplier",
        paragraphs: [
          "Measure the exterior wall length and width, add twice the eave overhang to each, and multiply by the pitch multiplier derived from the Pythagorean theorem.",
        ],
        formulaBox: {
          title: "Roof Pitch Multiplier",
          formula: "Multiplier = √(1 + (Rise / 12)²) = 1 / cos(Angle°)",
          explanation: "A 6:12 pitch gives √(1 + 0.5²) = 1.118, meaning 11.8% more area than the flat projection.",
        },
      },
    ],
    relatedCalculatorSlugs: ["roofing-calculator", "roof-area-calculator", "roof-pitch-calculator", "shingle-calculator"],
    faqs: [
      { question: "How many bundles of shingles cover 100 sq ft?", answer: "Standard architectural asphalt shingles require 3 bundles per 100 sq ft roofing square." },
    ],
  },
  {
    slug: "how-to-calculate-steel-weight",
    title: "How to Calculate Steel Weight for Bars, Plates, Pipes, and Beams",
    seoTitle: "How to Calculate Steel Weight — Cross-Section Formulas | BuildCalc Pro",
    seoDescription: "Calculate theoretical steel weights using cross-sectional geometry and 7,850 kg/m³ carbon steel density.",
    category: "steel",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Compute accurate theoretical weights for round, square, flat, hollow pipe, plate, angle, and I-beam steel profiles.",
    sections: [
      {
        heading: "1. Fundamental Mass Formula",
        paragraphs: [
          "Every structural steel profile's weight per unit length equals its cross-sectional area in square meters multiplied by steel density (7,850 kg/m³).",
        ],
        formulaBox: {
          title: "General Steel Weight",
          formula: "Weight (kg) = Cross-Section Area (m²) × Length (m) × 7850 kg/m³",
          explanation: "For stainless steel (304/316) substitute ~7,930 kg/m³; for aluminum use ~2,700 kg/m³.",
        },
      },
    ],
    relatedCalculatorSlugs: ["steel-weight-calculator", "steel-pipe-weight-calculator", "steel-plate-weight-calculator", "beam-weight-calculator"],
    faqs: [
      { question: "How accurate are theoretical steel weights?", answer: "Theoretical weights match nominal mill weights closely; actual delivered weights may vary within standard rolling tolerances." },
    ],
  },
  {
    slug: "how-to-calculate-rebar-weight",
    title: "How to Calculate Rebar Weight (D² / 162.2 Formula Explained)",
    seoTitle: "How to Calculate Rebar Weight — D²/162.2 Derivation & Table | BuildCalc Pro",
    seoDescription: "Understand the D²/162.2 rebar unit weight formula, how to count slab grid bars, and how to allow for lap splices.",
    category: "steel",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Derive the civil engineering shortcut D²/162.2 and estimate total rebar tonnage for footings and slabs.",
    sections: [
      {
        heading: "1. Deriving D² / 162.2",
        paragraphs: [
          "Taking a circular cross-section of diameter D (in millimeters) and steel density 7,850 kg/m³, the unit weight per meter is π × (D/2000)² × 7850 = D² × 0.0061654 = D² / 162.2 kg/m.",
        ],
        formulaBox: {
          title: "Rebar Unit Weight",
          formula: "Weight per meter (kg/m) = D(mm)² / 162.2",
          explanation: "Example: Ø12 mm bar = 144 / 162.2 = 0.888 kg/m; Ø16 mm bar = 256 / 162.2 = 1.578 kg/m.",
        },
      },
    ],
    relatedCalculatorSlugs: ["rebar-weight-calculator", "rebar-calculator", "reinforcement-quantity-calculator", "rebar-length-calculator"],
    faqs: [
      { question: "Does the rebar weight calculator design structural spacing?", answer: "No—always take bar diameter, spacing, and lap lengths from structural engineering drawings." },
    ],
  },
  {
    slug: "how-to-estimate-construction-cost",
    title: "How to Estimate Construction Cost and Structure a Project Budget",
    seoTitle: "How to Estimate Construction Cost — Materials, Labour & Contingency | BuildCalc Pro",
    seoDescription: "Learn how to break down building construction costs into materials, labour, structural phases, and contingency reserves.",
    category: "general-construction",
    readTimeMinutes: 6,
    updatedDate: "2026-11-15",
    summary: "Move from rough cost-per-square-meter budgets to detailed material bills of quantities using transparent local unit prices.",
    sections: [
      {
        heading: "1. Top-Down vs Bottom-Up Estimating",
        paragraphs: [
          "Early feasibility estimates multiply total built-up area across all floors by a local cost per m² or sq ft. Once floor plans are ready, a bottom-up Bill of Quantities (BOQ) calculates exact concrete, steel, masonry, and finish materials.",
        ],
        formulaBox: {
          title: "Budget With Contingency",
          formula: "Total Budget = (Built-Up Area × Unit Rate) × (1 + Contingency%)",
          explanation: "Always keep a 10%–15% contingency reserve for site surprises and material price fluctuations.",
        },
      },
    ],
    relatedCalculatorSlugs: ["construction-cost-calculator", "house-construction-cost-calculator", "labour-cost-calculator", "construction-budget-calculator"],
    faqs: [
      { question: "Why shouldn't online calculators hardcode material prices?", answer: "Construction prices vary hugely by city, transport distance, and season—entering your local quotes yields realistic budgets." },
    ],
  },
];
