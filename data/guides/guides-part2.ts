import type { EducationalGuide } from "@/types";

export const GUIDES_PART2: EducationalGuide[] = [
  {
    slug: "how-to-calculate-staircase-dimensions",
    title: "How to Calculate Staircase Dimensions (Rise, Run & Stringer Length)",
    seoTitle: "How to Calculate Staircase Rise, Run & Stringers | BuildCalc Pro",
    seoDescription: "Calculate equal stair riser heights, tread counts, total horizontal run, stringer length, and ergonomic comfort ratios.",
    category: "general-construction",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Design comfortable, uniform stair flights from finished floor-to-floor height using Blondel's ergonomic guideline.",
    sections: [
      {
        heading: "1. Determine Risers and Equalize Height",
        paragraphs: [
          "Measure the vertical distance from the lower finished floor to the upper finished floor (total rise). Divide by a comfortable target riser (~175 mm / 7 in) and round to the nearest whole integer so every step has identical height.",
        ],
        formulaBox: {
          title: "Riser & Stringer Geometry",
          formula: "Riser = Total Rise / N_risers; Stringer = √(Total Rise² + Total Run²)",
          explanation: "Number of treads equals N_risers − 1 because the upper landing forms the final step.",
        },
      },
    ],
    relatedCalculatorSlugs: ["staircase-calculator", "stair-rise-and-run-calculator", "concrete-staircase-calculator"],
    faqs: [
      { question: "What is the 2R + T rule?", answer: "Blondel's ergonomic rule checks that (2 × Riser + Tread) falls roughly between 600 and 650 mm (24–25.5 inches)." },
    ],
  },
  {
    slug: "how-to-calculate-gravel-quantity",
    title: "How to Calculate Gravel Quantity for Driveways, Patios, and Drains",
    seoTitle: "How to Calculate Gravel Quantity in Cubic Yards & Tons | BuildCalc Pro",
    seoDescription: "Calculate crushed stone and gravel volume, compaction allowance, and delivery tonnage for driveways, paver bases, and French drains.",
    category: "landscaping",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Determine exact gravel cubic yards and tons while accounting for vibratory compaction and sub-base depth.",
    sections: [
      {
        heading: "1. Account for Compaction",
        paragraphs: [
          "Crushed stone compacts by 10%–15% under a plate compactor or roller. Always add that compaction factor on top of your finished compacted depth measurement.",
        ],
        formulaBox: {
          title: "Gravel Tonnage",
          formula: "Tons = Length(m) × Width(m) × Depth(m) × (1 + Compaction%) × 1.55 t/m³",
          explanation: "Crushed limestone or granite typically weighs ~1,500–1,600 kg/m³.",
        },
      },
    ],
    relatedCalculatorSlugs: ["gravel-calculator", "gravel-driveway-calculator", "stone-calculator", "paver-calculator"],
    faqs: [
      { question: "How deep should a gravel sub-base be under patio pavers?", answer: "Pedestrian patios usually need 100 mm (4 inches) of compacted crushed stone base." },
    ],
  },
  {
    slug: "how-to-calculate-retaining-wall-material",
    title: "How to Calculate Retaining Wall Blocks and Drainage Backfill",
    seoTitle: "How to Calculate Retaining Wall Blocks & Gravel Backfill | BuildCalc Pro",
    seoDescription: "Estimate segmental retaining wall blocks, cap units, levelling base stone, and drainage gravel behind the wall.",
    category: "landscaping",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Plan landscape retaining walls with accurate block counts, cap stones, and crucial hydrostatic drainage gravel.",
    sections: [
      {
        heading: "1. Blocks, Caps, and Drainage Zone",
        paragraphs: [
          "Retaining wall failures are usually caused by water pressure behind the wall, not block strength. Include a minimum 300 mm (12 in) clean crushed gravel drainage zone and perforated drain pipe behind the wall.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["retaining-wall-calculator", "paver-calculator", "gravel-calculator"],
    faqs: [
      { question: "Do tall retaining walls need structural engineering?", answer: "Yes—walls over ~1.0–1.2 m (3–4 ft) or carrying sloped soil or vehicles typically require engineering design and geogrid." },
    ],
  },
  {
    slug: "how-to-calculate-flooring-area",
    title: "How to Calculate Flooring Area for Rooms and Multi-Zone Spaces",
    seoTitle: "How to Calculate Flooring Area (Square Feet & m²) | BuildCalc Pro",
    seoDescription: "Measure rectangular and L-shaped rooms accurately, deduct fixed islands, and calculate hardwood, laminate, vinyl, or carpet cartons.",
    category: "flooring",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Measure floor areas cleanly in metric or imperial units and convert square footage into flooring cartons and underlayment.",
    sections: [
      {
        heading: "1. Breaking Down Irregular Rooms",
        paragraphs: [
          "Divide L-shaped rooms or hallways into non-overlapping rectangles, compute Length × Width for each zone, and sum them before applying your 10% cutting waste factor.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["room-area-calculator", "hardwood-flooring-calculator", "laminate-flooring-calculator", "square-footage-calculator"],
    faqs: [
      { question: "Should I include closets in flooring area?", answer: "Yes—measure inside closets separately and add their square footage if they receive the same flooring." },
    ],
  },
  {
    slug: "how-to-calculate-water-tank-capacity",
    title: "How to Calculate Water Tank Capacity in Litres and Gallons",
    seoTitle: "How to Calculate Water Tank Capacity (Cylindrical & Rectangular) | BuildCalc Pro",
    seoDescription: "Compute water storage volume in litres, US/UK gallons, and structural dead weight for cylindrical and rectangular tanks.",
    category: "plumbing",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Size domestic rainwater or potable water tanks and verify roof/platform supporting loads.",
    sections: [
      {
        heading: "1. Volume and Structural Weight",
        paragraphs: [
          "Every 1,000 litres (1 m³) of stored water weighs 1,000 kg (1 metric ton / 2,205 lb). Roof slabs and elevated tank stands must be structurally engineered for full water load.",
        ],
        formulaBox: {
          title: "Vertical Cylinder Tank",
          formula: "Litres = π × (Diameter(m) / 2)² × Height(m) × 1000",
          explanation: "Divide litres by 3.78541 for US gallons or 4.54609 for UK imperial gallons.",
        },
      },
    ],
    relatedCalculatorSlugs: ["water-tank-calculator", "water-tank-volume-calculator", "water-consumption-calculator"],
    faqs: [
      { question: "Why shouldn't tank capacity be calculated at 100% external dimensions?", answer: "Always measure internal dimensions and allow ~5%–10% freeboard below the overflow pipe." },
    ],
  },
  {
    slug: "how-to-calculate-voltage-drop",
    title: "How to Calculate Voltage Drop in Electrical Cable Runs",
    seoTitle: "How to Calculate Voltage Drop (Single & Three-Phase) | BuildCalc Pro",
    seoDescription: "Learn the resistive voltage drop formula for copper and aluminum conductors and understand branch-circuit 3% guidelines.",
    category: "electrical",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Estimate voltage loss across long wire runs and verify whether upsizing conductor gauge is needed for preliminary planning.",
    sections: [
      {
        heading: "1. Round-Trip Resistance",
        paragraphs: [
          "In a single-phase circuit, current travels out on the hot conductor and returns on the neutral, so total resistance is 2 × One-Way Length × Resistance per unit length.",
        ],
        formulaBox: {
          title: "Voltage Drop Formulas",
          formula: "1-Phase: Vd = 2 × I × R_oneway | 3-Phase: Vd = √3 × I × R_oneway",
          explanation: "Divide Vd by supply voltage and multiply by 100 to obtain percentage voltage drop.",
        },
      },
    ],
    relatedCalculatorSlugs: ["voltage-drop-calculator", "electrical-wire-size-calculator", "cable-length-calculator"],
    faqs: [
      { question: "Does this replace licensed electrical engineering?", answer: "No—use these tools for preliminary estimation only; final installations require code-compliant ampacity, derating, and breaker coordination." },
    ],
  },
  {
    slug: "how-to-calculate-pipe-volume",
    title: "How to Calculate Pipe Volume and Internal Fluid Capacity",
    seoTitle: "How to Calculate Pipe Volume in Litres & Gallons | BuildCalc Pro",
    seoDescription: "Compute water or fluid volume inside pipes using actual inner diameter (ID) and run length for flushing, dosing, or heating loops.",
    category: "plumbing",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Calculate internal pipe capacity using actual bore inner diameter rather than nominal pipe trade size.",
    sections: [
      {
        heading: "1. Inner Diameter Matters",
        paragraphs: [
          "Nominal pipe sizes (e.g., 1-inch Schedule 40 vs Schedule 80) do not equal the internal bore diameter. Always look up actual ID in millimeters or inches before computing πr²L.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["pipe-volume-calculator", "pipe-size-calculator", "water-flow-rate-calculator"],
    faqs: [
      { question: "How many litres are in 10 meters of 25 mm ID pipe?", answer: "π × (0.0125)² × 10 × 1000 = 4.91 litres." },
    ],
  },
  {
    slug: "how-to-calculate-house-construction-materials",
    title: "How to Calculate House Construction Materials From Floor Plans",
    seoTitle: "How to Calculate House Construction Materials (Complete BOQ Guide) | BuildCalc Pro",
    seoDescription: "Step-by-step workflow to estimate concrete, cement, sand, aggregate, bricks, steel, tiles, paint, and roofing for a residential house.",
    category: "general-construction",
    readTimeMinutes: 6,
    updatedDate: "2026-11-15",
    summary: "Combine foundation, slab, wall, flooring, painting, and roof takeoffs into a complete project Bill of Quantities.",
    sections: [
      {
        heading: "1. Break the House Into Structural & Finish Packages",
        paragraphs: [
          "Rather than guessing lump sums, divide a house into six measurable packages: (1) Substructure & Foundation concrete, (2) Superstructure slabs/columns/beams, (3) Masonry walls minus openings, (4) Reinforcement steel allowance, (5) Flooring & Painting finishes, and (6) Roofing.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["house-construction-cost-calculator", "project-quantity-estimator", "concrete-calculator", "brick-calculator"],
    faqs: [
      { question: "Can I save and compare house estimates locally?", answer: "Yes—our Project Estimator workspace saves multiple building estimates in your browser's localStorage and exports PDF/CSV." },
    ],
  },
  {
    slug: "common-construction-measurement-units",
    title: "Common Construction Measurement Units & Conversion Reference",
    seoTitle: "Common Construction Measurement Units & Conversion Chart | BuildCalc Pro",
    seoDescription: "Reference guide for converting feet, inches, meters, millimeters, square feet, square meters, cubic yards, and cubic meters on site.",
    category: "general-construction",
    readTimeMinutes: 4,
    updatedDate: "2026-11-15",
    summary: "Quickly convert between metric (SI) and US imperial construction units without rounding mistakes.",
    sections: [
      {
        heading: "1. Key Exact Conversion Factors",
        paragraphs: [
          "1 inch = 25.4 mm; 1 foot = 0.3048 m; 1 m² = 10.7639 sq ft; 1 cubic yard = 27 cu ft = 0.76455 m³; 1 m³ = 1.30795 cubic yards = 1,000 litres.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["unit-conversion-calculator", "measurement-conversion-calculator", "square-footage-calculator", "cubic-yard-calculator"],
    faqs: [
      { question: "Why do US and UK gallons differ?", answer: "A US liquid gallon is 3.78541 litres, whereas a UK Imperial gallon is 4.54609 litres (~20% larger)." },
    ],
  },
  {
    slug: "construction-material-estimation-guide",
    title: "Construction Material Estimation Guide: Waste Factors & Best Practices",
    seoTitle: "Construction Material Estimation Guide — Waste Factors & Accuracy | BuildCalc Pro",
    seoDescription: "Master material takeoffs with realistic waste percentages, unit consistency checks, and transparent density assumptions.",
    category: "general-construction",
    readTimeMinutes: 5,
    updatedDate: "2026-11-15",
    summary: "Avoid costly mid-project shortages and excess surplus by applying disciplined takeoff checklists across every trade.",
    sections: [
      {
        heading: "1. Standard Trade Waste Allowances",
        paragraphs: [
          "Typical planning allowances: Concrete 5%–10%, Clay Bricks 5%, Ceramic Tiles 10%–18% (depending on pattern), Paint 5%, Asphalt Shingles 10%–15%, and Landscape Mulch/Topsoil 10%.",
        ],
      },
    ],
    relatedCalculatorSlugs: ["construction-waste-calculator", "concrete-waste-calculator", "flooring-waste-calculator", "roofing-waste-calculator"],
    faqs: [
      { question: "Should I apply waste before or after deducting door/window openings?", answer: "Always deduct openings first to get net area/volume, then apply the waste percentage to the net quantity." },
    ],
  },
];
