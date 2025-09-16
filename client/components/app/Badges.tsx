import { ReactNode } from "react";

export function Pill({ children, color = "slate", className = "" }: { children: ReactNode; color?: "slate" | "red" | "amber" | "emerald" | "blue" | "purple"; className?: string }) {
  const colorMap: Record<string, string> = {
    slate: "bg-secondary/60 text-foreground border border-border/60",
    red: "bg-red-500/15 text-red-300 border border-red-500/30",
    amber: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
    emerald: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
    blue: "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30",
    purple: "bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30",
  };
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${colorMap[color]} ${className}`}>
      {children}
    </span>
  );
}

export function SeverityBadge({ level }: { level: "Low" | "Medium" | "High" | "Critical" }) {
  const styles: Record<string, string> = {
    Low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    High: "bg-red-500/15 text-red-300 border-red-500/30",
    Critical: "bg-red-600/20 text-red-300 border-red-600/40",
  };
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${styles[level]}`}>
      {level}
    </span>
  );
}
