import { createFileRoute } from "@tanstack/react-router";
import { Check, Compass, FileText, X } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/dashboard/readme")({
  component: ReadmeComparisonPage,
});

function ReadmeComparisonPage() {
  const { readmeComparison: rc } = useAnalysis();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Why RepoPilot"
        title="Different questions, different tools"
        subtitle="A README tells you what a project is. RepoPilot tells you how it works."
      />
      <Section eyebrow="Comparison" title="README vs RepoPilot">
        {rc.readme.length === 0 && rc.repopilot.length === 0 && (
          <EmptyState hint="The README comparison will appear here after analysis." />
        )}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">README answers</p>
            </div>
            <ul className="mt-4 grid gap-2">
              {rc.readme.map((r) => (
                <li key={r} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                  <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-cyan/15 bg-cyan/[0.03] p-5">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-cyan" />
              <p className="text-sm font-medium">RepoPilot answers</p>
            </div>
            <ul className="mt-4 grid gap-2">
              {rc.repopilot.map((r) => (
                <li key={r} className="flex items-start gap-2 text-[13px] text-foreground/90">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </div>
  );
}
