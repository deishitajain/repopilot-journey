import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/dashboard/interview")({
  component: InterviewPage,
});

function InterviewPage() {
  const analysis = useAnalysis();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Interview prep"
        title="What you'll be able to explain"
        subtitle="Prompts drawn directly from the architecture you're studying."
      />
      <div className="grid gap-6">
        <Section eyebrow="Skills unlocked" title="After the current learning path">
          {analysis.skillsUnlocked.length === 0 && (
            <EmptyState hint="Skills unlocked will appear here after analysis." />
          )}
          <ul className="grid gap-2 sm:grid-cols-2">
            {analysis.skillsUnlocked.map((s) => (
              <li key={s} className="flex items-center gap-2.5 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-[13px] text-foreground/90">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-cyan/40 bg-cyan/[0.06]">
                  <Check className="h-3 w-3 text-cyan" />
                </span>
                {s}
              </li>
            ))}
          </ul>
        </Section>
        <Section eyebrow="Questions" title="Practice prompts">
          {analysis.interviewQuestions.length === 0 && (
            <EmptyState hint="Practice questions will appear here after analysis." />
          )}
          <div className="grid gap-3">
            {analysis.interviewQuestions.map((q) => (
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
