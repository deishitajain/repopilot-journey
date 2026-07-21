import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { z } from "zod";
import { AuroraBackground } from "@/components/aurora-background";
import { BrandMark } from "@/components/brand-mark";

const searchSchema = z.object({
  repo: z.string().optional(),
});

export const Route = createFileRoute("/loading")({
  validateSearch: (search) => searchSchema.parse(search),
  component: LoadingPage,
});

const CHECKS = [
  "Downloading repository",
  "Detecting framework & structure",
  "Ignoring tests, lockfiles and generated code",
  "Identifying architecture-relevant files",
  "Mapping dependency graph",
  "Deriving learning stages",
  "Preparing checkpoints",
];

const INTEL_TARGETS = {
  total: 8412,
  ignored: 6104,
  relevant: 384,
  selected: 34,
  stages: 7,
};

function LoadingPage() {
  const { repo } = Route.useSearch();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= CHECKS.length) {
      const t = setTimeout(() => navigate({ to: "/dashboard" }), 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 900);
    return () => clearTimeout(t);
  }, [step, navigate]);

  const pct = Math.min(100, Math.round((step / CHECKS.length) * 100));
  const remainingSec = Math.max(1, Math.ceil((CHECKS.length - step) * 0.9));
  const progress = Math.min(1, step / CHECKS.length);
  const intel = {
    total: Math.round(INTEL_TARGETS.total * Math.min(1, progress * 1.6)),
    ignored: step >= 2 ? Math.round(INTEL_TARGETS.ignored * Math.min(1, (progress - 0.2) * 1.6)) : 0,
    relevant: step >= 3 ? Math.round(INTEL_TARGETS.relevant * Math.min(1, (progress - 0.35) * 1.8)) : 0,
    selected: step >= 5 ? Math.round(INTEL_TARGETS.selected * Math.min(1, (progress - 0.6) * 2.5)) : 0,
    stages: step >= 6 ? INTEL_TARGETS.stages : 0,
  };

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
              {repo?.replace(/^https?:\/\//, "") ?? "github.com/facebook/react"}
            </span>
          </h1>
          <p className="mt-3 max-w-lg text-sm text-muted-foreground">
            We're mapping the architecture and building a personalized reading
            order. This usually takes under a minute.
          </p>

          <ul className="mt-10 space-y-2.5">
            {CHECKS.map((label, i) => {
              const state =
                i < step ? "done" : i === step ? "active" : "pending";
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
              <IntelStat label="Files discovered" value={intel.total} />
              <IntelStat label="Ignored" value={intel.ignored} hint="tests · lockfiles · vendor" />
              <IntelStat label="Architecture-relevant" value={intel.relevant} />
              <IntelStat label="Selected" value={intel.selected} accent />
              <IntelStat label="Learning stages" value={intel.stages} accent />
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-mono">{pct}%</span>
            <span>
              Est. {remainingSec}s remaining
            </span>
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
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <motion.p
        key={value}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={
          "mt-1.5 font-mono text-lg tabular-nums " +
          (accent ? "text-cyan" : "text-foreground")
        }
      >
        {value.toLocaleString()}
      </motion.p>
      {hint && (
        <p className="mt-0.5 text-[10px] text-muted-foreground/80">{hint}</p>
      )}
    </div>
  );
}