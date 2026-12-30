import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/interview")({
  component: InterviewPage,
});

function InterviewPage() {
  const analysis = useAnalysis();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Practice"
        title="Explain it in your own words"
        subtitle="Try to answer each one aloud before you open it."
      />
      <div className="grid gap-6">
        <Section eyebrow="Questions" title="Practice prompts">
          <div className="grid gap-3">
            {analysis.interview.map((q) => (
              <details key={q.q} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <summary className="cursor-pointer text-[14px] text-foreground/90">{q.q}</summary>
                <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{q.a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
