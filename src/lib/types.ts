// Single source of truth for RepoPilot's analysis payload.
// `analyze.ts` builds it from a real repository and every page reads from it.

export interface Repository {
  url: string;
  owner: string;
  name: string;
  branch: string;
  description: string;
  stars: number;
  license?: string;
  primaryLanguage: string;
  framework?: string;
  type: string;
}

export interface EntryPoint {
  path: string;
  why: string;
}

export interface Question {
  prompt: string;
  choices: string[];
  answer: string;
  explain: string;
}

/** One reason a file scored the way it did. */
export interface Evidence {
  label: string;
  points: number;
}

export interface OrderCheck {
  route: { file: string; connected: boolean }[];
  alphabetical: { file: string; connected: boolean }[];
  /** How many files would be connected in a random order, on average. */
  chance: number;
}

/** Shares from 0 to 1. */
export interface ChoiceCheck {
  chosen: number;
  alphabetical: number;
  chance: number;
}

export interface LearningStep {
  file: string;
  title: string;
  role: string;
  /** Rough reading time, from the number of lines. */
  minutes: number;
  lines: number;
  reason: string;
  why: string;
  /** What the file says about itself, from its opening comment. */
  about?: string;
  exports: string[];
  imports: string[];
  usedBy: string[];
  packages: string[];
  code: string;
  /** Number of lines left out of `code`. */
  hidden: number;
  questions: Question[];
  /** Why it was chosen. Empty for the README and manifest, which always come first. */
  evidence: Evidence[];
}

export interface Term {
  term: string;
  definition: string;
}

export interface ModuleSummary {
  path: string;
  role: string;
  files: number;
  detail: string;
}

export type ArchGraphNodeKind = "readme" | "config" | "core" | "utils" | "api" | "component";

export interface ArchGraphNode {
  id: string;
  label: string;
  kind: ArchGraphNodeKind;
  position: { x: number; y: number };
  purpose: string;
  dependencies: string[];
  usedBy: string[];
  lines: number;
}

export interface ArchGraphEdge {
  id: string;
  source: string;
  target: string;
}

export interface FileCounts {
  total: number;
  ignored: number;
  source: number;
  read: number;
  selected: number;
}

export interface RepoPilotAnalysis {
  version: number;
  analyzedAt: string;
  repository: Repository;
  summary: string;
  highlights: string[];
  journey: LearningStep[];
  check?: OrderCheck;
  choice?: ChoiceCheck;
  flow: { file: string; detail: string }[];
  modules: ModuleSummary[];
  graph: { nodes: ArchGraphNode[]; edges: ArchGraphEdge[] };
  entryPoints: EntryPoint[];
  importantFiles: { path: string; purpose: string }[];
  ignored: { path: string; why: string }[];
  dependencies: { role: string; items: string[] }[];
  concepts: Term[];
  glossary: Term[];
  interview: { q: string; a: string }[];
  counts: FileCounts;
  /** Plain statements about what this analysis could not see. */
  limits: string[];
}
