import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/concepts")({
  component: ConceptsPage,
});

function ConceptsPage() {
  const analysis = useAnalysis();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Names to know"
        title="The vocabulary of this codebase"
        subtitle="Learn these and the rest of the code reads more easily."
      />
      <div className="grid gap-6">
        <Section eyebrow="From this project" title="Names other files use most">
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.concepts.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No shared names could be found by following imports.
              </p>
            )}
            {analysis.concepts.map((c) => (
              <div
                key={c.term + c.definition}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
              >
                <p className="break-all font-mono text-[13px] text-foreground">{c.term}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                  {c.definition}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section eyebrow="From outside" title="Packages the code relies on">
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.glossary.map((g) => (
              <div key={g.term} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="font-mono text-[13px] text-foreground">{g.term}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                  {g.definition}
                </p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
