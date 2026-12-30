// Single source of truth for RepoPilot's analysis payload.
// `analyze.ts` builds it from a real repository and every page reads from it.

/** Goes up when the shape or the rules change, so that saved guides are made again. */
export const ANALYSIS_VERSION = 4;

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

/** A piece of code explained in order. */
export interface Explained {
  name: string;
  kind: string;
  /** First and last line in the file. */
  from: number;
  to: number;
  about?: string;
  /** What its name says it does, in plain words. */
  purpose?: string;
  steps: TraceStep[];
}

/** What happens after one action, step by step, following the functions it runs. */
export interface Trace {
  label: string;
  where: string;
  steps: TraceStep[];
}
export interface TraceStep {
  text: string;
  /** The code that this step describes, and the line it starts on. */
  code?: string;
  line?: number;
  /** The function this step runs, when its own steps are inside. */
  runs?: string;
  steps: TraceStep[];
}

/** A coding idea, explained where a reader first meets it. */
export interface Idea {
  name: string;
  plain: string;
  /** A line of this project's code that uses it. */
  example: string;
  line: number;
}

/** A place to go next, and what connects it to the current stop. */
export interface Onward {
  file: string;
  because: string;
}

export interface LearningStep {
  /** Unique in the guide: a path, or a path and a name such as `index.html#renderArena`. */
  file: string;
  /** Where to find it on GitHub. */
  path: string;
  /** The line that `code` starts on. */
  from: number;
  /** What its name says it does, in plain words. */
  purpose?: string;
  /** What this piece does, in order. */
  steps: TraceStep[];
  /** The main pieces inside a whole file. */
  inside: Explained[];
  /** Short facts, such as what it changes and where it draws. */
  facts: { label: string; items: string[] }[];
  /** Coding ideas that a reader hasn't met on an earlier stop. */
  ideas: Idea[];
  onward: Onward[];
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

/** A named piece of the project, to look up. */
export interface Named {
  name: string;
  path: string;
  line: number;
  says: string;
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
  /** Whether stops are whole files, or pieces of files in a project with very few. */
  unit: "file" | "piece";
  /** The one place to begin, and the reasons for it. */
  entry?: { path: string; why: string };
  /** Languages and outside code, in plain words. */
  madeWith: Term[];
  /** How the project works, one plain fact at a time. */
  works: string[];
  traces: Trace[];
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
  /** Every named piece of the files that were read, in one line each. */
  names: Named[];
  concepts: Term[];
  glossary: Term[];
  interview: { q: string; a: string }[];
  counts: FileCounts;
  /** Plain statements about what this analysis could not see. */
  limits: string[];
}
