import { createFileRoute } from "@tanstack/react-router";
import { FileText, FileDown, Globe, StickyNote, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";

const ICONS: Record<string, LucideIcon> = {
  markdown: FileText,
  pdf: FileDown,
  notion: StickyNote,
  obsidian: Sparkles,
  web: Globe,
};

export const Route = createFileRoute("/dashboard/exports")({
  component: ExportsPage,
});

function ExportsPage() {
  const analysis = useAnalysis();
  const EXPORTS = analysis.exportOptions;
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Exports"
        title="Take your journey with you."
        subtitle="Every learning path is portable — send it to the tool your team already lives in."
      />
      {EXPORTS.length === 0 && (
        <EmptyState hint="Export formats will appear here once a repository has been analysed." />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {EXPORTS.map((e) => (
          <div key={e.name} className="group rounded-2xl surface-elevated p-6 transition-transform hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
                {(() => {
                  const Icon = ICONS[e.icon] ?? FileText;
                  return <Icon className="h-5 w-5 text-violet" />;
                })()}
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">{e.hint}</span>
            </div>
            <h3 className="mt-5 text-lg font-medium tracking-tight">{e.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{e.desc}</p>
            <div className="mt-6">
              <Button variant="subtle" size="sm">Export</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
