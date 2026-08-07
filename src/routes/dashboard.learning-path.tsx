import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/dashboard/learning-path")({
  component: LearningPathPage,
});

function LearningPathPage() {
  const analysis = useAnalysis();
  const STEPS = analysis.learningJourney;
  const CONCEPT_CHAIN = analysis.conceptChain;
  const coverage = STEPS.filter((s) => s.done).reduce((a, s) => a + s.coverage, 0);
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Learning Path"
        title="Your reading order"
        subtitle="Curated files, ordered so each one makes the next one obvious."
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

      {STEPS.length === 0 && (
        <EmptyState hint="Your learning journey will appear here after analysis." />
      )}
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