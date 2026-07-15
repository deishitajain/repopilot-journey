import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./dashboard.index";

const STEPS = [
  { n: "01", file: "README.md", difficulty: "Foundational", time: "4 min", reason: "Project intent, philosophy, and the shape of the codebase at a glance." },
  { n: "02", file: "packages/react/src/React.js", difficulty: "Foundational", time: "8 min", reason: "Entry point that re-exports the public React surface — the mental model starts here." },
  { n: "03", file: "packages/react-reconciler/src/ReactFiber.js", difficulty: "Intermediate", time: "14 min", reason: "The Fiber data structure — the unit of work that everything else operates on." },
  { n: "04", file: "packages/react-reconciler/src/ReactFiberWorkLoop.js", difficulty: "Advanced", time: "22 min", reason: "How work is scheduled, prioritized and committed to the tree." },
  { n: "05", file: "packages/react-reconciler/src/ReactFiberBeginWork.js", difficulty: "Advanced", time: "18 min", reason: "The heart of reconciliation — reading after the work loop makes this click." },
  { n: "06", file: "packages/react-dom/src/client/ReactDOMRoot.js", difficulty: "Intermediate", time: "12 min", reason: "The bridge from React trees to the DOM — where updates become pixels." },
  { n: "07", file: "packages/react/src/ReactHooks.js", difficulty: "Intermediate", time: "10 min", reason: "The public hooks API — thin dispatchers over reconciler state." },
];

export const Route = createFileRoute("/dashboard/learning-path")({
  component: LearningPathPage,
});

function LearningPathPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Learning Path"
        title="Your reading order"
        subtitle="Seven curated files, chosen so each one makes the next one obvious."
      />
      <div className="grid gap-3">
        {STEPS.map((s) => (
          <div
            key={s.n}
            className="grid items-center gap-6 rounded-2xl surface-elevated p-6 md:grid-cols-[auto_1fr_auto]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] font-mono text-sm text-cyan">
              {s.n}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-mono text-[13px]">{s.file}</p>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
                  {s.difficulty}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" /> {s.time}
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {s.reason}
              </p>
            </div>
            <Button asChild variant="subtle" size="sm">
              <Link to="/read">
                Start learning <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}