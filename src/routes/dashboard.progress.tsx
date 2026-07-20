import { Link } from "@tanstack/react-router";
import {
  TrendingUp,
  CheckCircle2,
  BookOpen,
  Clock,
  ArrowRight,
  Bookmark,
  Award,
  BarChart3,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function DashboardProgressComponent() {
  return (
    <div className="space-y-6">
      {/* Header & Metrics Summary */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              facebook/react
            </Badge>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              64% Mastery
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Progress & Insights</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Track your comprehension velocity, saved technical notes, and architectural milestones.
          </p>
        </div>

        <Button size="sm" className="gap-2 text-xs" asChild>
          <Link to="/dashboard/learning-path">
            <span>Resume Learning Path</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/40 border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Overall Codebase Mastery
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">64%</div>
            <Progress value={64} className="h-1.5 mt-2" />
            <p className="text-[11px] text-muted-foreground mt-2">
              2 of 3 modules mastered in Core Track
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/40 border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Time Invested
            </CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1h 45m</div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Across 4 active learning sessions
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/40 border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Saved Architectural Notes
            </CardTitle>
            <Bookmark className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5 Notes</div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Bookmarked from reconciliation modules
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detail Breakdown Tabs */}
      <Tabs defaultValue="modules" className="space-y-6">
        <TabsList className="bg-muted/40 p-1 border border-border/40">
          <TabsTrigger value="modules" className="text-xs gap-2">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Completed Modules</span>
          </TabsTrigger>
          <TabsTrigger value="notes" className="text-xs gap-2">
            <Bookmark className="h-3.5 w-3.5" />
            <span>Saved Insights</span>
          </TabsTrigger>
          <TabsTrigger value="milestones" className="text-xs gap-2">
            <Award className="h-3.5 w-3.5" />
            <span>Milestones</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="mt-0">
          <Card className="bg-card/40 border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Module Walkthrough Progress</CardTitle>
              <CardDescription className="text-xs">
                Detailed view of walkthrough steps completed in this repository.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border/30">
                <div className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold">Core Entry Points & Package Architecture</p>
                      <p className="text-[11px] text-muted-foreground font-mono">packages/react</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] font-mono">
                    Completed
                  </Badge>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs font-semibold">The Fiber Reconciler & Scheduling Engine</p>
                      <p className="text-[11px] text-muted-foreground font-mono">packages/react-reconciler</p>
                    </div>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-mono">
                    In Progress (60%)
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="mt-0">
          <Card className="bg-card/40 border-border/50 p-6 text-center text-sm text-muted-foreground">
            Saved Technical Insights and Bookmarks list view.
          </Card>
        </TabsContent>

        <TabsContent value="milestones" className="mt-0">
          <Card className="bg-card/40 border-border/50 p-6 text-center text-sm text-muted-foreground">
            Architectural Mastery Milestones view.
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default DashboardProgressComponent;
