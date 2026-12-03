"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const BANNER_AD_SRC =
  "//juvenilechoice.com/bfX.V/sfd/GWlm0/YhWtct/heVm/9du/Z/UDlpk/PBTTcI2aOADKcN4ONhjwE/tjNDzbYm4GN/z/gp2eNbQY";

const SIDEBAR_AD_SRC =
  "//juvenilechoice.com/bJXqV/sId.G/lT0/YUWJcY/me/mD9quAZ-UllMk/PwTKcM2jOrDuco4SNRDHUwt/NHzdYY4SN/zkgA0DODQY";

type HilltopScriptElement = HTMLScriptElement & {
  settings?: Record<string, unknown>;
};

export function AdSlot({
  label = "Advertisement",
  variant = "banner",
}: {
  label?: string;
  variant?: "banner" | "sidebar" | "inline";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const heightClass =
    variant === "sidebar" ? "min-h-[250px]" : variant === "inline" ? "min-h-[100px]" : "min-h-[90px]";

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Avoid loading hidden responsive slots (e.g. desktop-only sidebar on mobile)
    if (el.getClientRects().length === 0) return;

    el.innerHTML = "";
    const script = document.createElement("script") as HilltopScriptElement;
    script.settings = {};
    script.src = variant === "sidebar" ? SIDEBAR_AD_SRC : BANNER_AD_SRC;
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";

    el.appendChild(script);

    return () => {
      el.innerHTML = "";
    };
  }, [variant, pathname]);

  return (
    <aside
      data-ad-slot={variant}
      aria-label={label}
      className={`no-print flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-center dark:border-slate-700/80 dark:bg-slate-800/40 ${heightClass}`}
    >
      <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {label}
      </span>
      <div ref={containerRef} className="flex w-full items-center justify-center" />
    </aside>
  );
}
