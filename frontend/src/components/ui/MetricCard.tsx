import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  accent?: string;
}

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent = "text-cyan-400",
}: MetricCardProps) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0d1117] p-4 transition-colors hover:border-slate-700">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70">
          <Icon className={`h-4 w-4 ${accent}`} />
        </div>
      </div>
      <div className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-50">
        {value}
      </div>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

