import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./dashboard.index";
import { useAnalysis, useProgress } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/learning-path")({
  component: LearningPathPage,
});

function LearningPathPage() {
  const { journey } = useAnalysis();
  const { done, finished, steps, percent } = useProgress();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Learning Path"
        title="Your reading order"
        subtitle={`${steps} files, ordered so that, where possible, each one builds on something you have already read.`}
      />

      <div className="mb-8 rounded-2xl surface-elevated p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Progress
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              {percent}%{" "}
              <span className="text-sm font-normal text-muted-foreground">
                of the reading order
              </span>
            </p>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            {finished} / {steps} files
          </p>
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full"
            style={{ width: `${percent}%`, background: "var(--gradient-accent)" }}
          />
        </div>
      </div>

      <div className="grid gap-3">
        {journey.map((s, i) => (
          <div
            key={s.file}
            className="grid items-center gap-6 rounded-2xl surface-elevated p-6 md:grid-cols-[auto_1fr_auto]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] font-mono text-sm text-cyan">
              {done.has(s.file) ? (
                <Check className="h-4 w-4" aria-label="Read" />
              ) : (
                String(i + 1).padStart(2, "0")
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-mono text-[13px]">{s.file}</p>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
                  {s.role}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" /> {s.minutes} min
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {s.reason}
              </p>
              <div className="mt-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-cyan/80">
                  Why this comes now
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{s.why}</p>
              </div>
            </div>
            <Button asChild variant="subtle" size="sm">
              <Link to="/read" search={{ step: i + 1 }}>
                {done.has(s.file) ? "Read again" : "Read"} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
