import { ReactNode } from "react";

export function StatCard({ label, value, icon, accent = "" }: { label: string; value: ReactNode; icon?: ReactNode; accent?: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-4 shadow-[inset_0_1px_0_0_hsla(0,0%,100%,0.02),0_2px_12px_-2px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        {icon}
      </div>
      <div className={`mt-2 text-2xl font-extrabold tracking-tight ${accent}`}>{value}</div>
    </div>
  );
}
