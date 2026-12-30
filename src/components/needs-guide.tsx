import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAnalysisContext } from "@/lib/analysis-context";
import { EXAMPLE_REPO_URL } from "@/lib/repo-url";
import { Notice } from "./page";

/** Shows its children once there is a guide, and otherwise explains how to make one. */
export function NeedsGuide({ children }: { children: ReactNode }) {
  const { ready, analysis } = useAnalysisContext();
  if (analysis) return children;
  if (!ready) return null;
  return (
    <Notice title="There is no guide here yet">
      <p>Choose a public GitHub repository and RepoPilot will work out what to read first.</p>
      <Link to="/" className="button">
        Choose a repository
      </Link>
      <Link to="/loading" search={{ repo: EXAMPLE_REPO_URL }}>
        Try an example
      </Link>
    </Notice>
  );
}
