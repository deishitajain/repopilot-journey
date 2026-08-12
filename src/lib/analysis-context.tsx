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
import { parseRepoUrl } from "./repo-url";

// =====================================================================
// loadAnalysis — the ONLY function to change when wiring the n8n webhook.
//
// After the webhook is provisioned, replace the body of this function with:
//
//   const controller = new AbortController();
//   const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
//   try {
//     const res = await fetch(import.meta.env.VITE_N8N_WEBHOOK_URL!, {
//       method: "POST",
//       // Never send cookies/credentials to a third-party workflow endpoint.
//       credentials: "omit",
//       referrerPolicy: "no-referrer",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ repo: url }), // `url` is the validated URL below
//       signal: controller.signal,
//     });
//     if (!res.ok) throw new Error("Analysis failed"); // do not leak upstream details
//     return assertAnalysisShape(await res.json());
//   } finally {
//     clearTimeout(timeout);
//   }
//
// No component code needs to change.
// =====================================================================
export const REQUEST_TIMEOUT_MS = 60_000;

/**
 * Runtime guard for untrusted analysis payloads. The frontend renders this data
 * directly, so a malformed/hostile response must be rejected rather than
 * spreading `undefined` reads through the UI.
 */
export function assertAnalysisShape(value: unknown): RepoPilotAnalysis {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Malformed analysis response");
  }
  const candidate = value as Partial<RepoPilotAnalysis>;
  if (!candidate.repository || typeof candidate.repository !== "object") {
    throw new Error("Malformed analysis response");
  }
  return candidate as RepoPilotAnalysis;
}

export async function loadAnalysis(
  repoUrl: string,
): Promise<RepoPilotAnalysis> {
  // Validate before anything else: this value is user-controlled and will be
  // forwarded to the analysis webhook (SSRF / injection hardening).
  const parsed = parseRepoUrl(repoUrl);
  if (!parsed.ok) throw new Error(parsed.error);
  const { url } = parsed;
  await new Promise((r) => setTimeout(r, 800));
  return assertAnalysisShape({
    ...mockAnalysis,
    repository: {
      ...mockAnalysis.repository,
      url,
    },
  });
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
      // Surface only safe, human-readable messages — never raw error internals.
      const message = e instanceof Error && e.message.length < 160 ? e.message : "Failed to load analysis";
      setState((s) => ({
        ...s,
        loading: false,
        error: message,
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