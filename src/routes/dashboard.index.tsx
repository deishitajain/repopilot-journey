import { Link } from "@tanstack/react-router";
import {
  GitFork,
  BookOpen,
  TrendingUp,
  ArrowRight,
  Code2,
  FileCode2,
  Cpu,
  Clock,
  ExternalLink,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export function DashboardIndexComponent() {
  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              facebook/react
            </Badge>
            <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">
              Synced
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Repository Hub</h1>
          <p className="text-muted-foreground text-sm mt-1">
            High-level overview and intelligent breakdown of your target codebase.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" asChild>
            <a
              href="https://github.com/facebook/react"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2"
            >
              <span>GitHub Repo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
          <Button size="sm" asChild>
            <Link to="/dashboard/architecture">
              <span>Explore Architecture</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Modules
            </CardTitle>
            <Code2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-muted-foreground mt-1">Across 12 core directories</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Core Concepts
            </CardTitle>
            <Cpu className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground mt-1">Key patterns identified</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Learning Mastery
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">64%</div>
            <Progress value={64} className="h-1.5 mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Last Analysis
            </CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2h ago</div>
            <p className="text-xs text-muted-foreground mt-1">Auto-indexing active</p>
          </CardContent>
        </Card>
      </div>

      {/* Primary Feature Workflows */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-4">Codebase Intelligence Workflows</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card/40 hover:bg-card/60 transition-colors border-border/50 flex flex-col justify-between">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-3">
                <GitFork className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">Architecture Map</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Visualize package dependencies, internal flow diagrams, and system component boundaries.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent text-primary text-xs font-semibold" asChild>
                <Link to="/dashboard/architecture">
                  <span>Open Architecture Map</span>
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
                Step-by-step walkthroughs to understand how major features and components function internally.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent text-primary text-xs font-semibold" asChild>
                <Link to="/dashboard/learning-path">
                  <span>Continue Learning</span>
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
                Track your code comprehension velocity, saved notes, and key architectural milestones.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent text-primary text-xs font-semibold" asChild>
                <Link to="/dashboard/progress">
                  <span>View Full Progress</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Access & Recent Files */}
      <Card className="bg-card/40 border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-primary" />
            <span>Key Entry Points</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Frequently referenced modules and architectural hubs in this repository.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border/30">
            <div className="py-3 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="font-mono text-[10px]">
                  Core
                </Badge>
                <span className="font-mono text-xs font-medium">packages/react-reconciler</span>
              </div>
              <span className="text-xs text-muted-foreground">Fiber architecture & scheduler</span>
            </div>
            <div className="py-3 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="font-mono text-[10px]">
                  DOM
                </Badge>
                <span className="font-mono text-xs font-medium">packages/react-dom</span>
              </div>
              <span className="text-xs text-muted-foreground">DOM rendering target & events</span>
            </div>
            <div className="py-3 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="font-mono text-[10px]">
                  Hooks
                </Badge>
                <span className="font-mono text-xs font-medium">packages/react/src/ReactHooks.js</span>
              </div>
              <span className="text-xs text-muted-foreground">State and lifecycle primitives</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardIndexComponent;
