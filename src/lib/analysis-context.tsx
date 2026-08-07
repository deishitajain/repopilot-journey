import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { RepoPilotAnalysis } from "./types";
import { emptyAnalysis } from "./emptyAnalysis";

// =====================================================================
// loadAnalysis — THE ONLY INTEGRATION POINT of this application.
//
// TODO: Replace this implementation with the n8n webhook.
//
//   const response = await fetch(N8N_WEBHOOK_URL, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ repo: repoUrl }),
//   });
//   if (!response.ok) throw new Error(`Analysis failed (${response.status})`);
//   return (await response.json()) as RepoPilotAnalysis;
//
// The frontend does not care where the JSON comes from (n8n, Gemini,
// OpenAI, anything) — it only renders RepoPilotAnalysis.
// No other file needs to be modified.
// =====================================================================
export async function loadAnalysis(
  repoUrl: string,
): Promise<RepoPilotAnalysis> {
  void repoUrl;
  const response = await fetch(
    import.meta.env.VITE_N8N_WEBHOOK_URL!,
    {
        method: "POST",
        headers: {
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            repo: repoUrl
        })
    }
);

if(!response.ok){
    throw new Error("Analysis failed");
}

return await response.json();
}

interface AnalysisState {
  repoUrl: string | null;
  loading: boolean;
  error: string | null;
  analysis: RepoPilotAnalysis | null;
}

interface AnalysisContextValue extends AnalysisState {
  /** True once a real analysis document has been received. */
  hasAnalysis: boolean;
  fetchAnalysis: (repoUrl: string) => Promise<void>;
  reset: () => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

const initialState: AnalysisState = {
  repoUrl: null,
  loading: false,
  error: null,
  analysis: null,
};

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AnalysisState>(initialState);

  const fetchAnalysis = useCallback(async (repoUrl: string) => {
    setState({ repoUrl, loading: true, error: null, analysis: null });
    try {
      const analysis = await loadAnalysis(repoUrl);
      setState({ repoUrl, loading: false, error: null, analysis });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        analysis: null,
        error: e instanceof Error ? e.message : "Failed to load analysis",
      }));
    }
  }, []);

  const reset = useCallback(() => setState(initialState), []);

  const value = useMemo(
    () => ({
      ...state,
      hasAnalysis: state.analysis !== null,
      fetchAnalysis,
      reset,
    }),
    [state, fetchAnalysis, reset],
  );

  return (
    <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
  );
}

export function useAnalysisContext(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx)
    throw new Error("useAnalysisContext must be used inside <AnalysisProvider>");
  return ctx;
}

/**
 * The analysis document every page renders from. Falls back to the empty
 * analysis so components never need repository-specific fallback strings.
 */
export function useAnalysis(): RepoPilotAnalysis {
  const { analysis } = useAnalysisContext();
  return analysis ?? emptyAnalysis;
}
