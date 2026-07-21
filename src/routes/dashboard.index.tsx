import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { GitFork, BookOpen, TrendingUp, ArrowRight, Code2, FileCode2, Cpu, ExternalLink } from "lucide-react";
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

  const { repository, metrics, architecture, systemOverview, entryPoints, overview } = repoData;

  const activeEntryPoints = entryPoints || architecture?.keyEntryPoints || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              {repository?.name || "Repository"}
            </Badge>
            <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">
              Synced
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Repository Hub</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {repository?.description || overview?.summary || "High-level overview and intelligent breakdown of your target codebase."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {repository?.url && (
            <Button variant="outline" size="sm" asChild>
              <a href={repository.url} target="_blank" rel="noreferrer" className="flex items-center gap-2">
                <span>GitHub Repo</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}
          <Button size="sm" asChild>
            <Link to="/dashboard/learning-path">
              <span>Start Learning Path</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Modules</CardTitle>
            <Code2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalModules ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Modules identified</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Core Concepts</CardTitle>
            <Cpu className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.coreConcepts ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Architectural patterns</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Learning Time</CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.learningTime || "N/A"}</div>
            <p className="text-xs text-muted-foreground mt-1">Estimated walkthrough</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Difficulty Level</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.difficulty || "Moderate"}</div>
            <p className="text-xs text-muted-foreground mt-1">Code complexity rating</p>
          </CardContent>
        </Card>
      </div>

      {/* System Overview */}
      {(systemOverview?.description || architecture?.overview) && (
        <Card className="bg-card/40 border-border/50">
          <CardHeader>
            <CardTitle className="text-base">System Architecture Summary</CardTitle>
            <CardDescription className="text-xs">
              {systemOverview?.architectureType ? `Pattern: ${systemOverview.architectureType}` : "Core operational model"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {systemOverview?.description || architecture?.overview}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Workflows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/40 hover:bg-card/60 transition-colors border-border/50 flex flex-col justify-between">
          <CardHeader>
            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-3">
              <GitFork className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Architecture Map</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              Explore system dependency maps, entry points, and module connections.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent text-primary text-xs font-semibold" asChild>
              <Link to="/dashboard/architecture">
                <span>View Architecture</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/40 hover:bg-card/60 transition-colors border-border/50 flex flex-col justify-between">
          <CardHeader>
            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-3">
              <BookOpen className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Guided Learning Path</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              Step-by-step walkthroughs detailing execution flow and core files.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent text-primary text-xs font-semibold" asChild>
              <Link to="/dashboard/learning-path">
                <span>Start Learning</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/40 hover:bg-card/60 transition-colors border-border/50 flex flex-col justify-between">
          <CardHeader>
            <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-3">
              <TrendingUp className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Progress & Insights</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              Track concept mastery and technical takeaways as you explore.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent text-primary text-xs font-semibold" asChild>
              <Link to="/dashboard/progress">
                <span>View Progress</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Entry Points List */}
      {activeEntryPoints.length > 0 && (
        <Card className="bg-card/40 border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileCode2 className="h-4 w-4 text-primary" />
              <span>Key Entry Points</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Primary files and packages to inspect first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border/30">
              {activeEntryPoints.map((point, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    {point.badge && (
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {point.badge}
                      </Badge>
                    )}
                    <span className="font-mono text-xs font-medium">{point.path}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{point.description}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
