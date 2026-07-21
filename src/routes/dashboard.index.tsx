import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, Code2, ExternalLink, Play, CheckCircle2, FileCode2, Layers, GitFork, Compass } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardIndexComponent,
});

function DashboardIndexComponent() {
  const { repoData } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  const { repository, metrics, architecture, systemOverview, entryPoints, executionFlow, concepts, learningPath, overview } = repoData;

  const repoName = repository?.name || "facebook/react";
  const repoDesc = repository?.description || overview?.summary || "The library for web and native user interfaces. Analyzed and mapped into an architectural learning path.";

  return (
    <div className="space-y-12 pb-16 text-foreground">
      {/* Top Banner / Navigation header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="font-mono text-xs border-primary/30 text-primary">
              OVERVIEW
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-mono">{repoName}</h1>
          <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
            An architectural walk-through, prepared for you.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/learning-path">
              <span>Continue reading</span>
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/dashboard/architecture">
              <span>Open architecture</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Repo Header Card */}
      <Card className="bg-card/40 border-border/50 backdrop-blur-md">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-xs font-mono text-muted-foreground">main</div>
              <h2 className="text-2xl font-bold font-mono">{repoName}</h2>
              <p className="text-xs text-muted-foreground max-w-xl">{repoDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 pt-4 border-t border-border/30 text-center md:text-left">
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Stars</div>
              <div className="text-base font-bold font-mono mt-0.5">{repository?.stars || "228k"}</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Language</div>
              <div className="text-base font-bold font-mono mt-0.5">JavaScript</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Framework</div>
              <div className="text-base font-bold font-mono mt-0.5">React 19</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Difficulty</div>
              <div className="text-base font-bold font-mono mt-0.5">{metrics?.difficulty || "Advanced"}</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Est. Learning</div>
              <div className="text-base font-bold font-mono mt-0.5">{metrics?.learningTime || "14h 20m"}</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Health Score</div>
              <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">92/100</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 01 SYSTEM OVERVIEW */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">01</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">SYSTEM OVERVIEW</h2>
        </div>
        <Card className="bg-card/30 border-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-mono">{repoName}</CardTitle>
            <CardDescription className="text-xs">
              Learning journey: A navigable mental model of this codebase—understand systems, not files.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-muted-foreground leading-relaxed">
            <div className="p-4 rounded-lg bg-accent/20 border border-border/30">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Repository Purpose</h3>
              <p>
                {systemOverview?.description || architecture?.overview || "React is a runtime for building user interfaces from small, composable units of state and rendering. Its boundary is deliberately narrow: it owns the reconciliation of a declarative UI tree and delegates rendering to host platforms."}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 02 EXECUTIVE SUMMARY */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">02</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">EXECUTIVE SUMMARY</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <CardTitle className="text-[11px] font-mono uppercase text-muted-foreground">Main Architecture</CardTitle>
              <p className="text-xs font-semibold text-foreground mt-1">
                {systemOverview?.architectureType || "Monorepo package-per-renderer with a shared reconciler"}
              </p>
            </CardHeader>
          </Card>
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <CardTitle className="text-[11px] font-mono uppercase text-muted-foreground">Execution Model</CardTitle>
              <p className="text-xs font-semibold text-foreground mt-1">
                Cooperative work loop with prioritized units of work (Fibers)
              </p>
            </CardHeader>
          </Card>
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <CardTitle className="text-[11px] font-mono uppercase text-muted-foreground">Primary Technologies</CardTitle>
              <p className="text-xs font-semibold text-foreground mt-1">
                JavaScript / TypeScript Flow / Rollup
              </p>
            </CardHeader>
          </Card>
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <CardTitle className="text-[11px] font-mono uppercase text-muted-foreground">Boundaries</CardTitle>
              <p className="text-xs font-semibold text-foreground mt-1">
                React Reconciler → Renderer(s) → Host platform
              </p>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* 03 EXECUTION FLOW */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">03</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">EXECUTION FLOW</h2>
        </div>
        <Card className="bg-card/30 border-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">How a single update travels through the system</CardTitle>
          </CardHeader>
          <CardContent>
            {executionFlow && executionFlow.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 pt-2">
                {executionFlow.map((step) => (
                  <div key={step.step} className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                    <div className="font-mono text-primary font-bold">0{step.step} {step.title}</div>
                    <p className="text-[11px] text-muted-foreground leading-normal">{step.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                  <div className="font-mono text-primary font-bold">01 Trigger</div>
                  <p className="text-[11px] text-muted-foreground">User interaction, setState, or scheduled effect requests an update on a Fiber root.</p>
                </div>
                <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                  <div className="font-mono text-primary font-bold">02 Scheduler</div>
                  <p className="text-[11px] text-muted-foreground">Assigns priority lane and queues work callback.</p>
                </div>
                <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                  <div className="font-mono text-primary font-bold">03 Reconciler</div>
                  <p className="text-[11px] text-muted-foreground">Walks Fiber tree, computes diffs, and builds effect list.</p>
                </div>
                <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                  <div className="font-mono text-primary font-bold">04 Commit</div>
                  <p className="text-[11px] text-muted-foreground">Flushes effects synchronously to renderer host.</p>
                </div>
                <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                  <div className="font-mono text-primary font-bold">05 Renderer</div>
                  <p className="text-[11px] text-muted-foreground">Mutates actual DOM or native view hierarchy.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* 04 ARCHITECTURE OVERVIEW */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">04</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">ARCHITECTURE OVERVIEW</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <Badge variant="secondary" className="w-fit text-[10px] font-mono mb-1">packages/react</Badge>
              <CardTitle className="text-sm font-semibold">Public API</CardTitle>
              <CardDescription className="text-xs">Component types, hooks, and JSX runtime—the stable surface user code depends on.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <Badge variant="secondary" className="w-fit text-[10px] font-mono mb-1">packages/react-reconciler</Badge>
              <CardTitle className="text-sm font-semibold">Reconciler</CardTitle>
              <CardDescription className="text-xs">The Fiber tree, work loop, and commit phases. Platform-agnostic core.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4">
              <Badge variant="secondary" className="w-fit text-[10px] font-mono mb-1">packages/scheduler</Badge>
              <CardTitle className="text-sm font-semibold">Scheduler</CardTitle>
              <CardDescription className="text-xs">Priority lanes and cooperative time slicing for units of work.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* 05 ENTRY POINTS */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">05</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">ENTRY POINTS</h2>
        </div>
        <Card className="bg-card/30 border-border/40">
          <CardContent className="p-0">
            <div className="divide-y divide-border/30 text-xs">
              {(entryPoints?.length ? entryPoints : architecture?.keyEntryPoints || []).map((ep, i) => (
                <div key={i} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-mono text-primary font-semibold">{ep.path}</span>
                  <span className="text-muted-foreground text-[11px]">{ep.description}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 06 LEARNING JOURNEY */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">06</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">LEARNING JOURNEY</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {learningPath.slice(0, 3).map((step, idx) => (
            <Card key={step.id || idx} className="bg-card/30 border-border/40 flex flex-col justify-between">
              <CardHeader className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-primary font-bold">0{idx + 1}</span>
                  <Badge variant="outline" className="text-[10px] font-mono">{step.modulePath || "Core"}</Badge>
                </div>
                <CardTitle className="text-sm font-semibold">{step.title}</CardTitle>
                <CardDescription className="text-xs mt-1">{step.description}</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <Button size="sm" variant="ghost" className="w-full justify-between text-xs p-0 text-primary hover:bg-transparent" asChild>
                  <Link to="/dashboard/learning-path">
                    <span>Start learning</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 07 CORE CONCEPTS */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-primary">07</span>
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">CORE CONCEPTS</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {(concepts.length ? concepts : [
            { name: "Fiber", description: "The unit of work node in the internal tree representing a component instance." },
            { name: "Work loop", description: "Cooperative loop that yields to the browser between units so rendering never blocks." },
            { name: "Lanes", description: "Priority buckets used by the scheduler to decide which pending updates get committed first." },
            { name: "Reconciliation", description: "The diffing algorithm that turns a new element tree into a set of effects." },
            { name: "Renderer boundary", description: "The pluggable seam where the reconciler hands off effects to a host platform." },
            { name: "Hooks dispatcher", description: "Per-render indirection that routes hook calls to the correct implementation." },
          ]).map((concept, idx) => (
            <Card key={idx} className="bg-card/30 border-border/40 p-3.5 space-y-1">
              <h3 className="text-xs font-bold font-mono text-foreground">{concept.name}</h3>
              <p className="text-[11px] text-muted-foreground leading-normal">{concept.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
