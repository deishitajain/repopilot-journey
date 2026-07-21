import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { TrendingUp, BookOpen, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

  const concepts = repoData.concepts || [];
  const learningSteps = repoData.learningPath || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              {repoData.repository?.name || "Repository"}
            </Badge>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              Active Tracking
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Progress & Concepts</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Key architectural concepts and curriculum progress for this codebase.
          </p>
        </div>

        <Button size="sm" className="gap-2 text-xs" asChild>
          <Link to="/dashboard/learning-path">
            <span>Continue Learning</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card/40 border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Learning Steps</CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{learningSteps.length}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Walkthrough modules generated</p>
          </CardContent>
        </Card>

        <Card className="bg-card/40 border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-medium text-muted-foreground">Architectural Concepts</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{concepts.length}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Core patterns identified</p>
          </CardContent>
        </Card>
      </div>

      {/* Key Concepts List */}
      <Card className="bg-card/40 border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Identified Concepts & System Patterns</CardTitle>
          <CardDescription className="text-xs">
            Core technical topics required to understand this repository.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {concepts.length === 0 ? (
            <p className="text-xs text-muted-foreground">No concepts parsed yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {concepts.map((concept, idx) => (
                <div key={concept.id || idx} className="p-3.5 rounded-lg bg-accent/20 border border-border/30 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      {concept.name}
                    </span>
                    {concept.category && (
                      <Badge variant="outline" className="text-[10px]">
                        {concept.category}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pl-5">
                    {concept.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
