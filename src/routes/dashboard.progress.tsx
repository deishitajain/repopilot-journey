import { createFileRoute, Navigate } from "@tanstack/react-router";
import { TrendingUp, Clock, BookOpen, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/progress")({
  component: DashboardProgressComponent,
});

function DashboardProgressComponent() {
  const { repoData } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-2xl font-bold tracking-tight">Your understanding, at a glance</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          A quiet, honest view—no streaks, no confetti.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/30 border-border/40">
          <CardHeader className="pb-1">
            <CardTitle className="text-3xl font-bold font-mono text-primary">34%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs font-semibold uppercase font-mono text-muted-foreground">OVERALL</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">of learning path completed</p>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/40">
          <CardHeader className="pb-1">
            <CardTitle className="text-3xl font-bold font-mono text-foreground">12 / 34</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs font-semibold uppercase font-mono text-muted-foreground">FILES COMPLETED</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">across core modules</p>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/40">
          <CardHeader className="pb-1">
            <CardTitle className="text-3xl font-bold font-mono text-foreground">6.4h</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs font-semibold uppercase font-mono text-muted-foreground">HOURS STUDIED</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">last 14 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Concept Mastery Grid */}
      <Card className="bg-card/30 border-border/40">
        <CardHeader>
          <CardTitle className="text-sm font-semibold font-mono">Concept mastery</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-lg bg-accent/20 border border-border/30 flex justify-between items-center">
              <span>Component model</span>
              <span className="font-mono font-bold text-emerald-400">92%</span>
            </div>
            <div className="p-3 rounded-lg bg-accent/20 border border-border/30 flex justify-between items-center">
              <span>Hooks & effects</span>
              <span className="font-mono font-bold text-emerald-400">70%</span>
            </div>
            <div className="p-3 rounded-lg bg-accent/20 border border-border/30 flex justify-between items-center">
              <span>Reconciliation</span>
              <span className="font-mono font-bold text-amber-400">40%</span>
            </div>
            <div className="p-3 rounded-lg bg-accent/20 border border-border/30 flex justify-between items-center">
              <span>Concurrent rendering</span>
              <span className="font-mono font-bold text-amber-400">22%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
