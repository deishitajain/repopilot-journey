import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronRight, Globe, Layers, Server, Workflow, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";
import type { FlowIcon } from "@/lib/types";

const ICONS: Record<FlowIcon, LucideIcon> = {
  trigger: Zap,
  scheduler: Workflow,
  reconciler: Layers,
  commit: Check,
  renderer: Server,
  host: Globe,
};

export const Route = createFileRoute("/dashboard/execution-flow")({
  component: ExecutionFlowPage,
});

function ExecutionFlowPage() {
  const analysis = useAnalysis();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Execution flow"
        title="How a single update travels through the system"
        subtitle="From trigger to paint — the sequence every change follows."
      />
      <div className="grid gap-6">
        <Section eyebrow="Sequence" title="Step by step">
          {analysis.executionFlow.length === 0 && (
            <EmptyState hint="The execution flow will appear here after analysis." />
          )}
          <ol className="grid gap-2">
            {analysis.executionFlow.map((f, i) => {
              const isOpen = open === i;
              const Icon = ICONS[f.icon];
              return (
                <li key={f.label} className="rounded-xl border border-white/5 bg-white/[0.02]">
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 px-4 py-3 text-left"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[11px] text-cyan">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Icon className="h-4 w-4 shrink-0 text-violet" />
                    <span className="flex-1 text-sm font-medium text-foreground">{f.label}</span>
                    <ChevronRight
                      className={"h-4 w-4 text-muted-foreground transition-transform " + (isOpen ? "rotate-90" : "")}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/5 px-4 py-3 pl-16 text-[13px] leading-relaxed text-muted-foreground">
                      {f.detail}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </Section>

        <Section eyebrow="Dependencies" title="How the packages depend on one another">
          <div className="grid gap-3">
            {analysis.dependencies.map((r) => (
              <div key={r.role} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] sm:items-center">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{r.role}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {r.items.map((it) => (
                    <li key={it} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-foreground/85">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
