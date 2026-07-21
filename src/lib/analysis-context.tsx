import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { RepoPilotAnalysis } from "./types";
import { mockAnalysis } from "./mockAnalysis";

// =====================================================================
// loadAnalysis — the ONLY function to change when wiring the n8n webhook.
//
// After the webhook is provisioned, replace the body of this function with:
//
//   const res = await fetch(import.meta.env.VITE_N8N_WEBHOOK_URL!, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ repo: repoUrl }),
//   });
//   if (!res.ok) throw new Error(`Analysis failed (${res.status})`);
//   return (await res.json()) as RepoPilotAnalysis;
//
// No component code needs to change.
// =====================================================================
export async function loadAnalysis(
  repoUrl: string,
): Promise<RepoPilotAnalysis> {
  // Placeholder: return the mock analysis with the requested repo URL wired in
  // so the UI reflects what the user typed on the landing page.
  void repoUrl;
  await new Promise((r) => setTimeout(r, 800));
  return {
    ...mockAnalysis,
    repository: {
      ...mockAnalysis.repository,
      url: repoUrl || mockAnalysis.repository.url,
    },
  };
}

interface AnalysisState {
  repoUrl: string | null;
  loading: boolean;
  error: string | null;
  analysis: RepoPilotAnalysis | null;
}

interface AnalysisContextValue extends AnalysisState {
  fetchAnalysis: (repoUrl: string) => Promise<void>;
  reset: () => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AnalysisState>({
    repoUrl: null,
    loading: false,
    error: null,
    // Seeded with mock so dashboard routes remain viewable on direct navigation.
    // The loading page overwrites this with a fresh fetch when a repo is submitted.
    analysis: mockAnalysis,
  });

  const fetchAnalysis = useCallback(async (repoUrl: string) => {
    setState((s) => ({ ...s, loading: true, error: null, repoUrl }));
    try {
      const analysis = await loadAnalysis(repoUrl);
      setState({ repoUrl, loading: false, error: null, analysis });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: e instanceof Error ? e.message : "Failed to load analysis",
      }));
    }
  }, []);

  const reset = useCallback(() => {
    setState({ repoUrl: null, loading: false, error: null, analysis: mockAnalysis });
  }, []);

  const value = useMemo(
    () => ({ ...state, fetchAnalysis, reset }),
    [state, fetchAnalysis, reset],
  );

  return (
    <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
  );
}

export function useAnalysisContext(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error("useAnalysisContext must be used inside <AnalysisProvider>");
  return ctx;
}

// Convenience hook: returns the current analysis (never null in normal flow,
// because the provider seeds with mock data). Throws only if the provider is
// missing.
export function useAnalysis(): RepoPilotAnalysis {
  const { analysis } = useAnalysisContext();
  if (!analysis) throw new Error("Analysis is not available yet");
  return analysis;
}