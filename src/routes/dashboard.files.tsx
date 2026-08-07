import { createFileRoute } from "@tanstack/react-router";
import { EyeOff, FileCode } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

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
        subtitle="Ranked by architectural weight, not by size."
      />
      <div className="grid gap-6">
        <Section eyebrow="Entry points" title="Where execution begins — and why">
          {analysis.entryPoints.length === 0 && (
            <EmptyState hint="Entry points will appear here after analysis." />
          )}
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

        <Section eyebrow="Important files" title="Ranked by architectural weight">
          {analysis.importantFiles.length === 0 && (
            <EmptyState hint="Important files will appear here after analysis." />
          )}
          <div className="grid gap-2">
            {analysis.importantFiles.map((f) => (
              <div key={f.path} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div className="flex items-center gap-2">
                  <FileCode className="h-3.5 w-3.5 text-cyan" />
                  <p className="truncate font-mono text-[12px]">{f.path}</p>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{f.purpose}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>Read before · <span className="font-mono text-foreground/80">{f.before}</span></span>
                  <span>Read after · <span className="font-mono text-foreground/80">{f.after}</span></span>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section eyebrow="Ignore for now" title="Paths that will only slow you down">
          {analysis.ignoreForNow.length === 0 && (
            <EmptyState hint="Paths to skip will appear here after analysis." />
          )}
          <div className="grid gap-2">
            {analysis.ignoreForNow.map((i) => (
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
