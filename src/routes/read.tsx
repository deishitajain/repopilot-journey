import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Clock, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/lib/analysis-context";
import { EmptyState } from "@/components/empty-state";
import type { LearningStep } from "@/lib/types";

export const Route = createFileRoute("/read")({
  component: ReadingMode,
});

function ReadingMode() {
  const analysis = useAnalysis();
  const steps = analysis.learningJourney;
  const currentIndex = Math.max(
    0,
    steps.findIndex((s) => !s.done),
  );
  const step: LearningStep | undefined = steps[currentIndex];
  const nextStep = steps[currentIndex + 1];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-white/5">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            to="/dashboard/learning-path"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to path
          </Link>
          <p className="hidden font-mono text-xs text-muted-foreground sm:block">
            {step
              ? `step ${step.n} of ${String(steps.length).padStart(2, "0")}`
              : "no lesson yet"}
          </p>
          <Button variant="subtle" size="sm" disabled={!nextStep}>
            Next lesson <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {!step ? (
        <div className="mx-auto max-w-2xl px-6 py-16">
          <EmptyState
            title="No repository analysed yet."
            hint="Your learning journey will appear here after analysis."
          />
        </div>
      ) : (
        <Lesson
          step={step}
          nextStep={nextStep}
          index={currentIndex}
          total={steps.length}
        />
      )}
    </div>
  );
}

function Lesson({
  step,
  nextStep,
  index,
  total,
}: {
  step: LearningStep;
  nextStep: LearningStep | undefined;
  index: number;
  total: number;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const lesson = step.lesson;
  const pct = total > 0 ? Math.round((index / total) * 100) : 0;

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[220px_1fr_260px]">
      <aside className="hidden space-y-6 lg:block">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Progress</p>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full"
              style={{ width: `${pct}%`, background: "var(--gradient-accent)" }}
            />
          </div>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            {index} / {total}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Current</p>
          <p className="mt-2 break-all font-mono text-[13px]">{step.file}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Next</p>
          <p className="mt-2 break-all font-mono text-[13px] text-muted-foreground">
            {nextStep?.file ?? "—"}
          </p>
        </div>
      </aside>

      <article className="min-w-0 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Lesson {step.n}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {lesson?.title || step.file}
        </h1>

        <div className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:grid-cols-3">
          <PrelessonBlock label="Why this next" body={step.why || "—"} />
          <PrelessonBlock
            label="Required beforehand"
            body={step.prerequisites.length ? step.prerequisites.join(" · ") : "—"}
          />
          <PrelessonBlock
            label="After this lesson"
            body={step.keyTakeaways.length ? step.keyTakeaways.join(" · ") : "—"}
          />
        </div>

        {!lesson ? (
          <div className="mt-8">
            <EmptyState
              title="Lesson content will appear here."
              hint="The analysis for this file has not produced lesson content yet."
              showAction={false}
            />
          </div>
        ) : (
          <>
            {lesson.intro && (
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                {lesson.intro}
              </p>
            )}

            {lesson.sections.map((s) => (
              <div key={s.heading}>
                <h2 className="mt-10 text-lg font-medium tracking-tight">{s.heading}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
                {s.code && (
                  <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-5 font-mono text-[13px] leading-relaxed text-foreground/90">
                    {s.code}
                  </pre>
                )}
              </div>
            ))}

            {lesson.callout && (
              <div className="mt-6 flex gap-3 rounded-xl border border-white/10 bg-card/50 p-5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <span className="text-foreground">Callout —</span> {lesson.callout}
                </p>
              </div>
            )}

            {lesson.checkpoint && (
              <>
                <h2 className="mt-10 text-lg font-medium tracking-tight">Checkpoint</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {lesson.checkpoint.question}
                </p>
                <div className="mt-5 space-y-2">
                  {lesson.checkpoint.choices.map((c, i) => {
                    const isPicked = picked === i;
                    const state =
                      picked === null
                        ? "idle"
                        : c.correct
                          ? "correct"
                          : isPicked
                            ? "wrong"
                            : "idle";
                    return (
                      <motion.button
                        key={c.label}
                        whileHover={picked === null ? { y: -1 } : undefined}
                        onClick={() => setPicked(i)}
                        disabled={picked !== null}
                        className={[
                          "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                          state === "correct"
                            ? "border-cyan/40 bg-cyan/[0.05] text-foreground"
                            : state === "wrong"
                              ? "border-destructive/40 bg-destructive/[0.08] text-foreground"
                              : "border-white/10 bg-card/50 text-foreground hover:bg-white/[0.05]",
                        ].join(" ")}
                      >
                        <span>{c.label}</span>
                        {state === "correct" && <Check className="h-4 w-4 text-cyan" />}
                      </motion.button>
                    );
                  })}
                </div>
                {picked !== null && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 text-xs text-muted-foreground"
                  >
                    Nice — progress updated. Move on to the next lesson when you're ready.
                  </motion.p>
                )}
              </>
            )}
          </>
        )}

        {step.commonMistakes.length > 0 && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-card/50 p-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Common mistakes
            </p>
            <ul className="mt-3 space-y-1.5">
              {step.commonMistakes.map((m) => (
                <li key={m} className="text-[13px] leading-relaxed text-muted-foreground">
                  {m}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-white/10 bg-card/50 p-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Confidence check
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            How well did that land? RepoPilot uses this to adapt future lessons.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { k: "again", label: "Need another explanation" },
              { k: "got", label: "I understand" },
              { k: "skip", label: "Skip ahead" },
            ].map((o) => (
              <button
                key={o.k}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[13px] text-foreground/90 transition-colors hover:bg-white/[0.06]"
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </article>

      <aside className="hidden space-y-8 lg:block">
        <SideList label="Key concepts" items={lesson?.concepts ?? []} pill />
        <SideList label="Related files" items={lesson?.relatedFiles ?? []} />
        <SideList label="Dependencies" items={lesson?.dependencies ?? []} />
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Estimated time
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm">
            <Clock className="h-3.5 w-3.5" /> {step.time || "—"}
          </p>
        </div>
      </aside>
    </div>
  );
}

function SideList({
  label,
  items,
  pill,
}: {
  label: string;
  items: string[];
  pill?: boolean;
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-[12px] text-muted-foreground/70">—</p>
      ) : pill ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {items.map((i) => (
            <li
              key={i}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-muted-foreground"
            >
              {i}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((i) => (
            <li key={i} className="truncate font-mono text-[12px] text-foreground/80">
              {i}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PrelessonBlock({ label, body }: { label: string; body: string }) {
  return (
    <div className="bg-card/60 px-4 py-4">
      <p className="text-[10px] uppercase tracking-wider text-cyan/80">{label}</p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
