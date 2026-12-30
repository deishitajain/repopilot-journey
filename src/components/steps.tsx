import { Link } from "@tanstack/react-router";
import { useAnalysis } from "@/lib/analysis-context";
import { useState } from "react";
import type { TraceStep } from "@/lib/types";

/** Text in which `backticks` mark code. */
export function Say({ children }: { children: string }) {
  return children
    .split("`")
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>));
}

/** A long list is easier to begin when only its first steps show. */
const MOST = 7;

/**
 * Steps in order. A step opens to show its own few lines of code, or, when it
 * runs another function, the steps of that function.
 */
export function Steps({ steps }: { steps: TraceStep[] }) {
  const { journey } = useAnalysis();
  const [all, setAll] = useState(steps.length < MOST + 3);
  return (
    <ol className="steps">
      {(all ? steps : steps.slice(0, MOST)).map((s, i) => {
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
      {!all && (
        <li className="rest">
          <button onClick={() => setAll(true)}>Show {steps.length - MOST} more steps</button>
        </li>
      )}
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
