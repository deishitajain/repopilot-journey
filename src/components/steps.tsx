import { Link } from "@tanstack/react-router";
import { useAnalysis } from "@/lib/analysis-context";
import type { TraceStep } from "@/lib/types";

/** Text in which `backticks` mark code. */
export function Say({ children }: { children: string }) {
  return children
    .split("`")
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>));
}

/**
 * Steps in order. A step opens to show its own few lines of code, or, when it
 * runs another function, the steps of that function.
 */
export function Steps({ steps }: { steps: TraceStep[] }) {
  const { journey } = useAnalysis();
  return (
    <ol className="steps">
      {steps.map((s, i) => {
        const stop = s.runs ? journey.findIndex((j) => j.file === s.runs) + 1 : 0;
        const opens = s.runs ? s.steps.length > 0 : !s.steps.length && s.code;
        if (!opens)
          return (
            <li key={i}>
              <p>
                <Say>{s.text}</Say>
              </p>
              {s.steps.length > 0 && <Steps steps={s.steps} />}
            </li>
          );
        return (
          <li key={i}>
            <details>
              <summary>
                <Say>{s.text}</Say>
              </summary>
              {s.runs ? <Steps steps={s.steps} /> : <Bit code={s.code!} line={s.line!} />}
              {stop > 0 && (
                <p>
                  <Link to="/read" search={{ step: stop }}>
                    Explained at stop {stop}
                  </Link>
                </p>
              )}
            </details>
          </li>
        );
      })}
    </ol>
  );
}

/** A few lines of code next to the words that explain them. */
export function Bit({ code, line }: { code: string; line: number }) {
  return (
    <figure className="bit">
      <figcaption>Line {line}</figcaption>
      <pre tabIndex={0}>{code}</pre>
    </figure>
  );
}
