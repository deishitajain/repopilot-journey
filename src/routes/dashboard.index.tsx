import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Check,
  ChevronRight,
  Compass,
  Database,
  EyeOff,
  FileCode,
  FileText,
  GitBranch,
  Globe,
  Layers,
  Network,
  Radio,
  Server,
  Sparkles,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard/")({
  component: OverviewPage,
});

function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="System overview"
        title="facebook / react"
        subtitle="A navigable mental model of this codebase — understand systems, not files."
      />

      <div className="grid gap-6">
        <Purpose />
        <ExecutiveSummary />
        <ExecutionFlow />
        <ArchitectureOverview />
        <EntryPoints />
        <LearningJourneyPreview />
        <CoreConcepts />
        <ImportantFiles />
        <IgnoreForNow />
        <DependencyRelationships />
        <SkillsUnlocked />
        <KnowledgeCoverage />
        <WhyRepoPilot />
        <RepositoryFingerprint />
      </div>
    </div>
  );
}

/* ────────────────────────────────  1. PURPOSE  ──────────────────────────────── */

function Purpose() {
  return (
    <Section
      eyebrow="01 · Repository purpose"
      title="What this system exists to do"
    >
      <p className="max-w-3xl text-[15px] leading-relaxed text-foreground/85">
        React is a runtime for building user interfaces from small, composable
        units of state and rendering. Its boundary is deliberately narrow:
        it owns the reconciliation of a declarative UI tree and delegates the
        act of painting to pluggable renderers (DOM, Native, test).
      </p>
      <ul className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <BulletRow>Owns the reconciliation algorithm and scheduling model</BulletRow>
        <BulletRow>Delegates rendering to platform-specific renderers</BulletRow>
        <BulletRow>Exposes a stable public component and hooks API</BulletRow>
        <BulletRow>Does not own routing, data fetching, or styling</BulletRow>
      </ul>
    </Section>
  );
}

/* ─────────────────────────────  2. EXECUTIVE SUMMARY  ───────────────────────── */

function ExecutiveSummary() {
  const items = [
    { label: "Main architecture", value: "Monorepo · package-per-renderer with a shared reconciler core" },
    { label: "Primary technologies", value: "JavaScript · TypeScript · Flow · Rollup" },
    { label: "Execution model", value: "Cooperative work loop with prioritized units of work (Fibers)" },
    { label: "Boundaries", value: "React → Reconciler → Renderer(s) → Host platform" },
  ];
  return (
    <Section
      eyebrow="02 · Executive summary"
      title="Five minutes to orient"
      hint="If you only had five minutes"
    >
      <div className="grid gap-y-4 gap-x-8 sm:grid-cols-2">
        {items.map((i) => (
          <div key={i.label}>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{i.label}</p>
            <p className="mt-1 text-[14px] leading-relaxed text-foreground/90">{i.value}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ─────────────────────────────  3. EXECUTION FLOW  ─────────────────────────── */

const FLOW = [
  {
    label: "Trigger",
    icon: Zap,
    detail: "User interaction, setState, or scheduled effect requests an update on a Fiber root.",
  },
  {
    label: "Scheduler",
    icon: Workflow,
    detail: "Work is prioritized (lane model), then handed to the reconciler in cooperative slices.",
  },
  {
    label: "Reconciler",
    icon: Layers,
    detail: "Begin/complete work walks the Fiber tree, diffs children, and marks effects.",
  },
  {
    label: "Commit",
    icon: Check,
    detail: "Mutation, layout, and passive phases apply changes and fire effects in order.",
  },
  {
    label: "Renderer",
    icon: Server,
    detail: "The DOM (or Native) renderer translates committed effects into host operations.",
  },
  {
    label: "Host",
    icon: Globe,
    detail: "The browser paints. Subsequent events feed back into the scheduler.",
  },
];

function ExecutionFlow() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section
      eyebrow="03 · Execution flow"
      title="How a single update travels through the system"
    >
      <ol className="grid gap-2">
        {FLOW.map((f, i) => {
          const isOpen = open === i;
          return (
            <li key={f.label} className="rounded-xl border border-white/5 bg-white/[0.02]">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center gap-4 px-4 py-3 text-left"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[11px] text-cyan">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <f.icon className="h-4 w-4 shrink-0 text-violet" />
                <span className="flex-1 text-sm font-medium text-foreground">{f.label}</span>
                <ChevronRight
                  className={
                    "h-4 w-4 text-muted-foreground transition-transform " +
                    (isOpen ? "rotate-90" : "")
                  }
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
  );
}

/* ────────────────────────  4. ARCHITECTURE OVERVIEW  ─────────────────────── */

const ARCH = [
  { label: "Public API", icon: Sparkles, note: "packages/react", detail: "Component types, hooks, and JSX runtime — the stable surface user code depends on." },
  { label: "Reconciler", icon: Layers, note: "packages/react-reconciler", detail: "The Fiber tree, work loop, and commit phases. Platform-agnostic core." },
  { label: "Scheduler", icon: Workflow, note: "packages/scheduler", detail: "Priority lanes and cooperative time-slicing for units of work." },
  { label: "DOM renderer", icon: Globe, note: "packages/react-dom", detail: "Translates reconciler output into DOM mutations and event handling." },
  { label: "Server renderer", icon: Server, note: "packages/react-server", detail: "Streams UI as HTML/RSC payloads for server-driven rendering." },
  { label: "Shared internals", icon: Boxes, note: "packages/shared", detail: "Feature flags, invariants, and utilities used across all packages." },
];

function ArchitectureOverview() {
  return (
    <Section
      eyebrow="04 · Architecture overview"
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ARCH.map((a) => (
          <div
            key={a.label}
            className="group rounded-2xl border border-white/5 bg-card/40 p-4 transition-colors hover:border-white/10 hover:bg-card/60"
          >
            <div className="flex items-center gap-2.5">
              <a.icon className="h-4 w-4 text-cyan" />
              <p className="text-sm font-medium">{a.label}</p>
            </div>
            <p className="mt-2 font-mono text-[11px] text-muted-foreground">{a.note}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground/90">{a.detail}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────────────  5. ENTRY POINTS  ──────────────────────────── */

const ENTRIES = [
  { path: "packages/react/src/React.js", why: "Public re-exports — the boundary between user code and the library." },
  { path: "packages/react-dom/src/client/ReactDOMRoot.js", why: "Where createRoot lives — the DOM's entry into the reconciler." },
  { path: "packages/react-reconciler/src/ReactFiberWorkLoop.js", why: "The scheduler's callback lands here to begin any unit of work." },
  { path: "packages/react-server/src/ReactFlightServer.js", why: "Server components enter the pipeline through this module." },
];

function EntryPoints() {
  return (
    <Section
      eyebrow="05 · Entry points"
      title="Where execution begins — and why"
    >
      <div className="grid gap-2">
        {ENTRIES.map((e) => (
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
  );
}

/* ─────────────────────────  6. LEARNING JOURNEY PREVIEW  ──────────────────── */

const NEXT_STEPS = [
  {
    n: "01",
    file: "packages/react/src/React.js",
    difficulty: "Foundational",
    prereq: "None",
    reason: "Establishes the mental model before the reconciler internals.",
  },
  {
    n: "02",
    file: "packages/react-reconciler/src/ReactFiber.js",
    difficulty: "Intermediate",
    prereq: "Public API surface",
    reason: "The Fiber data structure — the unit every later file operates on.",
  },
  {
    n: "03",
    file: "packages/react-reconciler/src/ReactFiberWorkLoop.js",
    difficulty: "Advanced",
    prereq: "Fiber model",
    reason: "Scheduling and the commit phase — execution flow on top of the model.",
  },
];

function LearningJourneyPreview() {
  return (
    <Section
      eyebrow="06 · Learning journey"
      title="Your reading order"
      right={
        <Link
          to="/dashboard/learning-path"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          View all stages →
        </Link>
      }
    >
      <div className="grid gap-3">
        {NEXT_STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="group grid items-center gap-6 rounded-2xl border border-white/5 bg-white/[0.02] p-5 md:grid-cols-[auto_1fr_auto]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] font-mono text-sm text-cyan">
              {s.n}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-mono text-[13px] text-foreground">{s.file}</p>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
                  {s.difficulty}
                </span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
                  requires · {s.prereq}
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                {s.reason}
              </p>
            </div>
            <Button asChild variant="subtle" size="sm">
              <Link to="/read">
                Start reading <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────────────  7. CORE CONCEPTS  ─────────────────────────── */

const CONCEPTS = [
  { name: "Fiber", detail: "The unit of work — a node in the internal tree representing a component instance and its state." },
  { name: "Work loop", detail: "Cooperative loop that yields to the browser between units so rendering never blocks input." },
  { name: "Lanes", detail: "Priority buckets used by the scheduler to decide which pending updates get committed first." },
  { name: "Reconciliation", detail: "The diffing algorithm that turns a new element tree into a set of effects to apply." },
  { name: "Renderer boundary", detail: "The pluggable seam where the reconciler hands off effects to a host platform." },
  { name: "Hooks dispatcher", detail: "Per-render indirection that routes hook calls to the correct implementation for the current phase." },
];

function CoreConcepts() {
  return (
    <Section
      eyebrow="07 · Core concepts"
      title="Abstractions you must hold in your head"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {CONCEPTS.map((c) => (
          <div key={c.name} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="text-sm font-medium text-foreground">{c.name}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{c.detail}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ──────────────────────────  8. IMPORTANT FILES  ────────────────────────── */

const IMPORTANT = [
  {
    path: "packages/react-reconciler/src/ReactFiber.js",
    purpose: "Defines the Fiber node — the runtime shape of every element in the tree.",
    before: "React.js",
    after: "ReactFiberWorkLoop.js",
  },
  {
    path: "packages/react-reconciler/src/ReactFiberWorkLoop.js",
    purpose: "Coordinates begin/complete work and orchestrates the commit phases.",
    before: "ReactFiber.js",
    after: "ReactFiberBeginWork.js",
  },
  {
    path: "packages/react-reconciler/src/ReactFiberBeginWork.js",
    purpose: "Where reconciliation actually happens — element diffing per Fiber type.",
    before: "ReactFiberWorkLoop.js",
    after: "ReactDOMRoot.js",
  },
  {
    path: "packages/react-dom/src/client/ReactDOMRoot.js",
    purpose: "The DOM's entry point into the reconciler — where updates become pixels.",
    before: "ReactFiberBeginWork.js",
    after: "ReactHooks.js",
  },
];

function ImportantFiles() {
  return (
    <Section
      eyebrow="08 · Important files"
      title="Ranked by architectural weight — not size"
    >
      <div className="grid gap-2">
        {IMPORTANT.map((f) => (
          <div key={f.path} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2">
              <FileCode className="h-3.5 w-3.5 text-cyan" />
              <p className="truncate font-mono text-[12px]">{f.path}</p>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{f.purpose}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span>
                Read before · <span className="font-mono text-foreground/80">{f.before}</span>
              </span>
              <span>
                Read after · <span className="font-mono text-foreground/80">{f.after}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ──────────────────────────  9. IGNORE FOR NOW  ─────────────────────────── */

const IGNORE = [
  { path: "packages/**/__tests__/", why: "Behavior specs — read after you understand the module they test." },
  { path: "fixtures/", why: "Playground apps for maintainers, not part of the runtime." },
  { path: "scripts/", why: "Release, benchmarking, and codegen — orthogonal to the runtime story." },
  { path: "packages/*/npm/", why: "Publish shims — thin re-exports, no logic worth reading." },
  { path: "packages/react-devtools*/", why: "Separate product; only touch it if devtools is the focus." },
];

function IgnoreForNow() {
  return (
    <Section
      eyebrow="09 · Ignore for now"
      title="Paths that will only slow you down"
      hint="Explicit non-reading list"
    >
      <div className="grid gap-2">
        {IGNORE.map((i) => (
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
  );
}

/* ─────────────────────  10. DEPENDENCY RELATIONSHIPS  ───────────────────── */

function DependencyRelationships() {
  const rows = [
    { role: "Core modules", items: ["react-reconciler", "scheduler", "react"] },
    { role: "Leaf modules", items: ["react-dom", "react-native-renderer", "react-test-renderer"] },
    { role: "Shared utilities", items: ["shared", "shared/ReactSharedInternals"] },
    { role: "Critical path", items: ["React → Reconciler → Scheduler → Renderer"] },
  ];
  return (
    <Section
      eyebrow="10 · Dependency relationships"
      title="How the packages depend on one another"
      right={
        <Link
          to="/dashboard/architecture"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Open dependency graph →
        </Link>
      }
    >
      <div className="grid gap-3">
        {rows.map((r) => (
          <div key={r.role} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] sm:items-center">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{r.role}</p>
            <ul className="flex flex-wrap gap-1.5">
              {r.items.map((it) => (
                <li
                  key={it}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-foreground/85"
                >
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────────  11. SKILLS UNLOCKED  ──────────────────────────── */

const SKILLS = [
  "The update lifecycle end-to-end",
  "Fiber tree and the work loop",
  "Priority lanes and scheduling",
  "Renderer boundary and effects",
  "Hooks dispatcher and state",
];

function SkillsUnlocked() {
  return (
    <Section
      eyebrow="What you'll understand after 60 minutes"
      title="Skills unlocked on the current learning path"
    >
      <ul className="grid gap-2 sm:grid-cols-2">
        {SKILLS.map((s) => (
          <li
            key={s}
            className="flex items-center gap-2.5 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-[13px] text-foreground/90"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-cyan/40 bg-cyan/[0.06]">
              <Check className="h-3 w-3 text-cyan" />
            </span>
            {s}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ────────────────────────  KNOWLEDGE COVERAGE  ──────────────────────────── */

function KnowledgeCoverage() {
  const rows = [
    { label: "Repository scanned", pct: 100 },
    { label: "Architecture understood", pct: 92 },
    { label: "Learning path generated", pct: 100 },
    { label: "Dependencies mapped", pct: 87 },
    { label: "Critical files identified", pct: 96 },
  ];
  return (
    <Section
      eyebrow="Knowledge coverage"
      title="What RepoPilot has understood so far"
      right={
        <Link
          to="/dashboard/progress"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Full progress →
        </Link>
      }
    >
      <div className="grid gap-3">
        {rows.map((r) => (
          <div key={r.label} className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
            <p className="text-[13px] text-foreground/90">{r.label}</p>
            <div className="h-1 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full"
                style={{ width: `${r.pct}%`, background: "var(--gradient-accent)" }}
              />
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">{r.pct}%</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ─────────────────────────  WHY REPOPILOT VS README  ─────────────────────── */

function WhyRepoPilot() {
  const readme = ["What the project is", "Installation & getting started", "Feature highlights", "Public APIs"];
  const repopilot = [
    "System architecture and boundaries",
    "Execution flow across modules",
    "Curated reading order",
    "Dependency graph and critical paths",
    "Core abstractions to hold in your head",
    "Internal knowledge, not marketing",
  ];
  return (
    <Section
      eyebrow="Why RepoPilot instead of a README"
      title="Different questions, different tools"
    >
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium">README answers</p>
          </div>
          <ul className="mt-4 grid gap-2">
            {readme.map((r) => (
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
            {repopilot.map((r) => (
              <li key={r} className="flex items-start gap-2 text-[13px] text-foreground/90">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

/* ────────────────────────  REPOSITORY FINGERPRINT  ───────────────────────── */

function RepositoryFingerprint() {
  const fields: { label: string; value: string; mono?: boolean }[] = [
    { label: "Stars", value: "228k" },
    { label: "Primary language", value: "JavaScript" },
    { label: "Also present", value: "TypeScript · Flow", mono: true },
    { label: "Framework", value: "React 19 (reconciler)" },
    { label: "Repository type", value: "Monorepo · 34 packages" },
    { label: "Repo size", value: "218 MB · 8,412 files" },
    { label: "Complexity score", value: "82 / 100" },
    { label: "Health score", value: "92 / 100" },
    { label: "Estimated learning time", value: "14h 20m" },
  ];
  return (
    <Section
      eyebrow="Repository fingerprint"
      title="Metadata, kept out of the way"
      hint="For reference"
      right={
        <div className="hidden items-center gap-2 text-[11px] text-muted-foreground sm:flex">
          <GitBranch className="h-3.5 w-3.5" /> main
        </div>
      }
    >
      <div className="grid gap-y-4 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((f) => (
          <div key={f.label}>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{f.label}</p>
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

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/5 pt-5 text-[11px] text-muted-foreground">
        <Radio className="h-3.5 w-3.5 text-muted-foreground/70" />
        Sourced from GitHub · Additional knowledge sources coming as RepoPilot expands beyond source repositories.
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="subtle" size="sm">
          <Link to="/read">
            <BookOpen className="h-3.5 w-3.5" /> Continue reading
          </Link>
        </Button>
        <Button asChild variant="brand" size="sm">
          <Link to="/dashboard/architecture">
            <Network className="h-3.5 w-3.5" /> Open architecture map
          </Link>
        </Button>
      </div>
    </Section>
  );
}

/* ───────────────────────────────  PRIMITIVES  ────────────────────────────── */

function Section({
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

function BulletRow({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" />
      <span className="text-[13px] leading-relaxed">{children}</span>
    </li>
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
// Silence unused import warning for icons reserved for near-term sections.
void Database;