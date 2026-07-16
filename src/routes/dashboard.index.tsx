import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Gauge,
  GitBranch,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard/")({
  component: OverviewPage,
});

const NEXT_STEPS = [
  {
    n: "01",
    file: "packages/react/src/React.js",
    difficulty: "Foundational",
    time: "8 min",
    reason:
      "Entry point that re-exports the public React surface. Establishes the mental model before diving into the reconciler.",
  },
  {
    n: "02",
    file: "packages/react-reconciler/src/ReactFiberBeginWork.js",
    difficulty: "Advanced",
    time: "18 min",
    reason:
      "The heart of the fiber tree. Read after understanding how work is scheduled.",
  },
  {
    n: "03",
    file: "packages/react-dom/src/client/ReactDOMRoot.js",
    difficulty: "Intermediate",
    time: "12 min",
    reason:
      "Bridges React with the DOM. Explains how updates flow from JSX to pixels.",
  },
];

function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Overview"
        title="facebook / react"
        subtitle="An architectural walk-through, prepared for you."
      />

      <RepoCard />
      <RepositoryFingerprint />

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Learning path</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The next three files in your personalized reading order.
            </p>
          </div>
          <Link
            to="/dashboard/learning-path"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            View all steps →
          </Link>
        </div>

        <div className="grid gap-3">
          {NEXT_STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group grid items-center gap-6 rounded-2xl surface-elevated p-6 md:grid-cols-[auto_1fr_auto]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] font-mono text-sm text-cyan">
                {s.n}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-mono text-[13px] text-foreground">
                    {s.file}
                  </p>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
                    {s.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {s.time}
                  </span>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {s.reason}
                </p>
              </div>
              <Button asChild variant="subtle" size="sm">
                <Link to="/read">
                  Start learning <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

function RepositoryFingerprint() {
  const fields: { label: string; value: string; mono?: boolean }[] = [
    { label: "Languages", value: "JavaScript · TypeScript · Flow", mono: true },
    { label: "Framework", value: "React 19 (reconciler)" },
    { label: "Repository type", value: "Monorepo · 34 packages" },
    { label: "Estimated learning time", value: "14h 20m" },
    { label: "Difficulty", value: "Advanced" },
  ];
  const concepts = [
    "Fiber tree",
    "Work loop",
    "Reconciliation",
    "Scheduler",
    "Renderer boundary",
    "Hooks dispatcher",
    "Suspense",
  ];
  return (
    <section className="mt-6 rounded-3xl surface-elevated p-8">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Repository fingerprint
          </p>
          <h3 className="mt-2 text-lg font-medium tracking-tight">
            What we understood about this codebase
          </h3>
        </div>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          derived from architecture
        </p>
      </div>

      <div className="mt-6 grid gap-y-4 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((f) => (
          <div key={f.label}>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {f.label}
            </p>
            <p
              className={
                "mt-1 text-[14px] text-foreground " + (f.mono ? "font-mono text-[13px]" : "")
              }
            >
              {f.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Core architectural concepts
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {concepts.map((c) => (
            <li
              key={c}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[12px] text-foreground/85"
            >
              {c}
            </li>
          ))}
        </ul>
      </div>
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
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-2 max-w-xl text-[15px] text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function RepoCard() {
  const stats = [
    { label: "Stars", value: "228k", icon: Star },
    { label: "Language", value: "JavaScript" },
    { label: "Framework", value: "React 19" },
    { label: "Difficulty", value: "Advanced" },
    { label: "Est. learning", value: "14h 20m", icon: Clock },
    { label: "Health score", value: "92 / 100", icon: Gauge, accent: true },
  ];
  return (
    <div className="relative overflow-hidden rounded-3xl surface-elevated p-8">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px opacity-70"
        style={{ background: "var(--gradient-accent)" }}
      />
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground">
            <GitBranch className="h-3.5 w-3.5" /> main
          </div>
          <h2 className="mt-4 font-mono text-2xl tracking-tight">
            facebook <span className="text-muted-foreground">/</span> react
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            The library for web and native user interfaces. Analyzed and mapped
            into an architectural learning path.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="subtle" size="sm">
            <BookOpen className="h-3.5 w-3.5" /> Continue reading
          </Button>
          <Button variant="brand" size="sm">
            Open architecture
          </Button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/5 bg-white/5 sm:grid-cols-3 md:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-card px-5 py-4">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {s.label}
            </p>
            <p
              className={
                "mt-1 text-[15px] font-medium " +
                (s.accent ? "text-cyan" : "text-foreground")
              }
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}