import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NeedsGuide } from "@/components/needs-guide";
import { Footer, Header } from "@/components/page";
import { useAnalysis, useProgress } from "@/lib/analysis-context";
import { baseName } from "@/lib/languages";
import type { Question } from "@/lib/types";

export const Route = createFileRoute("/read")({
  validateSearch: (search): { step?: number } => {
    const step = Number(search["step"]);
    return Number.isInteger(step) && step > 0 ? { step } : {};
  },
  component: () => (
    <NeedsGuide>
      <Reading />
    </NeedsGuide>
  ),
});

function Reading() {
  const { repository: r, journey } = useAnalysis();
  const { done, setDone, nextIndex } = useProgress();
  const search = Route.useSearch();
  // Without a step in the address, open the first file that hasn't been read.
  const [resumeAt] = useState(Math.max(0, nextIndex));
  const index = Math.min(search.step ? search.step - 1 : resumeAt, journey.length - 1);
  const step = journey[index]!;
  const next = journey[index + 1];
  const isDone = done.has(step.file);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  const rows = step.code.split("\n").length;
  const stopOf = (path: string) => journey.findIndex((s) => s.file === path) + 1;
  const connected = [
    ["Relies on", step.imports],
    ["Used by", step.usedBy],
  ] as const;
  return (
    <>
      <div className="sign">
        <Header>
          <Link to="/guide">Back to the guide</Link>
        </Header>
        <nav className="strip wrap" aria-label="Stops">
          <ol>
            {journey.map((s, i) => (
              <li key={s.file} className={done.has(s.file) ? "read" : undefined}>
                <Link
                  to="/read"
                  search={{ step: i + 1 }}
                  title={s.file}
                  aria-label={`Stop ${i + 1}, ${s.file}${done.has(s.file) ? ", read" : ""}`}
                  aria-current={i === index ? "step" : undefined}
                >
                  {i + 1}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <main className="reading wrap">
        <article>
          <h1>{step.title}</h1>
          <p>
            <a href={`${r.url}/blob/${encodeURI(r.branch)}/${encodeURI(step.file)}`}>
              <code>{step.file}</code>
            </a>
          </p>
          <p className="lead">{step.reason}</p>
          <div className="code" tabIndex={0} role="region" aria-label={`Contents of ${step.file}`}>
            <pre aria-hidden="true">{Array.from({ length: rows }, (_, i) => i + 1).join("\n")}</pre>
            <pre>{step.code}</pre>
          </div>
          {step.hidden > 0 && (
            <p className="small">{step.hidden.toLocaleString("en")} more lines are on GitHub.</p>
          )}
          {step.questions.length > 0 && (
            <section>
              <h2>Before you move on</h2>
              {step.questions.map((q) => (
                <Checkpoint key={step.file + q.prompt} question={q} />
              ))}
            </section>
          )}
          <div className="actions">
            <button
              className={isDone ? undefined : "button"}
              onClick={() => setDone(step.file, !isDone)}
            >
              {isDone ? "Mark as unread" : "Mark as read"}
            </button>
            {next ? (
              <Link
                to="/read"
                search={{ step: index + 2 }}
                className={isDone ? "button" : undefined}
              >
                Next stop: {baseName(next.file)}
              </Link>
            ) : (
              <Link to="/guide" hash="explain" className={isDone ? "button" : undefined}>
                End of the route. Explain it back
              </Link>
            )}
          </div>
        </article>
        <aside>
          <h2>Why now</h2>
          <p>{step.why}</p>
          <p className="small">
            About {step.minutes} min, {step.lines.toLocaleString("en")} lines
          </p>
          {step.exports.length > 0 && (
            <>
              <h2>Look for</h2>
              <p className="names">
                {step.exports.map((e) => (
                  <code key={e}>{e}</code>
                ))}
              </p>
            </>
          )}
          {connected.map(
            ([label, paths]) =>
              paths.length > 0 && (
                <div key={label}>
                  <h2>{label}</h2>
                  <ul>
                    {paths.slice(0, 8).map((path) => (
                      <li key={path}>
                        {stopOf(path) ? (
                          <Link to="/read" search={{ step: stopOf(path) }}>
                            <code>{path}</code>
                          </Link>
                        ) : (
                          <code>{path}</code>
                        )}
                      </li>
                    ))}
                  </ul>
                  {paths.length > 8 && <p className="small">and {paths.length - 8} more</p>}
                </div>
              ),
          )}
          {step.packages.length > 0 && (
            <>
              <h2>Outside packages</h2>
              <p className="names">
                {step.packages.slice(0, 14).map((p) => (
                  <code key={p}>{p}</code>
                ))}
              </p>
            </>
          )}
        </aside>
      </main>
      <Footer />
    </>
  );
}

function Checkpoint({ question }: { question: Question }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <fieldset className="question">
      <legend>{question.prompt}</legend>
      {question.choices.map((choice) => {
        const right = picked !== null && choice === question.answer;
        const wrong = picked === choice && !right;
        return (
          <button
            key={choice}
            disabled={picked !== null}
            onClick={() => setPicked(choice)}
            className={right ? "right" : wrong ? "wrong" : undefined}
          >
            <code>{choice}</code>
            {right ? " Correct" : wrong ? " Not this one" : ""}
          </button>
        );
      })}
      <p aria-live="polite">{picked && question.explain}</p>
    </fieldset>
  );
}
