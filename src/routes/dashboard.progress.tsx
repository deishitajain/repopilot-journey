import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageHeader } from "./dashboard.index";

export const Route = createFileRoute("/dashboard/progress")({
  component: ProgressPage,
});

const CONCEPTS = [
  { name: "Component model", mastery: 92 },
  { name: "Hooks & effects", mastery: 78 },
  { name: "Reconciliation", mastery: 46 },
  { name: "Concurrent rendering", mastery: 22 },
  { name: "Suspense & transitions", mastery: 12 },
];

const UPCOMING = [
  "Server components",
  "The scheduler package",
  "Hydration errors",
  "React DevTools integration",
];

function ProgressPage() {
  const overall = 34;
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Progress"
        title="Your understanding, at a glance."
        subtitle="A quiet, honest view — no streaks, no confetti."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <ProgressRing value={overall} label="Overall" hint="of learning path" />
        <StatCard label="Files completed" value="12" hint="of 34" />
        <StatCard label="Hours studied" value="6.4h" hint="last 14 days" />
      </div>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl surface-elevated p-6">
          <h3 className="text-sm font-medium tracking-tight">Concept mastery</h3>
          <ul className="mt-5 space-y-4">
            {CONCEPTS.map((c, i) => (
              <li key={c.name}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-foreground">{c.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {c.mastery}%
                  </span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${c.mastery}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: "var(--gradient-accent)" }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl surface-elevated p-6">
          <h3 className="text-sm font-medium tracking-tight">Upcoming concepts</h3>
          <ul className="mt-5 space-y-3">
            {UPCOMING.map((u) => (
              <li
                key={u}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm"
              >
                <span>{u}</span>
                <span className="text-xs text-muted-foreground">queued</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function ProgressRing({
  value,
  label,
  hint,
}: {
  value: number;
  label: string;
  hint: string;
}) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="rounded-2xl surface-elevated p-6">
      <div className="flex items-center gap-5">
        <svg width="110" height="110" viewBox="0 0 110 110" className="shrink-0">
          <defs>
            <linearGradient id="pr" x1="0" y1="0" x2="110" y2="110">
              <stop offset="0%" stopColor="oklch(0.72 0.17 290)" />
              <stop offset="100%" stopColor="oklch(0.82 0.09 210)" />
            </linearGradient>
          </defs>
          <circle cx="55" cy="55" r={r} stroke="oklch(1 0 0 / 0.08)" strokeWidth="6" fill="none" />
          <motion.circle
            cx="55"
            cy="55"
            r={r}
            stroke="url(#pr)"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeOut" }}
            transform="rotate(-90 55 55)"
          />
        </svg>
        <div>
          <p className="text-3xl font-semibold tracking-tight">{value}%</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl surface-elevated p-6">
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}