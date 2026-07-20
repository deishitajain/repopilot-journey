import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Compass,
  Download,
  LayoutDashboard,
  Network,
  Settings,
  TrendingUp,
} from "lucide-react";
import { BrandMark } from "./brand-mark";

const NAV: Array<{ to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }> = [
  { to: "/dashboard", label: "System overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/learning-path", label: "Learning journey", icon: Compass },
  { to: "/dashboard/architecture", label: "Architecture map", icon: Network },
  { to: "/dashboard/progress", label: "Knowledge coverage", icon: TrendingUp },
  { to: "/dashboard/exports", label: "Exports", icon: Download },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <>
      {/* Mobile top nav */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/5 bg-sidebar/80 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="flex shrink-0 items-center gap-2">
          <BrandMark className="h-6 w-6" />
          <span className="text-[15px] font-semibold tracking-tight">RepoPilot</span>
        </div>
        <nav
          aria-label="Sections"
          className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1"
          style={{ scrollbarWidth: "none" }}
        >
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to as "/dashboard"}
                className={[
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors",
                  active
                    ? "bg-white/[0.08] text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                ].join(" ")}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <aside className="hidden w-60 shrink-0 border-r border-white/5 bg-sidebar/60 backdrop-blur-xl md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <BrandMark className="h-6 w-6" />
        <span className="text-[15px] font-semibold tracking-tight">RepoPilot</span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {NAV.map((item) => {
          const active = item.exact
            ? pathname === item.to
            : pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to as "/dashboard"}
              className={[
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-white/[0.06] text-foreground"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
              ].join(" ")}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {active && (
                <span
                  aria-hidden
                  className="ml-auto h-1 w-1 rounded-full"
                  style={{ background: "var(--gradient-accent)" }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/5 p-4">
        <Link
          to="/read"
          className="flex items-center gap-3 rounded-lg border border-white/10 bg-card/60 px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-white/[0.06]"
        >
          <BookOpen className="h-4 w-4 text-violet" />
          Start reading mode
        </Link>
      </div>
      </aside>
    </>
  );
}