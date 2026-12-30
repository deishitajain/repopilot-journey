import { createFileRoute } from "@tanstack/react-router";
import { FileDown, FileText, Sparkles, StickyNote } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import { download, print, toHtml, toMarkdown } from "@/lib/guide";

export const Route = createFileRoute("/dashboard/exports")({
  component: ExportsPage,
});

function ExportsPage() {
  const analysis = useAnalysis();
  const [message, setMessage] = useState("");
  const name = `${analysis.repository.owner}-${analysis.repository.name}-guide`;
  const options = [
    {
      icon: FileText,
      name: "Markdown",
      hint: ".md",
      action: "Download",
      desc: "The whole guide as one file, with a link to every source file on GitHub.",
      run: () => (download(`${name}.md`, toMarkdown(analysis)), "The guide was downloaded."),
    },
    {
      icon: FileDown,
      name: "PDF",
      hint: "print",
      action: "Print or save",
      desc: "Opens your browser's print window. Choose “Save as PDF” to keep a copy.",
      run: () => (print(toHtml(analysis)), ""),
    },
    {
      icon: StickyNote,
      name: "Notion",
      hint: "clipboard",
      action: "Copy",
      desc: "Copies the guide. Paste it into a Notion page and the headings and lists are kept.",
      run: async () => {
        try {
          await navigator.clipboard.writeText(toMarkdown(analysis));
          return "The guide was copied. Paste it into a page in Notion.";
        } catch {
          return "Your browser blocked copying. Download the Markdown file instead.";
        }
      },
    },
    {
      icon: Sparkles,
      name: "Obsidian",
      hint: ".md",
      action: "Download",
      desc: "Markdown with properties at the top, ready to drop into a vault.",
      run: () => (
        download(`${name}-obsidian.md`, toMarkdown(analysis, true)),
        "The note was downloaded. Move it into your vault."
      ),
    },
  ];
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Exports"
        title="Take the guide with you"
        subtitle="Keep the reading order wherever you take notes."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((o) => (
          <div key={o.name} className="rounded-2xl surface-elevated p-6">
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
                <o.icon className="h-5 w-5 text-violet" />
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">{o.hint}</span>
            </div>
            <h2 className="mt-5 text-lg font-medium tracking-tight">{o.name}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{o.desc}</p>
            <Button
              className="mt-6"
              variant="subtle"
              size="sm"
              onClick={async () => setMessage(await o.run())}
            >
              {o.action}
            </Button>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-6 text-sm text-cyan">
        {message}
      </p>
    </div>
  );
}
