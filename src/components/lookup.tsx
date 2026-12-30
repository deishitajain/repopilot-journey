import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Say } from "@/components/steps";
import { useAnalysis } from "@/lib/analysis-context";
import { lookUp } from "@/lib/lookup";

const SHOWN = 12;

/** Type a name from the code, or a word such as "password", to see what it is. */
export function Lookup() {
  const { names, journey, repository: r } = useAnalysis();
  const [text, setText] = useState("");
  const found = lookUp(names, text);
  const stopOf = (path: string, name: string) =>
    journey.findIndex((s) => s.file === `${path}#${name}` || s.file === path) + 1;
  return (
    <>
      <label htmlFor="name">A name from the code, or a word such as “save”</label>
      <input
        id="name"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={80}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="none"
      />
      <p className="small" aria-live="polite">
        {!text.trim()
          ? `${names.length.toLocaleString("en")} pieces of code to look through. These are used the most.`
          : found.length > SHOWN
            ? `${found.length.toLocaleString("en")} matches. Here are the closest ${SHOWN}.`
            : `${found.length} ${found.length === 1 ? "match" : "matches"}.`}
      </p>
      <ul className="rows">
        {found.slice(0, text.trim() ? SHOWN : 5).map((n) => {
          const stop = stopOf(n.path, n.name);
          return (
            <li key={n.path + n.name + n.line}>
              <code>{n.name}</code>
              <p>
                <Say>{n.says}</Say>
              </p>
              <p className="small">
                <a
                  href={`${r.url}/blob/${encodeURI(r.branch)}/${encodeURI(n.path)}#L${n.line}`}
                >{`${n.path}, line ${n.line}`}</a>
                {stop > 0 && (
                  <>
                    , explained at{" "}
                    <Link to="/read" search={{ step: stop }}>
                      stop {stop}
                    </Link>
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
