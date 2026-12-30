import { createFileRoute } from "@tanstack/react-router";
import { GitBranch } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/fingerprint")({
  component: FingerprintPage,
});

function FingerprintPage() {
  const analysis = useAnalysis();
  const { repository: r, counts } = analysis;
  const fields = [
    { label: "Repository", value: `${r.owner}/${r.name}`, mono: true },
    { label: "Main language", value: r.primaryLanguage },
    { label: "Framework", value: r.framework ?? "None detected" },
    { label: "Shape", value: r.type },
    { label: "Licence", value: r.license ?? "Not stated" },
    { label: "Stars", value: r.stars.toLocaleString("en") },
    { label: "Files", value: counts.total.toLocaleString("en") },
    { label: "Source files", value: counts.source.toLocaleString("en") },
    { label: "Files read", value: String(counts.read) },
  ];
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Facts"
        title="About the repository"
        subtitle="Reference details, taken from GitHub and the file list."
      />
      <Section
        eyebrow="Facts"
        title="At a glance"
        right={
          <div className="hidden items-center gap-2 text-[11px] text-muted-foreground sm:flex">
            <GitBranch className="h-3.5 w-3.5" /> {analysis.repository.branch}
          </div>
        }
      >
        <div className="grid gap-y-4 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map((f) => (
            <div key={f.label}>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {f.label}
              </p>
              <p
                className={
                  "mt-1 text-[14px] text-foreground/90 " + (f.mono ? "font-mono text-[13px]" : "")
                }
              >
                {f.value}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 border-t border-white/5 pt-5 text-[11px] text-muted-foreground">
          Read from GitHub on {analysis.analyzedAt.slice(0, 10)}.
        </p>
      </Section>
    </div>
  );
}
