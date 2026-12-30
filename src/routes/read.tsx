import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NeedsGuide } from "@/components/needs-guide";
import { Footer, Header } from "@/components/page";
import { Say, Steps } from "@/components/steps";
import { Simply } from "@/components/simply";
import { useAnalysis, useProgress } from "@/lib/analysis-context";
import { said } from "@/lib/steps";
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

const HEADINGS: Record<string, string> = {
  "The page": "What’s on it, from top to bottom",
  Data: "Who uses it",
  Memory: "What it keeps track of",
};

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
                  title={s.title}
                  aria-label={`Stop ${i + 1}, ${s.title}${done.has(s.file) ? ", read" : ""}`}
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
            <a
              href={`${r.url}/blob/${encodeURI(r.branch)}/${encodeURI(step.path)}${!step.file.includes("#") || step.role === "The page" ? "" : `#L${step.from}-L${step.from + step.lines - 1}`}`}
            >
              {step.title === step.path ? "Open it on GitHub" : <code>{step.path}</code>}
              {step.file.includes("#") && step.role !== "The page" && `, from line ${step.from}`}
            </a>
          </p>
          <p className="lead">
            <Say>{step.purpose ?? step.reason}</Say>
          </p>
          {step.purpose && step.reason !== step.purpose && step.about && (
            <p>
              <Say>{step.about}</Say>
            </p>
          )}
          {step.ideas.length > 0 && (
            <section>
              <h2>{index === 0 ? "Know this first" : "New here"}</h2>
              <dl className="ideas">
                {step.ideas.map((idea) => (
                  <div key={idea.name}>
                    <dt>{idea.name}</dt>
                    <dd>
                      <p>
                        <Say>{idea.plain}</Say>
                      </p>
                      <pre tabIndex={0}>{idea.example}</pre>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {step.steps.length > 0 && (
            <section>
              <h2>{HEADINGS[step.role] ?? "What it does, in order"}</h2>
              {step.steps.some((s) => s.code) && (
                <p className="small">Open a step to see the lines that do it.</p>
              )}
              <Steps steps={step.steps} />
            </section>
          )}
          {step.inside.length > 0 && (
            <section>
              <h2>The parts of this file</h2>
              {step.inside.map((p, i) => (
                <details key={step.file + p.name + p.from} className="ask" open={i === 0}>
                  <summary>
                    {p.kind === "Start" ? "What runs first" : <code>{p.name}</code>}{" "}
                    <small>line {p.from}</small>
                    {(p.about ?? p.purpose) && (
                      <span className="about">
                        <Say>{(p.about ?? p.purpose)!}</Say>
                      </span>
                    )}
                  </summary>
                  {p.steps.length ? (
                    <Steps steps={p.steps} />
                  ) : (
                    <p>
                      It is {p.to - p.from + 1} lines long. RepoPilot found nothing in it that it
                      can put into words.
                    </p>
                  )}
                </details>
              ))}
            </section>
          )}
          {step.code && <Simply key={step.file} code={step.code} title={step.title} />}
          {step.code && (
            <details className="ask whole">
              <summary>
                {step.hidden ? "See the start of the code" : "See all of the code"}{" "}
                <small>{step.lines.toLocaleString("en")} lines</small>
              </summary>
              <div
                className="code"
                tabIndex={0}
                role="region"
                aria-label={`Contents of ${step.title}`}
              >
                <pre aria-hidden="true">
                  {Array.from({ length: rows }, (_, i) => i + step.from).join("\n")}
                </pre>
                <pre>{step.code}</pre>
              </div>
              {step.hidden > 0 && (
                <p className="small">
                  {step.hidden.toLocaleString("en")} more lines are on GitHub.
                </p>
              )}
            </details>
          )}
          {step.onward.length > 0 && (
            <section>
              <h2>Where it leads</h2>
              <ul className="rows">
                {step.onward.slice(0, 5).map((o) => (
                  <li key={o.file}>
                    <Link to="/read" search={{ step: stopOf(o.file) }}>
                      {journey[stopOf(o.file) - 1]?.title}
                    </Link>
                    <p>
                      <Say>{o.because}</Say>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {step.questions.length > 0 && (
            <section>
              <h2>Check yourself</h2>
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
                {step.onward.some((o) => o.file === next.file) ? "Follow it to" : "Next:"}{" "}
                {next.title}
              </Link>
            ) : (
              <Link to="/guide" hash="explain" className={isDone ? "button" : undefined}>
                End of the route. Explain it back
              </Link>
            )}
          </div>
        </article>
        <aside>
          <h2>Why it is here</h2>
          <p>
            <Say>{step.why}</Say>
          </p>
          <p className="small">
            About {step.minutes} min, {step.lines.toLocaleString("en")} lines
          </p>
          {step.facts.map((f) => (
            <div key={f.label}>
              <h2>{f.label}</h2>
              <p className="names">
                {f.items.map((item) => (
                  <code key={item}>{item}</code>
                ))}
              </p>
            </div>
          ))}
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
                            <code>{said(path)}</code>
                          </Link>
                        ) : (
                          <code>{said(path)}</code>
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
      <p aria-live="polite">{picked && <Say>{question.explain}</Say>}</p>
    </fieldset>
  );
}
