import { createFileRoute } from "@tanstack/react-router";
import { EyeOff, FileCode } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/files")({
  component: FilesPage,
});

function FilesPage() {
  const analysis = useAnalysis();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Files"
        title="Entry points, important files, and what to ignore"
        subtitle="Ranked by how much other code relies on them."
      />
      <div className="grid gap-6">
        <Section eyebrow="Entry points" title="Where execution begins — and why">
          <div className="grid gap-2">
            {analysis.entryPoints.map((e) => (
              <div
                key={e.path}
                className="grid gap-1 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:items-center sm:gap-6"
              >
                <p className="truncate font-mono text-[12px] text-foreground">{e.path}</p>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{e.why}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section eyebrow="Important files" title="Most relied on first">
          <div className="grid gap-2">
            {analysis.importantFiles.map((f) => (
              <div key={f.path} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div className="flex items-center gap-2">
                  <FileCode className="h-3.5 w-3.5 text-cyan" />
                  <p className="truncate font-mono text-[12px]">{f.path}</p>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {f.purpose}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section eyebrow="Ignore for now" title="Leave these for later">
          <div className="grid gap-2">
            {analysis.ignored.map((i) => (
              <div
                key={i.path}
                className="grid gap-1 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:items-center sm:gap-6"
              >
                <div className="flex items-center gap-2">
                  <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="truncate font-mono text-[12px] text-muted-foreground">{i.path}</p>
                </div>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{i.why}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
