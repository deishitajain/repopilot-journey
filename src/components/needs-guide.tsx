import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAnalysisContext } from "@/lib/analysis-context";

/** Shows its children once there is a guide, and otherwise explains how to make one. */
export function NeedsGuide({ children }: { children: ReactNode }) {
  const { ready, analysis } = useAnalysisContext();
  if (analysis) return children;
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      {ready && (
        <>
          <h1 className="text-2xl font-semibold tracking-tight">There is no guide here yet</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Choose a public GitHub repository and RepoPilot will work out what to read, and in what
            order.
          </p>
          <Button asChild variant="brand" className="mt-6">
            <Link to="/">Choose a repository</Link>
          </Button>
        </>
      )}
    </div>
  );
}
