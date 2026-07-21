import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { fetchRepoIntelligence } from "@/lib/api";
import { useRepo } from "@/lib/repo-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type SearchParams = {
  url?: string;
};

export const Route = createFileRoute("/loading")({
  validateSearch: (search: Record<string, unknown>): SearchParams => {
    return { url: search.url as string | undefined };
  },
  component: LoadingPage,
});

function LoadingPage() {
  const { url } = Route.useSearch();
  const navigate = useNavigate();
  const { setRepoData, setRawUrl } = useRepo();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("Connecting to analysis service...");

  const startAnalysis = async (targetUrl: string) => {
    setError(null);
    setStatus("Analyzing repository structure via Gemini...");
    try {
      const data = await fetchRepoIntelligence(targetUrl);
      setRepoData(data);
      setRawUrl(targetUrl);
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      setError(err.message || "An error occurred while analyzing the repository.");
    }
  };

  useEffect(() => {
    if (!url) {
      setError("No repository URL was provided.");
      return;
    }
    startAnalysis(url);
  }, [url]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full space-y-6 text-center">
        {error ? (
          <Alert variant="destructive" className="text-left bg-destructive/10 border-destructive/20 p-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <AlertTitle className="text-base font-semibold">Analysis Failed</AlertTitle>
            </div>
            <AlertDescription className="mt-3 text-sm leading-relaxed text-foreground/80">
              {error}
              <div className="mt-5 flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                  onClick={() => url && startAnalysis(url)}
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry Analysis
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  className="w-full"
                  onClick={() => navigate({ to: "/" })}
                >
                  Back to Home
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <h2 className="text-2xl font-semibold tracking-tight">Generating Curriculum</h2>
            <p className="text-muted-foreground text-sm animate-pulse">{status}</p>
          </div>
        )}
      </div>
    </div>
  );
}
