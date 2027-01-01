import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type BadgeTone = "emerald" | "cyan" | "amber" | "rose" | "slate" | "indigo";

const toneStyles: Record<BadgeTone, string> = {
  emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
  amber: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  rose: "bg-rose-500/10 text-rose-300 border-rose-500/30",
  slate: "bg-slate-500/10 text-slate-300 border-slate-500/25",
  indigo: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ tone = "slate", children, dot = false, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        toneStyles[tone],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            tone === "emerald" && "bg-emerald-400",
            tone === "cyan" && "bg-cyan-400",
            tone === "amber" && "bg-amber-400",
            tone === "rose" && "bg-rose-400",
            tone === "indigo" && "bg-indigo-400",
            tone === "slate" && "bg-slate-400"
          )}
        />
      )}
      {children}
    </span>
  );
}

