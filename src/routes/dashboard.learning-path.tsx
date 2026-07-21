import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./dashboard.index";

const STEPS = [
  { n: "01", file: "README.md", difficulty: "Foundational", time: "4 min", coverage: 4, done: true, reason: "Project intent, philosophy, and the shape of the codebase at a glance.", why: "Grounds every later file in the project's own vocabulary. Unlocks: project intent, packages layout, contribution model." },
  { n: "02", file: "packages/react/src/React.js", difficulty: "Foundational", time: "8 min", coverage: 9, done: true, reason: "Entry point that re-exports the public React surface — the mental model starts here.", why: "It's the architectural entry point — the boundary between user code and the reconciler. Unlocks: public API surface." },
  { n: "03", file: "packages/react-reconciler/src/ReactFiber.js", difficulty: "Intermediate", time: "14 min", coverage: 16, done: false, reason: "The Fiber data structure — the unit of work that everything else operates on.", why: "Every later file operates on Fibers, so this is the foundational abstraction. Unlocks: the reconciler's data model." },
  { n: "04", file: "packages/react-reconciler/src/ReactFiberWorkLoop.js", difficulty: "Advanced", time: "22 min", coverage: 22, done: false, reason: "How work is scheduled, prioritized and committed to the tree.", why: "Reading this after ReactFiber gives you execution flow on top of the data model. Unlocks: scheduling and the commit phase." },
  { n: "05", file: "packages/react-reconciler/src/ReactFiberBeginWork.js", difficulty: "Advanced", time: "18 min", coverage: 18, done: false, reason: "The heart of reconciliation — reading after the work loop makes this click.", why: "This is where diffing actually happens — only meaningful once the loop and Fiber shape are clear. Unlocks: reconciliation algorithm." },
  { n: "06", file: "packages/react-dom/src/client/ReactDOMRoot.js", difficulty: "Intermediate", time: "12 min", coverage: 16, done: false, reason: "The bridge from React trees to the DOM — where updates become pixels.", why: "Shows how the reconciler's output becomes real DOM. Unlocks: the renderer boundary." },
  { n: "07", file: "packages/react/src/ReactHooks.js", difficulty: "Intermediate", time: "10 min", coverage: 15, done: false, reason: "The public hooks API — thin dispatchers over reconciler state.", why: "Now that reconciler state is understood, hooks read as thin dispatchers. Unlocks: hook internals." },
];

const CONCEPT_CHAIN = [
  "README",
  "Entry Point",
  "Fiber Model",
  "Work Loop",
  "Reconciliation",
  "Renderer",
  "Hooks",
];

export const Route = createFileRoute("/dashboard/learning-path")({
  component: LearningPathPage,
});

function LearningPathPage() {
  const coverage = STEPS.filter((s) => s.done).reduce((a, s) => a + s.coverage, 0);
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Learning Path"
        title="Your reading order"
        subtitle="Seven curated files, chosen so each one makes the next one obvious."
      />

      <div className="mb-8 rounded-2xl surface-elevated p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Architecture coverage
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              {coverage}% <span className="text-sm font-normal text-muted-foreground">of the system understood</span>
            </p>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            {STEPS.filter((s) => s.done).length} / {STEPS.length} stages
          </p>
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full"
            style={{ width: `${coverage}%`, background: "var(--gradient-accent)" }}
          />
        </div>

        <div className="mt-7">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Concept dependency graph
          </p>
          <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2">
            {CONCEPT_CHAIN.map((c, i) => {
              const reached = i < STEPS.filter((s) => s.done).length;
              return (
                <li key={c} className="flex items-center gap-1.5">
                  <span
                    className={
                      "rounded-full border px-2.5 py-1 text-[12px] " +
                      (reached
                        ? "border-cyan/40 bg-cyan/[0.06] text-foreground"
                        : "border-white/10 bg-white/[0.02] text-muted-foreground")
                    }
                  >
                    {c}
                  </span>
                  {i < CONCEPT_CHAIN.length - 1 && (
                    <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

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
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
                  +{s.coverage}% coverage
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {s.reason}
              </p>
              <div className="mt-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-cyan/80">
                  Why this file?
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  {s.why}
                </p>
              </div>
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