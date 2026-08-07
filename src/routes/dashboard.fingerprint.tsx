import { createFileRoute } from "@tanstack/react-router";
import { GitBranch, Radio } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/dashboard/fingerprint")({
  component: FingerprintPage,
});

function FingerprintPage() {
  const analysis = useAnalysis();
  const fp = analysis.fingerprint;
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Repository fingerprint"
        title="Metadata, kept out of the way"
        subtitle="Reference stats about the repository, decoupled from the learning experience."
      />
      <Section
        eyebrow="Facts"
        title="At a glance"
        right={
          <div className="hidden items-center gap-2 text-[11px] text-muted-foreground sm:flex">
            <GitBranch className="h-3.5 w-3.5" /> {analysis.repository.branch || "—"}
          </div>
        }
      >
        {fp.fields.length === 0 && (
          <EmptyState title="Repository metrics will appear after analysis." hint="Paste a GitHub repository to begin." />
        )}
        <div className="grid gap-y-4 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {fp.fields.map((f) => (
            <div key={f.label}>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{f.label}</p>
              <p className={"mt-1 text-[14px] text-foreground/90 " + (f.mono ? "font-mono text-[13px]" : "")}>{f.value}</p>
            </div>
          ))}
        </div>
        {fp.sourceNote && (
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/5 pt-5 text-[11px] text-muted-foreground">
            <Radio className="h-3.5 w-3.5 text-muted-foreground/70" />
            {fp.sourceNote}
          </div>
        )}
      </Section>
    </div>
  );
}
