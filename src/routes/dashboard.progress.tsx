import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageHeader } from "./dashboard.index";
import { duration, useAnalysis, useProgress } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/progress")({
  component: ProgressPage,
});

function ProgressPage() {
  const { journey } = useAnalysis();
  const p = useProgress();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Progress"
        title="How far you have read"
        subtitle="Saved in this browser, so you can stop and come back."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <ProgressRing value={p.percent} label="Overall" hint="of the reading order" />
        <StatCard label="Files read" value={String(p.finished)} hint={`of ${p.steps}`} />
        <StatCard
          label="Time left"
          value={duration(p.minutesLeft)}
          hint={`about ${duration(p.minutes)} done`}
        />
      </div>

      <section className="mt-10 rounded-2xl surface-elevated p-6">
        <h2 className="text-sm font-medium tracking-tight">Tick off what you have read</h2>
        <ul className="mt-4 divide-y divide-white/5">
          {journey.map((s) => (
            <li key={s.file}>
              <label className="flex cursor-pointer items-center gap-3 py-3 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[oklch(0.82_0.09_210)]"
                  checked={p.done.has(s.file)}
                  onChange={(e) => p.setDone(s.file, e.target.checked)}
                />
                <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{s.file}</span>
                <span className="text-xs text-muted-foreground">{s.minutes} min</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProgressRing({ value, label, hint }: { value: number; label: string; hint: string }) {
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
          <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl surface-elevated p-6">
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
