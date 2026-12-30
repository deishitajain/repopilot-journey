import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { z } from "zod";
import { AuroraBackground } from "@/components/aurora-background";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";
import { useAnalysisContext } from "@/lib/analysis-context";
import type { Stage } from "@/lib/github";
import { safeRepoUrl } from "@/lib/repo-url";

const searchSchema = z.object({
  // Untrusted URL search param: normalise to a safe github.com URL or the demo repo.
  repo: z
    .string()
    .max(300)
    .optional()
    .transform((value) => safeRepoUrl(value)),
});

export const Route = createFileRoute("/loading")({
  validateSearch: (search) => searchSchema.parse(search),
  component: LoadingPage,
});

const CHECKS: { stage: Stage; label: string }[] = [
  { stage: "find", label: "Finding the repository" },
  { stage: "list", label: "Listing its files" },
  { stage: "manifests", label: "Setting aside tests, generated files and assets" },
  { stage: "read", label: "Reading from the entry points outwards" },
  { stage: "map", label: "Working out the reading order" },
];

function LoadingPage() {
  const { repo } = Route.useSearch();
  const navigate = useNavigate();
  const { start, stage, counts, error } = useAnalysisContext();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    start(repo);
    setStarted(true);
  }, [start, repo]);

  const finished = started && stage === null && !error;
  useEffect(() => {
    if (!finished) return;
    const t = setTimeout(() => navigate({ to: "/dashboard", replace: true }), 350);
    return () => clearTimeout(t);
  }, [finished, navigate]);

  const step = finished
    ? CHECKS.length
    : Math.max(
        0,
        CHECKS.findIndex((c) => c.stage === stage),
      );
  const pct = Math.round((step / CHECKS.length) * 100);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-foreground">
        <h1 className="text-2xl font-semibold tracking-tight">This repository couldn't be read</h1>
        <p role="alert" className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {error}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="brand" onClick={() => start(repo)}>
            Try again
          </Button>
          <Button asChild variant="subtle">
            <Link to="/">Choose another</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <AuroraBackground intensity="subtle" />

      <div className="relative mx-auto flex min-h-screen max-w-2xl flex-col px-6 py-12">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-6 w-6" />
          <span className="text-[15px] font-semibold tracking-tight">RepoPilot</span>
        </div>

        <div className="flex flex-1 flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Preparing your journey
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Reading{" "}
            <span className="mt-1 block break-all font-mono text-[0.7em] text-cyan sm:mt-1.5 sm:text-[0.75em]">
              {repo.replace(/^https?:\/\//, "")}
            </span>
          </h1>
          <p className="mt-3 max-w-lg text-sm text-muted-foreground">
            RepoPilot is following the imports to see what depends on what. This usually takes a few
            seconds.
          </p>

          <ul className="mt-10 space-y-2.5">
            {CHECKS.map(({ label }, i) => {
              const state = i < step ? "done" : i === step ? "active" : "pending";
              return (
                <li
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-card/40 px-4 py-3 backdrop-blur-md"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-background/60">
                    <AnimatePresence mode="wait">
                      {state === "done" && (
                        <motion.span
                          key="done"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Check className="h-3.5 w-3.5 text-cyan" />
                        </motion.span>
                      )}
                      {state === "active" && (
                        <motion.span
                          key="loading"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-violet" />
                        </motion.span>
                      )}
                      {state === "pending" && (
                        <motion.span
                          key="pending"
                          className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
                        />
                      )}
                    </AnimatePresence>
                  </div>
                  <span
                    className={
                      state === "pending"
                        ? "text-sm text-muted-foreground/70"
                        : "text-sm text-foreground"
                    }
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-10">
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Repository intelligence
            </p>
            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:grid-cols-5">
              <IntelStat label="Files found" value={counts.total ?? 0} />
              <IntelStat label="Ignored" value={counts.ignored ?? 0} hint="tests, assets" />
              <IntelStat label="Source files" value={counts.source ?? 0} />
              <IntelStat label="Read" value={counts.read ?? 0} accent />
              <IntelStat label="In your guide" value={counts.selected ?? 0} accent />
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-mono">{pct}%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "var(--gradient-accent)" }}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function IntelStat({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-card/60 px-4 py-4 backdrop-blur-md">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <motion.p
        key={value}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={
          "mt-1.5 font-mono text-lg tabular-nums " + (accent ? "text-cyan" : "text-foreground")
        }
      >
        {value.toLocaleString()}
      </motion.p>
      {hint && <p className="mt-0.5 text-[10px] text-muted-foreground/80">{hint}</p>}
    </div>
  );
}
