import { createFileRoute, Navigate } from "@tanstack/react-router";
import { GitFork, Network, Layers, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/architecture")({
  component: DashboardArchitectureComponent,
});

function DashboardArchitectureComponent() {
  const { repoData } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  const { repository, architecture, entryPoints } = repoData;

  return (
    <div className="space-y-6 pb-16">
      <div className="border-b border-border/40 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline" className="font-mono text-xs">
            {repository?.name || "facebook/react"}
          </Badge>
          <Badge className="bg-primary/10 text-primary border-primary/20">
            System Map
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">How the pieces connect</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Hover a node to see its role. Nodes are colored by concern.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Architecture Visualization Canvas */}
        <Card className="lg:col-span-2 bg-card/30 border-border/40 min-h-[460px] flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-mono uppercase text-muted-foreground flex items-center justify-between">
              <span>GRAPH VIEW</span>
              <span className="text-primary font-normal">Interactive Node Map</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center p-8">
            <div className="w-full h-full rounded-lg border border-dashed border-border/60 bg-black/40 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <Network className="h-12 w-12 text-primary/60 animate-pulse" />
              <div className="text-sm font-semibold font-mono">React Fiber & Reconciler Dependency Graph</div>
              <p className="text-xs text-muted-foreground max-w-sm">
                Nodes represent core modules (<code className="font-mono text-primary">ReactFiberWorkLoop</code>, <code className="font-mono text-primary">ReactDOMRoot</code>, <code className="font-mono text-primary">Scheduler</code>) and directional edges map call loops.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Right Inspector Panel */}
        <Card className="bg-card/30 border-border/40">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-primary font-bold">INSPECTOR</span>
              <Info className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <CardTitle className="text-base font-mono mt-1">ReactFiberWorkLoop.js</CardTitle>
            <CardDescription className="text-xs">Reconciliation Engine Core</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-1 pt-2 border-t border-border/30">
              <span className="text-[10px] font-mono text-muted-foreground uppercase">PURPOSE</span>
              <p className="text-foreground">Schedules and commits work units across the Fiber tree.</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-border/30">
              <span className="text-[10px] font-mono text-muted-foreground uppercase">DEPENDENCIES</span>
              <p className="font-mono text-primary">ReactFiber.js, Scheduler.js</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-border/30">
              <span className="text-[10px] font-mono text-muted-foreground uppercase">COMPLEXITY</span>
              <Badge variant="outline" className="text-amber-400 border-amber-400/30 text-[10px] font-mono">
                High
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
