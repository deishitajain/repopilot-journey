import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock, ExternalLink } from "lucide-react";
import { z } from "zod";
import { NeedsGuide } from "@/components/needs-guide";
import { Button } from "@/components/ui/button";
import { useAnalysis, useAnalysisContext, useProgress } from "@/lib/analysis-context";
import type { Question } from "@/lib/types";

export const Route = createFileRoute("/read")({
  validateSearch: z.object({ step: z.coerce.number().int().min(1).optional().catch(undefined) }),
  component: () => (
    <NeedsGuide>
      <ReadingMode />
    </NeedsGuide>
  ),
});

function ReadingMode() {
  const { repository, journey } = useAnalysis();
  const { settings } = useAnalysisContext();
  const { done, setDone, finished, percent, nextIndex } = useProgress();
  const search = Route.useSearch();
  // Without a step in the address, open the first file that hasn't been read.
  const [resumeAt] = useState(Math.max(0, nextIndex));
  const index = Math.min(search.step ? search.step - 1 : resumeAt, journey.length - 1);
  const step = journey[index]!;
  const isDone = done.has(step.file);
  const next = journey[index + 1];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  const related = [...new Set([...step.imports, ...step.usedBy])].slice(0, 8);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-white/5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <Link
            to="/dashboard/learning-path"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Reading order
          </Link>
          <p className="hidden truncate font-mono text-xs text-muted-foreground sm:block">
            {repository.owner}/{repository.name} · {index + 1} of {journey.length}
          </p>
          {next ? (
            <Button asChild variant="subtle" size="sm">
              <Link to="/read" search={{ step: index + 2 }}>
                Next file <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <Button asChild variant="subtle" size="sm">
              <Link to="/dashboard/progress">See progress</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[220px_minmax(0,1fr)_240px]">
        <aside className="hidden lg:block">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Progress</p>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full"
              style={{ width: `${percent}%`, background: "var(--gradient-accent)" }}
            />
          </div>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            {finished} / {journey.length}
          </p>
          <ol className="mt-6 space-y-1">
            {journey.map((s, i) => (
              <li key={s.file}>
                <Link
                  to="/read"
                  search={{ step: i + 1 }}
                  title={s.file}
                  className={
                    "flex items-center gap-2 rounded-md px-2 py-1.5 font-mono text-[12px] transition-colors hover:text-foreground " +
                    (i === index ? "bg-white/[0.07] text-foreground" : "text-muted-foreground")
                  }
                >
                  {done.has(s.file) ? (
                    <Check className="h-3 w-3 shrink-0 text-cyan" />
                  ) : (
                    <span className="w-3 shrink-0 text-center">{i + 1}</span>
                  )}
                  <span className="truncate">{s.file.split("/").pop()}</span>
                </Link>
              </li>
            ))}
          </ol>
        </aside>

        <article className="min-w-0">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{step.role}</p>
          <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight sm:text-4xl">
            {step.title}
          </h1>
          <a
            href={`${repository.url}/blob/${encodeURI(repository.branch)}/${encodeURI(step.file)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex max-w-full items-center gap-1.5 font-mono text-[13px] text-cyan hover:underline"
          >
            <span className="truncate">{step.file}</span>{" "}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-foreground/90">
            {step.reason}
          </p>

          <div className="mt-6 max-w-2xl rounded-2xl border border-white/10 bg-card/60 px-5 py-4">
            <p className="text-[11px] uppercase tracking-wider text-cyan/80">Why this comes now</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.why}</p>
          </div>

          {step.exports.length > 0 && (
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Look for</p>
              <Chips items={step.exports} />
            </div>
          )}

          <pre
            tabIndex={0}
            aria-label={`Contents of ${step.file}`}
            className="mt-6 max-h-[70vh] overflow-auto rounded-xl border border-white/10 bg-black/40 p-5 font-mono text-[12.5px] leading-relaxed text-foreground/90"
          >
            {step.code}
          </pre>
          {step.hidden > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {step.hidden.toLocaleString("en")} more lines are on GitHub.
            </p>
          )}

          {settings.checkpoints && step.questions.length > 0 && (
            <section className="mt-10 max-w-2xl">
              <h2 className="text-lg font-medium tracking-tight">Checkpoint</h2>
              {step.questions.map((q) => (
                <Checkpoint key={step.file + q.prompt} question={q} />
              ))}
            </section>
          )}

          <div className="mt-10 flex flex-wrap gap-3 border-t border-white/5 pt-6">
            <Button
              variant={isDone ? "subtle" : "brand"}
              onClick={() => setDone(step.file, !isDone)}
            >
              <Check className="h-4 w-4" /> {isDone ? "Read. Mark as unread" : "Mark as read"}
            </Button>
            {next && (
              <Button asChild variant="subtle">
                <Link to="/read" search={{ step: index + 2 }}>
                  Next: {next.file.split("/").pop()} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </article>

        <aside className="space-y-8">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Estimated time
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm">
              <Clock className="h-3.5 w-3.5" /> {step.minutes} min,{" "}
              {step.lines.toLocaleString("en")} lines
            </p>
          </div>
          {related.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Connected files
              </p>
              <ul className="mt-3 space-y-2">
                {related.map((path) => (
                  <li key={path} className="text-[12px]">
                    <p className="break-all font-mono text-foreground/80">{path}</p>
                    <p className="text-muted-foreground">
                      {step.imports.includes(path) ? "used by this file" : "uses this file"}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {step.packages.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Outside packages
              </p>
              <Chips items={step.packages.slice(0, 14)} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="mt-2.5 flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className="max-w-full truncate rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11.5px] text-foreground/80"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function Checkpoint({ question }: { question: Question }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <fieldset className="mt-5">
      <legend className="text-sm text-muted-foreground">{question.prompt}</legend>
      <div className="mt-3 space-y-2">
        {question.choices.map((choice) => {
          const right = picked !== null && choice === question.answer;
          const wrong = picked === choice && !right;
          return (
            <button
              key={choice}
              onClick={() => setPicked(choice)}
              disabled={picked !== null}
              className={
                "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left font-mono text-[13px] transition-colors " +
                (right
                  ? "border-cyan/40 bg-cyan/[0.05]"
                  : wrong
                    ? "border-destructive/40 bg-destructive/[0.08]"
                    : "border-white/10 bg-card/50 enabled:hover:bg-white/[0.05]")
              }
            >
              <span className="min-w-0 break-all">{choice}</span>
              {right && <Check className="h-4 w-4 shrink-0 text-cyan" />}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 text-[13px] text-muted-foreground">
        {picked !== null &&
          `${picked === question.answer ? "That's right." : "Not quite."} ${question.explain}`}
      </p>
    </fieldset>
  );
}
