import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/execution-flow")({
  component: ExecutionFlowPage,
});

function ExecutionFlowPage() {
  const analysis = useAnalysis();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Hand-overs"
        title="How the pieces hand over"
        subtitle="One path from the entry point into the core. Each file relies on the next."
      />
      <div className="grid gap-6">
        <Section eyebrow="Sequence" title="Step by step">
          <ol className="grid gap-2">
            {analysis.flow.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.file} className="rounded-xl border border-white/5 bg-white/[0.02]">
                  <button
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 px-4 py-3 text-left"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[11px] text-cyan">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-foreground">
                      {f.file}
                    </span>
                    <ChevronRight
                      className={
                        "h-4 w-4 text-muted-foreground transition-transform " +
                        (isOpen ? "rotate-90" : "")
                      }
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

        <Section eyebrow="Dependencies" title="What the project brings in from outside">
          <div className="grid gap-3">
            {analysis.dependencies.map((r) => (
              <div
                key={r.role}
                className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] sm:items-center"
              >
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {r.role}
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {r.items.map((it) => (
                    <li
                      key={it}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-foreground/85"
                    >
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
