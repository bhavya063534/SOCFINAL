import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/use-auth";

export default function TopNav() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 text-background shadow-[0_0_0_2px_hsl(var(--border))]">
            <img src="/image.png" alt="Logo" className="h-6 w-6 object-contain opacity-90" />
          </span>
          <div className="leading-tight">
            <div className="text-foreground font-semibold">SOC Dashboard</div>
            <div className="text-muted-foreground text-xs">Talakunchi Security Command Center</div>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-lg bg-secondary/60 border border-border px-3 py-1.5 text-sm text-foreground">
            <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="opacity-80">SLA Alerts:</span>
            <span className="font-semibold">12</span>
          </div>
          
          {user ? (
            <div className="flex items-center gap-3 rounded-full bg-card border border-border px-2 py-1">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500" />
              <div className="hidden sm:block">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="text-xs text-muted-foreground -mt-0.5">{user.role}</div>
              </div>
              <button onClick={() => logout()} className="ml-3 text-sm text-cyan-300">Sign out</button>
            </div>
          ) : (
            <Link to="/login" className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
