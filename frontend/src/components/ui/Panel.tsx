import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface PanelProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Panel({ title, subtitle, action, children, className, bodyClassName }: PanelProps) {
  return (
    <section
      className={cn(
        "rounded-xl border border-slate-800/80 bg-[#0d1117]/95 shadow-sm shadow-black/40",
        className
      )}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
          <div>
            {title && <h2 className="text-sm font-semibold tracking-tight text-slate-100">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

