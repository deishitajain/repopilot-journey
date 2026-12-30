import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Checks } from "@/components/checks";
import { Lookup } from "@/components/lookup";
import { Map } from "@/components/map";
import { NeedsGuide } from "@/components/needs-guide";
import { Footer, Header } from "@/components/page";
import { Say, Steps } from "@/components/steps";
import { duration, useAnalysis, useAnalysisContext, useProgress } from "@/lib/analysis-context";
import { download, print, toHtml, toMarkdown } from "@/lib/guide";
import { parseRepoUrl } from "@/lib/repo-url";
import type { Evidence, Term } from "@/lib/types";

export const Route = createFileRoute("/guide")({
  // The address names the repository, so it can be shared.
  validateSearch: (search): { repo?: string; view?: View } => {
    const parsed = parseRepoUrl(typeof search["repo"] === "string" ? search["repo"] : "");
    return {
      ...(parsed.ok && { repo: parsed.slug }),
      ...(isView(search["view"]) && { view: search["view"] }),
    };
  },
  component: GuidePage,
});

function GuidePage() {
  const { repo } = Route.useSearch();
  const { ready, analysis } = useAnalysisContext();
  const saved = analysis && `${analysis.repository.owner}/${analysis.repository.name}`;
  if (ready && repo && repo.toLowerCase() !== saved?.toLowerCase())
    return <Navigate to="/loading" search={{ repo }} replace />;
  return (
    <NeedsGuide>
      <Guide />
    </NeedsGuide>
  );
}

const VIEWS = [
  ["start", "Start"],
  ["does", "What it does"],
  ["route", "The route"],
  ["find", "Look up"],
  ["map", "Map"],
  ["test", "Test yourself"],
  ["more", "Save and more"],
] as const;
type View = (typeof VIEWS)[number][0];
const isView = (value: unknown): value is View => VIEWS.some(([id]) => id === value);

/** One part of the guide at a time, so that nobody has to scroll past the rest. */
function Guide() {
  const a = useAnalysis();
  const r = a.repository;
  const { view = "start" } = Route.useSearch();
  const views = VIEWS.filter(
    ([id]) =>
      (id !== "does" || a.works.length + a.traces.length) &&
      (id !== "find" || a.names.length) &&
      (id !== "test" || a.interview.length),
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  return (
    <>
      <div className="sign">
        <Header>
          <Link to="/">Another repository</Link>
        </Header>
        <div className={view === "start" ? "guide-head wrap" : "guide-head small-head wrap"}>
          <h1>
            {r.name} <span>by {r.owner}</span>
          </h1>
          {view === "start" && <p className="lead">{a.summary}</p>}
        </div>
      </div>
      <nav className="sections" aria-label="Parts of the guide">
        <div className="wrap">
          {views.map(([id, label]) => (
            <Link
              key={id}
              to="/guide"
              search={{ view: id }}
              aria-current={id === view ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>
      <main key={view}>
        {view === "start" && <StartHere />}
        {view === "does" && <WhatItDoes />}
        {view === "route" && <RouteSection />}
        {view === "find" && <Find />}
        {view === "map" && <Connections />}
        {view === "test" && <TestYourself />}
        {view === "more" && <More />}
      </main>
      <Footer />
    </>
  );
}

function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="ask">
      <summary>{title}</summary>
      <div className="folded">{children}</div>
    </details>
  );
}

function StartHere() {
  const a = useAnalysis();
  const { finished, steps, nextIndex } = useProgress();
  const choices: [View, string, string, boolean][] = [
    ["does", "See what it does", "Follow a click or a visit, step by step.", a.traces.length > 0],
    ["find", "Look something up", "Type a name or a word from the code.", a.names.length > 0],
    ["map", "See how it fits together", "A map of the code and its folders.", true],
  ];
  return (
    <section className="wrap">
      {a.entry && (
        <div className="begin">
          <h2>Start with this file</h2>
          <p className="enter">{a.entry.path}</p>
          <p>
            <Say>{a.entry.why}</Say>
          </p>
        </div>
      )}
      {a.journey.length > 0 && (
        <p className="actions">
          <Link to="/read" className="button">
            {finished === 0
              ? "Explain it to me"
              : nextIndex < 0
                ? "Read it again"
                : `Continue at stop ${nextIndex + 1} of ${steps}`}
          </Link>
          <Link to="/guide" search={{ view: "route" }}>
            See all {steps} stops
          </Link>
        </p>
      )}
      <h2 className="or">Or go straight to what you need</h2>
      <ul className="choices">
        {choices
          .filter(([, , , there]) => there)
          .map(([id, title, text]) => (
            <li key={id}>
              <Link to="/guide" search={{ view: id }}>
                <strong>{title}</strong>
                <span>{text}</span>
              </Link>
            </li>
          ))}
      </ul>
      {a.madeWith.length > 0 && (
        <Fold title="What it’s made with">
          <dl className="made">
            {a.madeWith.map((m) => (
              <div key={m.term}>
                <dt>{m.term}</dt>
                <dd>{m.definition}</dd>
              </div>
            ))}
          </dl>
        </Fold>
      )}
      <Fold title="Facts about this repository">
        <ul className="plain">
          {a.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
          <li>
            {a.counts.source.toLocaleString("en")} source {a.counts.source === 1 ? "file" : "files"}
            , {a.counts.read} of them read.
          </li>
        </ul>
      </Fold>
    </section>
  );
}

const FEW = 5;

function WhatItDoes() {
  const { works, traces } = useAnalysis();
  const [all, setAll] = useState(false);
  return (
    <section className="wrap">
      {traces.length > 0 && (
        <>
          <h2>What happens when</h2>
          <p className="intro">Pick one to see what the code does about it.</p>
          {(all ? traces : traces.slice(0, FEW)).map((t) => (
            <details key={t.label + t.where} className="ask">
              <summary>
                {t.label} <small>{t.where}</small>
              </summary>
              <Steps
                steps={t.steps[0]?.runs && t.steps.length === 1 ? t.steps[0].steps : t.steps}
              />
            </details>
          ))}
          {!all && traces.length > FEW && (
            <p className="actions">
              <button onClick={() => setAll(true)}>Show {traces.length - FEW} more</button>
            </p>
          )}
        </>
      )}
      {works.length > 0 && (
        <div className="next-part">
          <h2>How it works</h2>
          <ul className="plain facts">
            {works.map((w) => (
              <li key={w}>
                <Say>{w}</Say>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Find() {
  const a = useAnalysis();
  return (
    <section className="wrap">
      <h2>Look up a name</h2>
      <Lookup />
      <div className="next-part">
        {a.concepts.length > 0 && (
          <Fold title="Names that come up a lot">
            <Terms terms={a.concepts} />
          </Fold>
        )}
        {a.glossary.length > 0 && (
          <Fold title="Outside packages it uses">
            <Terms terms={a.glossary} />
          </Fold>
        )}
      </div>
    </section>
  );
}

function Connections() {
  const a = useAnalysis();
  return (
    <section className="wrap">
      <h2>Map</h2>
      <p className="intro">
        {a.unit === "piece"
          ? "A line means that one piece of code uses another. Blue pieces are stops on the route."
          : "A line means that one file uses another. Blue files are stops on the route."}
      </p>
      <Map />
      <div className="next-part">
        <Fold title="What each folder is for">
          <ul className="rows">
            {a.modules.map((m) => (
              <li key={m.path}>
                <code>{m.path}</code>
                <p>
                  <Say>{`${m.role}, ${m.files} ${m.files === 1 ? "file" : "files"}. ${m.detail}`}</Say>
                </p>
              </li>
            ))}
          </ul>
        </Fold>
        {a.ignored.length > 0 && (
          <Fold title="What you can ignore for now">
            <ul className="rows">
              {a.ignored.map((i) => (
                <li key={i.path}>
                  <code>{i.path}</code>
                  <p>{i.why}</p>
                </li>
              ))}
            </ul>
          </Fold>
        )}
      </div>
    </section>
  );
}

function TestYourself() {
  const { interview } = useAnalysis();
  return (
    <section className="wrap">
      <h2>Explain it back</h2>
      <p className="intro">Answer out loud first, then open the answer.</p>
      {interview.map(({ q, a: answer }) => (
        <details key={q} className="ask">
          <summary>{q}</summary>
          <p>
            <Say>{answer}</Say>
          </p>
        </details>
      ))}
    </section>
  );
}

function More() {
  const a = useAnalysis();
  return (
    <section className="wrap">
      <Keep />
      <div className="next-part">
        <Fold title="How good is this route?">
          {a.check || a.choice ? (
            <Checks order={a.check} choice={a.choice} unit={a.unit} />
          ) : (
            <p>There are too few connected source files here to test the route.</p>
          )}
        </Fold>
        <Fold title="What this guide can’t see">
          <ul className="plain">
            {a.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Fold>
      </div>
    </section>
  );
}

const TIMES = [15, 30, 60, 120];

function RouteSection() {
  const { journey, unit } = useAnalysis();
  const { done, minutesLeft } = useProgress();
  const [time, setTime] = useState<number | null>(null);
  let clock = 0;
  const stops = journey.map((step) => {
    const starts = clock;
    clock += step.minutes;
    return { ...step, starts, ends: clock };
  });
  const reached = stops.filter((s) => time === null || s.ends <= time).length;
  const partly =
    time !== null && stops[reached] && stops[reached].starts < time ? stops[reached] : null;
  return (
    <section className="wrap">
      <h2>The route</h2>
      <p className="intro">
        Each stop explains one {unit === "file" ? "file" : "part of the code"}, and most are used by
        a stop before them. You don’t have to read the rest.
      </p>
      <fieldset className="times">
        <legend>How long do you have?</legend>
        {[...TIMES.filter((t) => t < clock), null].map((t) => (
          <label key={t}>
            <input type="radio" name="time" checked={time === t} onChange={() => setTime(t)} />
            <span>{t === null ? `All of it, ${duration(clock)}` : duration(t)}</span>
          </label>
        ))}
      </fieldset>
      <p className="intro" aria-live="polite">
        {time === null
          ? done.size
            ? `About ${duration(minutesLeft)} left. Times are rough guesses from the length of each ${unit}.`
            : `Times are rough guesses from the length of each ${unit}.`
          : `In ${duration(time)} you’d finish ${reached} ${reached === 1 ? "stop" : "stops"}${partly ? ` and start on ${partly.title}` : ""}.`}
      </p>
      <ol className="route">
        {stops.map((s, i) => (
          <li
            key={s.file}
            className={[done.has(s.file) && "read", time !== null && s.starts >= time && "beyond"]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="stop">{i + 1}</span>
            <div className="what">
              <h3>
                <Link to="/read" search={{ step: i + 1 }}>
                  {unit === "piece" ? s.title : s.file}
                </Link>
              </h3>
              {unit === "piece" && s.file.includes("#") && !s.file.endsWith("#page") && (
                <p className="small">
                  {s.path}, from line {s.from}
                </p>
              )}
              <p>
                <Say>{s.purpose ?? s.reason}</Say>
              </p>
              <details className="score">
                <summary>Why it’s on the route</summary>
                <p>
                  <Say>{s.why}</Say>
                </p>
                {s.evidence.length > 0 && <Score evidence={s.evidence} />}
              </details>
            </div>
            <p className="when">
              {s.role}
              <br />
              <span>{s.minutes} min</span>
              {done.has(s.file) && ", read"}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Score({ evidence }: { evidence: Evidence[] }) {
  const total = evidence.reduce((n, e) => n + e.points, 0);
  return (
    <>
      <p>It scored {total} points:</p>
      <table>
        <tbody>
          {evidence.map((e) => (
            <tr key={e.label}>
              <td>{e.label}</td>
              <td>{e.points > 0 ? `+${e.points}` : `−${-e.points}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Terms({ terms }: { terms: Term[] }) {
  return (
    <ul className="rows">
      {terms.map((t) => (
        <li key={t.term}>
          <code>{t.term}</code>
          <p>
            <Say>{t.definition}</Say>
          </p>
        </li>
      ))}
    </ul>
  );
}

function Keep() {
  const a = useAnalysis();
  const { forget } = useAnalysisContext();
  const [message, setMessage] = useState("");
  const slug = `${a.repository.owner}/${a.repository.name}`;
  const name = `${slug.replace("/", "-")}-guide`;
  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${what} copied.`);
    } catch {
      setMessage("Your browser blocked copying. Download the guide instead.");
    }
  };
  return (
    <div>
      <h2>Save this guide</h2>
      <div className="actions">
        <button
          className="button"
          onClick={() => copy(`${location.origin}/guide?repo=${slug}`, "Link")}
        >
          Copy link to this guide
        </button>
        <button onClick={() => copy(toMarkdown(a), "Guide")}>Copy as Markdown</button>
        <button onClick={() => download(`${name}.md`, toMarkdown(a))}>Download Markdown</button>
        <button onClick={() => download(`${name}-obsidian.md`, toMarkdown(a, true))}>
          Download for Obsidian
        </button>
        <button onClick={() => print(toHtml(a))}>Print or save as PDF</button>
      </div>
      <p aria-live="polite">{message}</p>
      <p className="small">
        Your guide and progress stay in this browser.{" "}
        <Link to="/loading" search={{ repo: slug }}>
          Read the latest code
        </Link>{" "}
        or{" "}
        <Link to="/" onClick={forget}>
          clear everything
        </Link>
        .
      </p>
    </div>
  );
}
