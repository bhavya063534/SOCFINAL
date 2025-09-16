import { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-border/60 bg-card/70 shadow-[inset_0_1px_0_0_hsla(0,0%,100%,0.02),0_2px_12px_-2px_rgba(0,0,0,0.5)] ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, action, className = "" }: { title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between px-4 py-3 border-b border-border/60 ${className}`}>
      <div className="text-sm font-semibold tracking-wide text-foreground/90">{title}</div>
      {action}
    </div>
  );
}

export function CardBody({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}
