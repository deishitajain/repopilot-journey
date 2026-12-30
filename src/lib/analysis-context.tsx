import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ANALYSIS_VERSION } from "./analyze";
import { analyzeRepository, type Stage } from "./github";
import type { FileCounts, RepoPilotAnalysis } from "./types";

// The latest guide and all progress stay in this browser. Nothing is sent to
// a server.
const GUIDE = "repopilot:guide";
const PROGRESS = "repopilot:progress:";
const SETTINGS = "repopilot:settings";

export interface Settings {
  checkpoints: boolean;
}

function load<T>(key: string): T | null {
  try {
    const text = localStorage.getItem(key);
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. The guide still works until the tab closes.
  }
}

interface AnalysisContextValue {
  /** False until the saved guide has been looked for. */
  ready: boolean;
  analysis: RepoPilotAnalysis | null;
  stage: Stage | null;
  counts: Partial<FileCounts>;
  error: string | null;
  start: (repoUrl: string) => void;
  /** Files marked as read in the current guide. */
  done: Set<string>;
  setDone: (file: string, value: boolean) => void;
  settings: Settings;
  setSettings: (settings: Settings) => void;
  forget: () => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);
const progressKey = (a: RepoPilotAnalysis) => PROGRESS + a.repository.url.toLowerCase();

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [analysis, setAnalysis] = useState<RepoPilotAnalysis | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [counts, setCounts] = useState<Partial<FileCounts>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDoneFiles] = useState<Set<string>>(new Set());
  const [settings, setSettingsState] = useState<Settings>({ checkpoints: true });
  const running = useRef<AbortController | null>(null);

  const open = useCallback((next: RepoPilotAnalysis) => {
    setAnalysis(next);
    setDoneFiles(new Set(load<string[]>(progressKey(next)) ?? []));
  }, []);

  useEffect(() => {
    const saved = load<RepoPilotAnalysis>(GUIDE);
    // Guides saved by an older version may have a different shape.
    if (saved?.version === ANALYSIS_VERSION) open(saved);
    const chosen = load<Settings>(SETTINGS);
    if (chosen) setSettingsState(chosen);
    setReady(true);
  }, [open]);

  const start = useCallback(
    (repoUrl: string) => {
      running.current?.abort();
      const controller = new AbortController();
      running.current = controller;
      setError(null);
      setCounts({});
      setStage("find");
      analyzeRepository(
        repoUrl,
        (nextStage, nextCounts) => {
          if (controller.signal.aborted) return;
          setStage(nextStage);
          setCounts((c) => ({ ...c, ...nextCounts }));
        },
        controller.signal,
      )
        .then((next) => {
          if (controller.signal.aborted) return;
          save(GUIDE, next);
          open(next);
          setStage(null);
        })
        .catch((e: unknown) => {
          if (controller.signal.aborted) return;
          console.error(e);
          setStage(null);
          setError(
            e instanceof Error && e.message.length < 200
              ? e.message
              : "The repository could not be analysed.",
          );
        });
    },
    [open],
  );

  const setDone = useCallback(
    (file: string, value: boolean) => {
      if (!analysis) return;
      const next = new Set(done);
      if (value) next.add(file);
      else next.delete(file);
      save(progressKey(analysis), [...next]);
      setDoneFiles(next);
    },
    [analysis, done],
  );

  const setSettings = useCallback((next: Settings) => {
    save(SETTINGS, next);
    setSettingsState(next);
  }, []);

  const forget = useCallback(() => {
    try {
      Object.keys(localStorage)
        .filter((k) => k === GUIDE || k.startsWith(PROGRESS))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      // Nothing was stored.
    }
    setAnalysis(null);
    setDoneFiles(new Set());
  }, []);

  const value = useMemo(
    () => ({
      ready,
      analysis,
      stage,
      counts,
      error,
      start,
      done,
      setDone,
      settings,
      setSettings,
      forget,
    }),
    [ready, analysis, stage, counts, error, start, done, setDone, settings, setSettings, forget],
  );
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}

export function useAnalysisContext(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error("useAnalysisContext must be used inside <AnalysisProvider>");
  return ctx;
}

/** The current guide. Only use this inside <NeedsGuide>, which makes sure there is one. */
export function useAnalysis(): RepoPilotAnalysis {
  const { analysis } = useAnalysisContext();
  if (!analysis) throw new Error("There is no guide yet");
  return analysis;
}

export function useProgress() {
  const { done, setDone } = useAnalysisContext();
  const { journey } = useAnalysis();
  const finished = journey.filter((s) => done.has(s.file));
  const minutes = finished.reduce((n, s) => n + s.minutes, 0);
  const total = journey.reduce((n, s) => n + s.minutes, 0);
  return {
    done,
    setDone,
    finished: finished.length,
    steps: journey.length,
    percent: Math.round((finished.length / journey.length) * 100),
    minutes,
    minutesLeft: total - minutes,
    nextIndex: journey.findIndex((s) => !done.has(s.file)),
  };
}

export const duration = (minutes: number) =>
  minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
