import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Circle, Lightbulb, AlertTriangle, PlayCircle, BookOpen, ChevronRight, CheckCircle2 } from "lucide-react";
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
  const [activeStepId, setActiveStepId] = useState<string>(steps[0]?.id || "step-1");

  const activeStep = steps.find((s) => s.id === activeStepId) || steps[0];

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline" className="font-mono text-xs">
            {repoData.repository?.name || "Repository"}
          </Badge>
          <Badge className="bg-primary/10 text-primary border-primary/20">
            Learning Curriculum
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Guided Learning Path</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Step-by-step walkthroughs explaining key files, prerequisites, and execution logic.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step Navigation */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Curriculum Sequence
          </h2>

          <div className="space-y-2">
            {steps.map((step, idx) => {
              const isActive = activeStep?.id === step.id;

              return (
                <div
                  key={step.id || idx}
                  onClick={() => setActiveStepId(step.id)}
                  className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                    isActive
                      ? "bg-primary/10 border-primary/30 shadow-sm"
                      : "bg-card/40 border-border/50 hover:bg-card/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Circle className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                      <h3 className="text-xs font-semibold text-foreground leading-tight">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  {step.modulePath && (
                    <div className="mt-2 pt-2 border-t border-border/30 text-[11px] font-mono text-muted-foreground truncate">
                      {step.modulePath}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Walkthrough Content */}
        <div className="lg:col-span-2 space-y-6">
          {!activeStep ? (
            <Card className="bg-card/40 border-border/50 p-6 text-center text-xs text-muted-foreground">
              No learning path steps defined for this repository.
            </Card>
          ) : (
            <Card className="bg-card/40 border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  {activeStep.modulePath && (
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {activeStep.modulePath}
                    </Badge>
                  )}
                  {activeStep.duration && (
                    <span className="text-xs text-muted-foreground">{activeStep.duration}</span>
                  )}
                </div>
                <CardTitle className="text-lg mt-2">{activeStep.title}</CardTitle>
                <CardDescription className="text-xs leading-relaxed mt-1">
                  {activeStep.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Educational Questions & Principles */}
                {activeStep.educationalContext && (
                  <div className="space-y-4">
                    {activeStep.educationalContext.whyThisFile && (
                      <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
                          <Lightbulb className="h-4 w-4" />
                          <span>Why this file?</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {activeStep.educationalContext.whyThisFile}
                        </p>
                      </div>
                    )}

                    {activeStep.educationalContext.prerequisites && (
                      <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-500">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Prerequisites</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {activeStep.educationalContext.prerequisites}
                        </p>
                      </div>
                    )}

                    {activeStep.educationalContext.executionFlow && (
                      <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-purple-500">
                          <PlayCircle className="h-4 w-4" />
                          <span>Execution Flow</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {activeStep.educationalContext.executionFlow}
                        </p>
                      </div>
                    )}

                    {activeStep.educationalContext.whatToSkip && (
                      <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                        <span className="font-semibold text-foreground">What to skip: </span>
                        <span className="text-muted-foreground">{activeStep.educationalContext.whatToSkip}</span>
                      </div>
                    )}

                    {activeStep.educationalContext.whatToReadNext && (
                      <div className="p-3 rounded-lg bg-accent/20 border border-border/30 text-xs space-y-1">
                        <span className="font-semibold text-foreground">What to read next: </span>
                        <span className="text-muted-foreground">{activeStep.educationalContext.whatToReadNext}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Key Takeaways */}
                {activeStep.keyTakeaways && activeStep.keyTakeaways.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Key Concepts & Takeaways
                    </h4>
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      {activeStep.keyTakeaways.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
