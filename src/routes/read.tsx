import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Clock, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/read")({
  component: ReadingMode,
});

const CONCEPTS = ["Fiber tree", "Work loop", "Commit phase", "Effects"];
const RELATED = [
  "packages/react-reconciler/src/ReactFiber.js",
  "packages/react-reconciler/src/ReactFiberWorkLoop.js",
  "packages/scheduler/src/Scheduler.js",
];

const CHOICES = [
  { label: "The Fiber node representing the unit of work in progress", correct: true },
  { label: "A pointer to the DOM element being rendered", correct: false },
  { label: "The React element returned from a component", correct: false },
  { label: "The scheduler's current priority level", correct: false },
];

function ReadingMode() {
  const [picked, setPicked] = useState<number | null>(null);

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
            step 04 of 07 · react-reconciler
          </p>
          <Button variant="subtle" size="sm">
            Next lesson <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[220px_1fr_260px]">
        <aside className="hidden space-y-6 lg:block">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Progress</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
              <div className="h-full w-[57%] rounded-full" style={{ background: "var(--gradient-accent)" }} />
            </div>
            <p className="mt-2 font-mono text-xs text-muted-foreground">4 / 7</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Current</p>
            <p className="mt-2 font-mono text-[13px]">ReactFiberWorkLoop.js</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Next</p>
            <p className="mt-2 font-mono text-[13px] text-muted-foreground">ReactFiberBeginWork.js</p>
          </div>
        </aside>

        <article className="min-w-0 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Lesson 04</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">The Work Loop</h1>

          <div className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:grid-cols-3">
            <PrelessonBlock
              label="Why this next"
              body="You've read ReactFiber — the data structure. This lesson layers execution flow on top of it."
            />
            <PrelessonBlock
              label="Required beforehand"
              body="Fiber tree · units of work · basic scheduling terminology."
            />
            <PrelessonBlock
              label="After this lesson"
              body="You'll understand how React 18 renders interruptibly and why shouldYield() matters."
            />
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            The work loop is where React decides <em>what</em> to render and <em>when</em>. It's the beating heart of the reconciler — a cooperative scheduler that walks the fiber tree, one unit of work at a time, yielding back to the browser when it should.
          </p>

          <h2 className="mt-10 text-lg font-medium tracking-tight">How work is scheduled</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            When state changes, React doesn't render immediately. It schedules a root render, which the work loop picks up on the next available frame. The loop performs work in <code className="font-mono text-[13px] text-cyan">performUnitOfWork</code> until it either finishes the tree or the browser needs the main thread back.
          </p>

          <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-5 font-mono text-[13px] leading-relaxed text-foreground/90">{`function workLoopConcurrent() {
  while (workInProgress !== null && !shouldYield()) {
    performUnitOfWork(workInProgress);
  }
}`}</pre>

          <div className="mt-6 flex gap-3 rounded-xl border border-white/10 bg-card/50 p-5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="text-foreground">Callout —</span> the difference between the concurrent and legacy loops is a single line: <code className="font-mono text-[12px] text-cyan">shouldYield()</code>. That's what makes React 18+ interruptible.
            </p>
          </div>

          <h2 className="mt-10 text-lg font-medium tracking-tight">Checkpoint</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            What does <code className="font-mono text-cyan">workInProgress</code> reference?
          </p>

          <div className="mt-5 space-y-2">
            {CHOICES.map((c, i) => {
              const isPicked = picked === i;
              const state = picked === null ? "idle" : c.correct ? "correct" : isPicked ? "wrong" : "idle";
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

          <div className="mt-10 rounded-2xl border border-white/10 bg-card/50 p-5">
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
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Key concepts</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {CONCEPTS.map((c) => (
                <li key={c} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-muted-foreground">
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Related files</p>
            <ul className="mt-3 space-y-2">
              {RELATED.map((r) => (
                <li key={r} className="truncate font-mono text-[12px] text-foreground/80">{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Dependencies</p>
            <ul className="mt-3 space-y-1 font-mono text-[12px] text-foreground/80">
              <li>ReactFiber</li>
              <li>Scheduler</li>
              <li>ReactFiberCommitWork</li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Estimated time</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm">
              <Clock className="h-3.5 w-3.5" /> 22 min
            </p>
          </div>
        </aside>
      </div>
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