import type { DiagramDimension, DiagramType } from "@/types";

export function ToolDiagram({
  type,
  dimensions = [],
}: {
  type: DiagramType;
  dimensions?: DiagramDimension[];
}) {
  const d0 = dimensions[0]?.value ?? "L";
  const d1 = dimensions[1]?.value ?? "W";
  const d2 = dimensions[2]?.value ?? "H / T";

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-900/60">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Geometry &amp; Dimensions Diagram
        </span>
        <div className="flex flex-wrap gap-2">
          {dimensions.map((d) => (
            <span
              key={d.label}
              className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
            >
              {d.label}: {d.value}
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-center py-2">
        <svg
          viewBox="0 0 360 150"
          className="h-36 w-full max-w-md text-slate-700 dark:text-slate-300"
          role="img"
          aria-label={`Diagram for ${type}`}
        >
          {(type === "slab" || type === "footing" || type === "landscape-bed" || type === "area-shape" || type === "deck") && (
            <g>
              {/* Isometric / 3D slab */}
              <polygon
                points="60,48 250,48 300,24 110,24"
                className="fill-blue-500/15 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="2"
              />
              <polygon
                points="60,48 250,48 250,86 60,86"
                className="fill-blue-600/25 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="2"
              />
              <polygon
                points="250,48 300,24 300,62 250,86"
                className="fill-blue-700/20 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="2"
              />
              {/* Dimension labels */}
              <line x1="60" y1="106" x2="250" y2="106" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
              <text x="155" y="122" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0}
              </text>
              <text x="292" y="92" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d1}
              </text>
              <text x="26" y="72" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono">
                {d2}
              </text>
            </g>
          )}

          {(type === "column" || type === "tank" || type === "pipe") && (
            <g>
              <ellipse cx="180" cy="36" rx="52" ry="16" className="fill-blue-500/20 stroke-blue-600 dark:stroke-blue-400" strokeWidth="2" />
              <path
                d="M128,36 L128,112 A52,16 0 0,0 232,112 L232,36"
                className="fill-blue-500/10 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="2"
              />
              <ellipse cx="180" cy="112" rx="52" ry="16" className="fill-none stroke-blue-600/40 dark:stroke-blue-400/40" strokeDasharray="4 3" strokeWidth="1.5" />
              <text x="180" y="20" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0}
              </text>
              <text x="268" y="78" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono">
                {d1}
              </text>
            </g>
          )}

          {(type === "wall" || type === "retaining-wall" || type === "fence") && (
            <g>
              <rect x="65" y="30" width="210" height="86" className="fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              {/* Course lines */}
              <line x1="65" y1="52" x2="275" y2="52" className="stroke-amber-600/40" strokeWidth="1" />
              <line x1="65" y1="74" x2="275" y2="74" className="stroke-amber-600/40" strokeWidth="1" />
              <line x1="65" y1="96" x2="275" y2="96" className="stroke-amber-600/40" strokeWidth="1" />
              {/* Opening */}
              <rect x="145" y="56" width="44" height="60" className="fill-white stroke-slate-400 dark:fill-slate-900" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x="170" y="135" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0}
              </text>
              <text x="34" y="76" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d1}
              </text>
            </g>
          )}

          {type === "staircase" && (
            <g>
              <polyline
                points="60,120 60,98 95,98 95,76 130,76 130,54 165,54 165,32 215,32 215,48 80,120 60,120"
                className="fill-blue-500/20 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="2"
              />
              <text x="36" y="78" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0}
              </text>
              <text x="150" y="138" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d1}
              </text>
              <text x="275" y="75" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono">
                {d2}
              </text>
            </g>
          )}

          {type === "roof" && (
            <g>
              <polygon points="70,86 180,26 290,86" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              <rect x="90" y="86" width="180" height="36" className="fill-slate-200/60 stroke-slate-400 dark:fill-slate-800" strokeWidth="1.5" />
              <text x="180" y="138" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0} × {d1}
              </text>
              <text x="245" y="45" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[11px] font-mono">
                {d2}
              </text>
            </g>
          )}

          {(type === "tile" || type === "rebar-grid" || type === "room-paint") && (
            <g>
              <rect x="80" y="24" width="200" height="96" className="fill-emerald-500/10 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
              {[120, 160, 200, 240].map((x) => (
                <line key={x} x1={x} y1="24" x2={x} y2="120" className="stroke-emerald-600/35" strokeWidth="1" />
              ))}
              {[48, 72, 96].map((y) => (
                <line key={y} x1="80" y1={y} x2="280" y2={y} className="stroke-emerald-600/35" strokeWidth="1" />
              ))}
              <text x="180" y="138" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0}
              </text>
              <text x="42" y="75" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d1}
              </text>
            </g>
          )}

          {(type === "steel-section" || type === "beam") && (
            <g>
              {/* Cross section I-beam + Rebar icon */}
              <path
                d="M115,28 L245,28 L245,42 L190,42 L190,104 L245,104 L245,118 L115,118 L115,104 L170,104 L170,42 L115,42 Z"
                className="fill-slate-500/25 stroke-slate-600 dark:stroke-slate-300"
                strokeWidth="2"
              />
              <text x="180" y="138" textAnchor="middle" className="fill-current text-[11px] font-mono">
                {d0}
              </text>
            </g>
          )}

          {(type === "mix" || type === "cost-breakdown" || type === "circuit" || type === "slope") && (
            <g>
              <rect x="55" y="42" width="70" height="64" rx="8" className="fill-blue-500/15 stroke-blue-600" strokeWidth="2" />
              <text x="90" y="78" textAnchor="middle" className="fill-current text-xs font-semibold">
                Inputs
              </text>
              <line x1="125" y1="74" x2="155" y2="74" stroke="currentColor" strokeWidth="2" />
              <rect x="155" y="42" width="70" height="64" rx="8" className="fill-emerald-500/15 stroke-emerald-600" strokeWidth="2" />
              <text x="190" y="78" textAnchor="middle" className="fill-current text-xs font-semibold">
                Engine
              </text>
              <line x1="225" y1="74" x2="255" y2="74" stroke="currentColor" strokeWidth="2" />
              <rect x="255" y="42" width="70" height="64" rx="8" className="fill-blue-600/20 stroke-blue-600" strokeWidth="2" />
              <text x="290" y="78" textAnchor="middle" className="fill-current text-xs font-semibold">
                Output
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
