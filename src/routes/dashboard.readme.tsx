import { createFileRoute } from "@tanstack/react-router";
import { Check, Compass, FileText, X } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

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
*** Add File: src/routes/dashboard.concepts.tsx
import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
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
        eyebrow="Core concepts"
        title="Abstractions you must hold in your head"
        subtitle="The vocabulary the rest of the codebase assumes you already know."
      />
      <div className="grid gap-6">
        <Section eyebrow="Concept chain" title="Dependency between ideas">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
            {analysis.conceptChain.map((c, i) => (
              <li key={c} className="flex items-center gap-1.5">
                <span className="rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-1 text-[12px] text-foreground/90">
                  {c}
                </span>
                {i < analysis.conceptChain.length - 1 && (
                  <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section eyebrow="Glossary" title="Terms & abstractions">
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.concepts.map((c) => (
              <div key={c.name} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="text-sm font-medium text-foreground">{c.name}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{c.detail}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section eyebrow="Definitions" title="Glossary">
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.glossary.map((g) => (
              <div key={g.term} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="font-mono text-[13px] text-foreground">{g.term}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{g.definition}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
*** Add File: src/routes/dashboard.files.tsx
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
        subtitle="Ranked by architectural weight, not by size."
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

        <Section eyebrow="Important files" title="Ranked by architectural weight">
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
*** Add File: src/routes/dashboard.execution-flow.tsx
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronRight, Globe, Layers, Server, Workflow, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";
import type { FlowIcon } from "@/lib/types";

const ICONS: Record<FlowIcon, LucideIcon> = {
  trigger: Zap,
  scheduler: Workflow,
  reconciler: Layers,
  commit: Check,
  renderer: Server,
  host: Globe,
};

export const Route = createFileRoute("/dashboard/execution-flow")({
  component: ExecutionFlowPage,
});

function ExecutionFlowPage() {
  const analysis = useAnalysis();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Execution flow"
        title="How a single update travels through the system"
        subtitle="From trigger to paint — the sequence every change follows."
      />
      <div className="grid gap-6">
        <Section eyebrow="Sequence" title="Step by step">
          <ol className="grid gap-2">
            {analysis.executionFlow.map((f, i) => {
              const isOpen = open === i;
              const Icon = ICONS[f.icon];
              return (
                <li key={f.label} className="rounded-xl border border-white/5 bg-white/[0.02]">
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 px-4 py-3 text-left"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[11px] text-cyan">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Icon className="h-4 w-4 shrink-0 text-violet" />
                    <span className="flex-1 text-sm font-medium text-foreground">{f.label}</span>
                    <ChevronRight
                      className={"h-4 w-4 text-muted-foreground transition-transform " + (isOpen ? "rotate-90" : "")}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/5 px-4 py-3 pl-16 text-[13px] leading-relaxed text-muted-foreground">
                      {f.detail}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </Section>

        <Section eyebrow="Dependencies" title="How the packages depend on one another">
          <div className="grid gap-3">
            {analysis.dependencies.map((r) => (
              <div key={r.role} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] sm:items-center">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{r.role}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {r.items.map((it) => (
                    <li key={it} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-foreground/85">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
*** Add File: src/routes/dashboard.interview.tsx
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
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
        eyebrow="Interview prep"
        title="What you'll be able to explain"
        subtitle="Prompts drawn directly from the architecture you're studying."
      />
      <div className="grid gap-6">
        <Section eyebrow="Skills unlocked" title="After the current learning path">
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
*** Add File: src/routes/dashboard.fingerprint.tsx
import { createFileRoute } from "@tanstack/react-router";
import { GitBranch, Radio } from "lucide-react";
import { PageHeader, DashboardSection as Section } from "./dashboard.index";
import { useAnalysis } from "@/lib/analysis-context";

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
            <GitBranch className="h-3.5 w-3.5" /> {analysis.repository.branch}
          </div>
        }
      >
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