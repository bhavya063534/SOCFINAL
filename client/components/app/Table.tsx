import { ReactNode } from "react";

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      <table className="min-w-full divide-y divide-border/60 bg-card/60 text-sm">
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="bg-secondary/40 text-muted-foreground">{children}</thead>;
}

export function TR({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <tr className={`hover:bg-secondary/30 ${className}`}>{children}</tr>;
}

export function TH({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <th className={`px-4 py-2 text-left font-semibold ${className}`}>{children}</th>;
}

export function TD({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <td className={`px-4 py-2 ${className}`}>{children}</td>;
}
