import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Code2, PlayCircle, HelpCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/learning-path")({
  component: DashboardLearningPathComponent,
});

function DashboardLearningPathComponent() {
  const { repoData } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  const steps = repoData.learningPath || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentStep = steps[selectedIdx] || steps[0];

  return (
    <div className="space-y-6 pb-16">
      {/* Top Breadcrumb Header */}
      <div className="flex items-center justify-between border-b border-border/40 pb-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-xs gap-1 text-muted-foreground" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to path</span>
            </Link>
          </Button>
          <div className="text-xs font-mono text-muted-foreground">
            LESSON 0{selectedIdx + 1} of {steps.length}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={selectedIdx === 0}
            onClick={() => setSelectedIdx((prev) => prev - 1)}
            className="text-xs"
          >
            Previous
          </Button>
          <Button
            size="sm"
            disabled={selectedIdx === steps.length - 1}
            onClick={() => setSelectedIdx((prev) => prev + 1)}
            className="text-xs gap-1"
          >
            <span>Next lesson</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Lesson Card Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Lesson Walkthrough Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <Badge variant="outline" className="font-mono text-[10px] text-primary border-primary/30">
              {currentStep?.modulePath || "packages/react-reconciler"}
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight">{currentStep?.title || "The Work Loop"}</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {currentStep?.description || "The work loop is where React decides what to render and when. It's the beating heart of the reconciler."}
            </p>
          </div>

          {/* Interactive Code / Walkthrough Block */}
          <Card className="bg-card/40 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono uppercase text-muted-foreground">Execution Code Loop</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <pre className="p-4 rounded-lg bg-black/60 border border-border/40 font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed">
{`function workLoopConcurrent() {
  while (workInProgress !== null && !shouldYield()) {
    performUnitOfWork(workInProgress);
  }
}`}
              </pre>

              <div className="p-3 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed">
                <strong>Callout:</strong> The difference between concurrent and legacy loops is a single line: <code className="font-mono text-amber-300">!shouldYield()</code>. That is what makes React 18+ interruptible.
              </div>
            </CardContent>
          </Card>

          {/* Interactive Checkpoint Questions */}
          <Card className="bg-card/40 border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-primary text-xs font-mono font-bold">
                <HelpCircle className="h-4 w-4" />
                <span>CHECKPOINT</span>
              </div>
              <CardTitle className="text-sm">What does workInProgress reference?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="p-3 rounded-lg border border-primary/40 bg-primary/10 text-foreground font-medium flex items-center justify-between cursor-pointer">
                <span>The Fiber node representing the unit of work in progress</span>
                <CheckCircle2 className="h-4 w-4 text-primary" />
              </div>
              <div className="p-3 rounded-lg border border-border/30 bg-accent/10 text-muted-foreground hover:bg-accent/20 cursor-pointer">
                <span>A pointer to the DOM element being rendered</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar Meta Info */}
        <div className="space-y-4">
          <Card className="bg-card/30 border-border/40">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-mono uppercase text-muted-foreground">CURRENT FILE</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3 text-xs">
              <div className="font-mono text-primary font-semibold truncate">
                {currentStep?.modulePath || "ReactFiberWorkLoop.js"}
              </div>

              <div className="pt-2 border-t border-border/30 space-y-1">
                <div className="text-[10px] uppercase font-mono text-muted-foreground">WHY THIS NEXT</div>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  {currentStep?.educationalContext?.whyThisFile || "Establishes execution flow on top of the Fiber data structure."}
                </p>
              </div>

              <div className="pt-2 border-t border-border/30 space-y-1">
                <div className="text-[10px] uppercase font-mono text-muted-foreground">ESTIMATED TIME</div>
                <div className="font-mono text-foreground font-semibold">22 min</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
