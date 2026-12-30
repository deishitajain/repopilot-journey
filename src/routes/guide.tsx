import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Checks } from "@/components/checks";
import { Map } from "@/components/map";
import { NeedsGuide } from "@/components/needs-guide";
import { Footer, Header } from "@/components/page";
import { duration, useAnalysis, useAnalysisContext, useProgress } from "@/lib/analysis-context";
import { download, print, toHtml, toMarkdown } from "@/lib/guide";
import { baseName } from "@/lib/languages";
import { parseRepoUrl } from "@/lib/repo-url";
import type { Evidence, Term } from "@/lib/types";

export const Route = createFileRoute("/guide")({
  // The address names the repository, so it can be shared.
  validateSearch: (search): { repo?: string } => {
    const parsed = parseRepoUrl(typeof search["repo"] === "string" ? search["repo"] : "");
    return parsed.ok ? { repo: parsed.slug } : {};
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

const SECTIONS = [
  ["route", "The route"],
  ["checks", "Is it any good?"],
  ["map", "Map"],
  ["folders", "Folders"],
  ["names", "Names"],
  ["explain", "Explain it back"],
  ["keep", "Keep it"],
];

function Guide() {
  const a = useAnalysis();
  const r = a.repository;
  const { finished, steps, nextIndex } = useProgress();
  return (
    <>
      <div className="sign">
        <Header>
          <Link to="/">Another repository</Link>
        </Header>
        <div className="guide-head wrap">
          <div>
            <h1>
              {r.name} <span>by {r.owner}</span>
            </h1>
            <p className="lead">{a.summary}</p>
            <Link to="/read" className="button">
              {finished === 0
                ? "Start reading"
                : nextIndex < 0
                  ? "Read it again"
                  : `Continue at stop ${nextIndex + 1}`}
            </Link>
          </div>
          <ul>
            {a.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
            <li>
              {a.counts.source.toLocaleString("en")} source files, {a.counts.read} read, {steps} on
              the route.
            </li>
          </ul>
        </div>
      </div>
      <nav className="sections" aria-label="Sections">
        <div className="wrap">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </div>
      </nav>
      <main>
        <RouteSection />
        <section id="checks" className="shade">
          <div className="wrap">
            <h2>Is it any good?</h2>
            {a.check || a.choice ? (
              <Checks order={a.check} choice={a.choice} />
            ) : (
              <p>There are too few connected source files here to test the route.</p>
            )}
          </div>
        </section>
        <section id="map" className="wrap">
          <h2>Map</h2>
          <p className="intro">
            Each line is an import. The code begins on the left. Numbered files are stops on the
            route.
          </p>
          <Map />
        </section>
        <section id="folders" className="wrap two">
          <div>
            <h2>Folders</h2>
            <ul className="rows">
              {a.modules.map((m) => (
                <li key={m.path}>
                  <code>{m.path}</code>
                  <p>
                    {m.role}, {m.files} {m.files === 1 ? "file" : "files"}. {m.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Leave for later</h2>
            <ul className="rows">
              {a.ignored.map((i) => (
                <li key={i.path}>
                  <code>{i.path}</code>
                  <p>{i.why}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="names" className="wrap two">
          <Terms title="Names to know" terms={a.concepts} />
          <Terms title="Outside packages" terms={a.glossary} />
        </section>
        {a.interview.length > 0 && (
          <section id="explain" className="shade">
            <div className="wrap">
              <h2>Explain it back</h2>
              <p className="intro">Answer out loud first, then open the answer.</p>
              {a.interview.map(({ q, a: answer }) => (
                <details key={q} className="ask">
                  <summary>{q}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
        <Keep />
      </main>
      <Footer />
    </>
  );
}

const TIMES = [15, 30, 60, 120];

function RouteSection() {
  const { journey } = useAnalysis();
  const { done, minutesLeft } = useProgress();
  const [time, setTime] = useState<number | null>(null);
  let clock = 0;
  const stops = journey.map((step) => {
    const from = clock;
    clock += step.minutes;
    return { ...step, from, to: clock };
  });
  const reached = stops.filter((s) => time === null || s.to <= time).length;
  const partly =
    time !== null && stops[reached] && stops[reached].from < time ? stops[reached] : null;
  return (
    <section id="route" className="wrap">
      <h2>The route</h2>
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
            ? `About ${duration(minutesLeft)} left. Times are rough guesses from the length of each file.`
            : "Times are rough guesses from the length of each file."
          : `In ${duration(time)} you’d finish ${reached} ${reached === 1 ? "stop" : "stops"}${partly ? ` and start on ${baseName(partly.file)}` : ""}.`}
      </p>
      <ol className="route">
        {stops.map((s, i) => (
          <li
            key={s.file}
            className={[done.has(s.file) && "read", time !== null && s.from >= time && "beyond"]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="stop">{i + 1}</span>
            <div className="what">
              <h3>
                <Link to="/read" search={{ step: i + 1 }}>
                  {s.file}
                </Link>
              </h3>
              <p>{s.reason}</p>
              <p className="why">{s.why}</p>
              {s.evidence.length > 0 && <Score evidence={s.evidence} />}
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
    <details className="score">
      <summary>Why this file scored {total}</summary>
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
    </details>
  );
}

function Terms({ title, terms }: { title: string; terms: Term[] }) {
  return (
    <div>
      <h2>{title}</h2>
      {terms.length ? (
        <ul className="rows">
          {terms.map((t) => (
            <li key={t.term}>
              <code>{t.term}</code>
              <p>{t.definition}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>None were found in the files that were read.</p>
      )}
    </div>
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
    <section id="keep" className="wrap two">
      <div>
        <h2>Keep it</h2>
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
      <div>
        <h2>What this guide can’t see</h2>
        <ul className="plain">
          {a.limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
