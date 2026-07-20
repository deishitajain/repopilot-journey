import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ArrowRight,
  ChevronRight,
  Code2,
  Lightbulb,
  Clock,
  Sparkles,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface LearningStep {
  id: string;
  title: string;
  duration: string;
  status: "completed" | "in-progress" | "locked";
  description: string;
  keyTakeaways: string[];
  modulePath: string;
}

const steps: LearningStep[] = [
  {
    id: "step-1",
    title: "1. Core Entry Points & Package Architecture",
    duration: "15 mins",
    status: "completed",
    description: "Understand how React splits responsibilities across react, react-dom, and internal reconciler modules.",
    keyTakeaways: [
      "Package boundaries between shared primitives and renderer targets",
      "How top-level exports map to execution contexts",
    ],
    modulePath: "packages/react",
  },
  {
    id: "step-2",
    title: "2. The Fiber Reconciler & Scheduling Engine",
    duration: "30 mins",
    status: "in-progress",
    description: "Deep dive into Fiber node structure, work loops, and priority scheduling mechanics.",
    keyTakeaways: [
      "Fiber tree data structures (child, sibling, return links)",
      "Time slicing and work-loop interruption handling",
      "Priority lane assignment and batching mechanics",
    ],
    modulePath: "packages/react-reconciler",
  },
  {
    id: "step-3",
    title: "3. Hooks Dispatcher & State Lifetime",
    duration: "25 mins",
    status: "locked",
    description: "Trace how hooks are dispatched during render phases and stored on Fiber nodes.",
    keyTakeaways: [
      "Hook linked list layout on individual Fibers",
      "Mount vs Update dispatcher transitions",
    ],
    modulePath: "packages/react/src/ReactHooks.js",
  },
];

export function DashboardLearningPathComponent() {
  const [activeStep, setActiveStep] = useState<string>("step-2");

  return (
    <div className="space-y-6">
      {/* Header & Overall Track Overview */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              Track: Core Architecture
            </Badge>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              Module 2 of 3
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Guided Learning Path</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Step-by-step technical walkthroughs to master the architecture of this codebase.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium">Track Completion</p>
            <p className="text-xs text-muted-foreground font-mono">2 of 3 Steps (66%)</p>
          </div>
          <div className="w-24 hidden sm:block">
            <Progress value={66} className="h-2" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step Navigation & Status List */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Curriculum Breakdown
          </h2>

          <div className="space-y-2">
            {steps.map((step) => {
              const isActive = activeStep === step.id;

              return (
                <div
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                    isActive
                      ? "bg-primary/10 border-primary/30 shadow-sm"
                      : "bg-card/40 border-border/50 hover:bg-card/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {step.status === "completed" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : step.status === "in-progress" ? (
                        <Sparkles className="h-4 w-4 text-primary shrink-0 animate-pulse" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <h3 className="text-xs font-semibold text-foreground leading-tight">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/30 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {step.duration}
                    </span>
                    <span className="font-mono text-[10px] truncate max-w-[120px]">
                      {step.modulePath}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Detail Walkthrough Content */}
        <div className="lg:col-span-2 space-y-6">
          {steps
            .filter((s) => s.id === activeStep)
            .map((step) => (
              <Card key={step.id} className="bg-card/40 border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {step.modulePath}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {step.duration}
                    </span>
                  </div>
                  <CardTitle className="text-lg mt-2">{step.title}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed mt-1">
                    {step.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Key Insights Box */}
                  <div className="p-4 rounded-lg bg-accent/20 border border-border/40 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                      <Lightbulb className="h-4 w-4" />
                      <span>Key Architectural Objectives</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-muted-foreground pl-6 list-disc">
                      {step.keyTakeaways.map((takeaway, idx) => (
                        <li key={idx}>{takeaway}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Deep Walkthrough Accordion */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Technical Breakdown
                    </h4>
                    <Accordion type="single" collapsible defaultValue="section-1" className="w-full">
                      <AccordionItem value="section-1" className="border-border/40">
                        <AccordionTrigger className="text-xs font-medium hover:no-underline">
                          1. Core Data Structures & Invariants
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                          Each Fiber unit corresponds to a component stack frame and holds pointers to child, sibling, and return nodes. This forms a singly-linked list tree structure that allows depth-first traversal with explicit resumption capabilities.
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="section-2" className="border-border/40">
                        <AccordionTrigger className="text-xs font-medium hover:no-underline">
                          2. Execution Work Loop Phase
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                          The main loop performs work on each Fiber node in two phases: the render phase (interruptible, pure calculations) and the commit phase (synchronous DOM updates and side effects).
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>

                  {/* Bottom Navigation Trigger */}
                  <div className="pt-4 border-t border-border/40 flex items-center justify-between">
                    <Button variant="outline" size="sm" className="text-xs gap-1.5" asChild>
                      <Link to="/dashboard/architecture">
                        <Code2 className="h-3.5 w-3.5" />
                        <span>View In Architecture Map</span>
                      </Link>
                    </Button>

                    <Button size="sm" className="text-xs gap-1.5">
                      <span>Complete Step & Continue</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardLearningPathComponent;
