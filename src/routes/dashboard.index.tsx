import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Compass, Layers, Network, PlayCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";
import type { RepoPilotAnalysis } from "@/lib/types";

export const Route = createFileRoute("/dashboard/")({
  component: OverviewPage,
});

function OverviewPage() {
  const analysis = useAnalysis();
  const { owner, name } = analysis.repository;
  const title = owner && name ? `${owner} / ${name}` : "No repository analysed yet";

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="System overview"
        title={title}
        subtitle="A navigable mental model of this codebase — understand systems, not files."
      />

      <div className="grid gap-6">
        <RepositorySummary analysis={analysis} />
        <QuickMetrics analysis={analysis} />
        <StartHereCard analysis={analysis} />
        <ContinueLearning analysis={analysis} />
        <ArchitecturePreview analysis={analysis} />
        <ProgressSnapshot analysis={analysis} />
      </div>
    </div>
  );
}

/* ───────────────────────────  Repository Summary  ─────────────────────── */

function RepositorySummary({ analysis }: { analysis: RepoPilotAnalysis }) {
  return (
    <Section
      eyebrow="Repository summary"
      title="What this system exists to do"
    >
      {analysis.purpose.summary ? (
        <p className="max-w-3xl text-[15px] leading-relaxed text-foreground/85">
          {analysis.purpose.summary}
        </p>
      ) : (
        <EmptyState hint="A system summary will appear here after analysis." />
      )}
      <ul className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        {analysis.purpose.bullets.map((b) => (
          <li key={b} className="flex items-start gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" />
            <span className="text-[13px] leading-relaxed">{b}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ─────────────────────────────  Quick Metrics  ────────────────────────── */

function QuickMetrics({ analysis }: { analysis: RepoPilotAnalysis }) {
  const r = analysis.repository;
  const items = [
    { label: "Primary language", value: r.primaryLanguage ?? "—" },
    { label: "Repository type", value: r.type ?? "—" },
    { label: "Complexity", value: r.complexityScore != null ? `${r.complexityScore} / 100` : "—" },
    { label: "Est. learning time", value: r.estimatedLearningTime ?? "—" },
  ];
  return (
    <Section eyebrow="Quick metrics" title="At a glance">
      {items.every((i) => i.value === "—") ? (
        <EmptyState
          title="Repository metrics will appear after analysis."
          hint="Paste a GitHub repository to begin."
        />
      ) : (
      <div className="grid gap-y-4 gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i) => (
          <div key={i.label}>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{i.label}</p>
            <p className="mt-1 text-[14px] leading-relaxed text-foreground/90">{i.value}</p>
          </div>
        ))}
      </div>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/fingerprint">
            View full fingerprint <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </Section>
  );
}

/* ───────────────────────────  Start Here Card  ────────────────────────── */

function StartHereCard({ analysis }: { analysis: RepoPilotAnalysis }) {
  const { minutes, steps } = analysis.startHere;
  return (
    <Section
      eyebrow="Start here"
      title={minutes > 0 ? `If you have ${minutes} minutes` : "Your first 30 minutes"}
      hint="The shortest path to a useful mental model"
    >
      {steps.length === 0 && (
        <EmptyState hint="A shortest-path reading plan will appear here after analysis." />
      )}
      <ol className="grid gap-2">
        {steps.map((step, i) => (
          <li
            key={step}
            className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[11px] text-cyan">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-[13px] leading-relaxed text-foreground/90">{step}</span>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild variant="brand" size="sm">
          <Link to="/read">
            <PlayCircle className="h-3.5 w-3.5" /> Start reading
          </Link>
        </Button>
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/learning-path">
            Full learning path <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </Section>
  );
}

/* ──────────────────────────  Continue Learning  ───────────────────────── */

function ContinueLearning({ analysis }: { analysis: RepoPilotAnalysis }) {
  const next = analysis.learningJourney.find((s) => !s.done) ?? analysis.learningJourney[0];
  const upcoming = analysis.learningJourney
    .filter((s) => !s.done && s.n !== next?.n)
    .slice(0, 2);

  return (
    <Section
      eyebrow="Continue learning"
      title="Pick up where you left off"
      right={
        <Link
          to="/dashboard/learning-path"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          View all stages →
        </Link>
      }
    >
      {!next ? (
        <EmptyState hint="Your learning journey will appear here after analysis." />
      ) : (
      <div className="grid items-center gap-6 rounded-2xl border border-cyan/15 bg-cyan/[0.03] p-5 md:grid-cols-[auto_1fr_auto]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan/30 bg-cyan/[0.05] font-mono text-sm text-cyan">
          {next.n}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-mono text-[13px] text-foreground">{next.file}</p>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
              {next.difficulty}
            </span>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
              {next.time}
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{next.reason}</p>
        </div>
        <Button asChild variant="brand" size="sm">
          <Link to="/read">
            Resume <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      )}

      {next && upcoming.length > 0 && (
        <div className="mt-4 grid gap-2">
          {upcoming.map((s) => (
            <div
              key={s.n}
              className="grid items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 sm:grid-cols-[auto_1fr_auto]"
            >
              <span className="font-mono text-[11px] text-muted-foreground">{s.n}</span>
              <p className="truncate font-mono text-[12px] text-foreground/80">{s.file}</p>
              <span className="text-[11px] text-muted-foreground">{s.time}</span>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

/* ─────────────────────────  Architecture Preview  ─────────────────────── */

function ArchitecturePreview({ analysis }: { analysis: RepoPilotAnalysis }) {
  return (
    <Section
      eyebrow="Architecture preview"
      title="The moving parts and how they compose"
      right={
        <Link
          to="/dashboard/architecture"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Open architecture map →
        </Link>
      }
    >
      {analysis.architecture.length === 0 && (
        <EmptyState hint="Architecture will appear here after analysis." />
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {analysis.architecture.slice(0, 6).map((a) => (
          <div
            key={a.label}
            className="group rounded-2xl border border-white/5 bg-card/40 p-4 transition-colors hover:border-white/10 hover:bg-card/60"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-cyan" />
              <p className="text-sm font-medium">{a.label}</p>
            </div>
            <p className="mt-2 font-mono text-[11px] text-muted-foreground">{a.note}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground/90">{a.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/execution-flow">
            <Compass className="h-3.5 w-3.5" /> Execution flow
          </Link>
        </Button>
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/files">
            <Sparkles className="h-3.5 w-3.5" /> Entry points & files
          </Link>
        </Button>
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/concepts">
            <Network className="h-3.5 w-3.5" /> Core concepts
          </Link>
        </Button>
      </div>
    </Section>
  );
}

/* ──────────────────────────  Progress Snapshot  ───────────────────────── */

function ProgressSnapshot({ analysis }: { analysis: RepoPilotAnalysis }) {
  const p = analysis.progress;
  return (
    <Section
      eyebrow="Progress snapshot"
      title="Where you stand"
      right={
        <Link
          to="/dashboard/progress"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Full progress →
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Overall" value={`${p.overall}%`} hint="of learning path" />
        <Metric label="Files completed" value={String(p.filesCompleted)} hint={`of ${p.totalFiles}`} />
        <Metric label="Hours studied" value={p.hoursStudied} hint="last 14 days" />
      </div>

      <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full"
          style={{ width: `${p.overall}%`, background: "var(--gradient-accent)" }}
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/readme">
            Why RepoPilot vs README <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
        <Button asChild variant="subtle" size="sm">
          <Link to="/dashboard/interview">
            Interview prep <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </Section>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
      <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

/* ───────────────────────────────  Primitives  ─────────────────────────── */

export function Section({
  eyebrow,
  title,
  hint,
  right,
  children,
}: {
  eyebrow: string;
  title: string;
  hint?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl surface-elevated p-6 md:p-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
          <h2 className="mt-2 text-lg font-medium tracking-tight sm:text-xl">{title}</h2>
          {hint && <p className="mt-1 text-[12px] text-muted-foreground/80">{hint}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-10">
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

export { Section as DashboardSection };