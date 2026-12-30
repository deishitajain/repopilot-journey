import { Link, useLocation } from "@tanstack/react-router";
import { useAnalysisContext } from "@/lib/analysis-context";
import {
  Compass,
  GitFork,
  BookOpen,
  TrendingUp,
  Download,
  Settings,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface NavGroup {
  label?: string;
  items: {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Repository Hub",
        href: "/dashboard",
        icon: Compass,
      },
    ],
  },
  {
    label: "Code Intelligence",
    items: [
      {
        title: "Architecture Map",
        href: "/dashboard/architecture",
        icon: GitFork,
      },
      {
        title: "Learning Path",
        href: "/dashboard/learning-path",
        icon: BookOpen,
      },
      {
        title: "Progress Tracker",
        href: "/dashboard/progress",
        icon: TrendingUp,
      },
    ],
  },
  {
    label: "Workspace & Tools",
    items: [
      {
        title: "Exports & Artifacts",
        href: "/dashboard/exports",
        icon: Download,
      },
      {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];

export function DashboardSidebar() {
  const location = useLocation();
  const { analysis } = useAnalysisContext();
  const repoSlug = analysis ? `${analysis.repository.owner}/${analysis.repository.name}` : "—";

  return (
    <aside className="w-full shrink-0 border-b md:w-64 md:border-b-0 md:border-r border-border/40 bg-background/60 backdrop-blur-xl flex flex-col justify-between">
      <div className="p-4 space-y-6">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="h-8 w-8 rounded-lg bg-primary/10 border border-white/10 flex items-center justify-center text-cyan">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">RepoPilot</h2>
            <p className="text-xs text-muted-foreground">Learning guide</p>
          </div>
        </div>

        <nav className="space-y-5">
          {navGroups.map((group, idx) => (
            <div key={group.label || idx} className="space-y-1.5">
              {group.label && (
                <h3 className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {group.label}
                </h3>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    item.href === "/dashboard"
                      ? location.pathname === "/dashboard" || location.pathname === "/dashboard/"
                      : location.pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={cn(
                        "group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors relative",
                        isActive
                          ? "bg-white/[0.07] text-foreground font-semibold"
                          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon
                          className={cn(
                            "h-4 w-4 transition-colors",
                            isActive
                              ? "text-cyan"
                              : "text-muted-foreground group-hover:text-foreground",
                          )}
                        />
                        <span>{item.title}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.badge && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0 h-4 border-border/40 font-normal"
                          >
                            {item.badge}
                          </Badge>
                        )}
                        {isActive && <ChevronRight className="h-3.5 w-3.5 text-cyan" />}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-border/40">
        <div className="rounded-lg bg-accent/30 p-3 border border-border/30">
          <p className="text-xs font-medium text-foreground">Active Repository</p>
          <p className="text-xs text-muted-foreground truncate mt-0.5 font-mono">{repoSlug}</p>
          <Link to="/" className="mt-2 inline-block text-xs text-cyan hover:underline">
            Choose another
          </Link>
        </div>
      </div>
    </aside>
  );
}
