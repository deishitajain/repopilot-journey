import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Header, Notice } from "@/components/page";
import { useAnalysisContext } from "@/lib/analysis-context";
import type { Stage } from "@/lib/github";
import { parseRepoUrl } from "@/lib/repo-url";

export const Route = createFileRoute("/loading")({
  validateSearch: (search): { repo: string } => ({
    repo: typeof search["repo"] === "string" ? search["repo"] : "",
  }),
  component: LoadingPage,
});

const STAGES: { stage: Stage; label: string }[] = [
  { stage: "find", label: "Finding the repository" },
  { stage: "list", label: "Listing its files" },
  { stage: "manifests", label: "Setting aside tests, generated files and assets" },
  { stage: "read", label: "Reading outwards from where the code begins" },
  { stage: "map", label: "Choosing the route" },
];

function LoadingPage() {
  const parsed = parseRepoUrl(Route.useSearch().repo);
  const url = parsed.ok ? parsed.url : null;
  const { start, stage, counts, error } = useAnalysisContext();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!url) return;
    start(url);
    setStarted(true);
  }, [start, url]);

  if (!parsed.ok || error)
    return (
      <Notice title="This repository couldn’t be read">
        <p role="alert">{parsed.ok ? error : parsed.error}</p>
        {url && (
          <button className="button" onClick={() => start(url)}>
            Try again
          </button>
        )}
        <Link to="/">Choose another</Link>
      </Notice>
    );
  if (started && stage === null)
    return <Navigate to="/guide" search={{ repo: parsed.slug }} replace />;

  const now = Math.max(
    0,
    STAGES.findIndex((s) => s.stage === stage),
  );
  return (
    <div className="sign full">
      <Header />
      <main className="loading wrap">
        <h1>Reading {parsed.slug}</h1>
        <ol className="line" aria-live="polite">
          {STAGES.map(({ label }, i) => (
            <li key={label} className={i < now ? "past" : i === now ? "now" : undefined}>
              {label}
            </li>
          ))}
        </ol>
        {!!counts.total && (
          <p>
            {counts.total.toLocaleString("en")} files found
            {counts.source ? `, ${counts.source.toLocaleString("en")} of them source code` : ""}.
          </p>
        )}
      </main>
    </div>
  );
}
