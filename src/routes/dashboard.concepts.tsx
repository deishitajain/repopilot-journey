import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/dashboard/concepts")({
  component: ConceptsPage,
});

function ConceptsPage() {
  const analysis = useAnalysis();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Core concepts"
        title="Abstractions you must hold in your head"
        subtitle="The vocabulary the rest of the codebase assumes you already know."
      />
      <div className="grid gap-6">
        <Section eyebrow="Concept chain" title="Dependency between ideas">
          {analysis.conceptChain.length === 0 && (
            <EmptyState hint="The concept chain will appear here after analysis." />
          )}
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
            {analysis.conceptChain.map((c, i) => (
              <li key={c} className="flex items-center gap-1.5">
                <span className="rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-1 text-[12px] text-foreground/90">
                  {c}
                </span>
                {i < analysis.conceptChain.length - 1 && (
                  <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section eyebrow="Glossary" title="Terms & abstractions">
          {analysis.concepts.length === 0 && (
            <EmptyState hint="Core abstractions will appear here after analysis." />
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.concepts.map((c) => (
              <div key={c.name} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="text-sm font-medium text-foreground">{c.name}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{c.detail}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section eyebrow="Definitions" title="Glossary">
          {analysis.glossary.length === 0 && (
            <EmptyState hint="Glossary terms will appear here after analysis." />
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.glossary.map((g) => (
              <div key={g.term} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="font-mono text-[13px] text-foreground">{g.term}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{g.definition}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
