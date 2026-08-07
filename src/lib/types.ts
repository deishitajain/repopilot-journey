// Single source of truth for RepoPilot's analysis payload.
// Every page reads from this shape. When the n8n webhook is wired,
// it must return an object matching RepoPilotAnalysis.

export interface Repository {
  url: string;
  owner: string;
  name: string;
  branch: string;
  stars: string | null;
  primaryLanguage: string | null;
  alsoPresent: string[];
  framework: string | null;
  type: string | null;
  size: string | null;
  complexityScore: number | null;
  healthScore: number | null;
  estimatedLearningTime: string | null;
}

export interface Purpose {
  summary: string;
  bullets: string[];
}

export interface ExecutiveSummaryItem {
  label: string;
  value: string;
}

export type FlowIcon =
  | "trigger"
  | "scheduler"
  | "reconciler"
  | "commit"
  | "renderer"
  | "host";

export interface ExecutionFlowStep {
  label: string;
  icon: FlowIcon;
  detail: string;
}

export type ArchIcon =
  | "api"
  | "reconciler"
  | "scheduler"
  | "renderer"
  | "server"
  | "shared";

export interface ArchitectureModule {
  label: string;
  icon: ArchIcon;
  note: string;
  detail: string;
}

export interface EntryPoint {
  path: string;
  why: string;
}

export interface LearningStep {
  n: string;
  file: string;
  difficulty: string;
  time: string;
  coverage: number;
  done: boolean;
  reason: string;
  why: string;
  prerequisites: string[];
  readBefore: string | null;
  readAfter: string | null;
  commonMistakes: string[];
  keyTakeaways: string[];
  /** Full lesson content for reading mode. Null until the backend supplies it. */
  lesson: Lesson | null;
}

export interface LessonSection {
  heading: string;
  body: string;
  code: string | null;
}

export interface LessonChoice {
  label: string;
  correct: boolean;
}

export interface LessonCheckpoint {
  question: string;
  choices: LessonChoice[];
}

export interface Lesson {
  title: string;
  intro: string;
  sections: LessonSection[];
  callout: string | null;
  checkpoint: LessonCheckpoint | null;
  concepts: string[];
  relatedFiles: string[];
  dependencies: string[];
}

export interface Concept {
  name: string;
  detail: string;
  mastery: number | null;
}

export interface ImportantFile {
  path: string;
  purpose: string;
  before: string;
  after: string;
}

export interface IgnorePath {
  path: string;
  why: string;
}

export interface DependencyRow {
  role: string;
  items: string[];
}

export interface KnowledgeCoverageRow {
  label: string;
  pct: number;
}

export interface FingerprintField {
  label: string;
  value: string;
  mono: boolean;
}

export interface RepositoryFingerprint {
  fields: FingerprintField[];
  sourceNote: string | null;
}

export interface READMEComparison {
  readme: string[];
  repopilot: string[];
}

export interface StartHere {
  minutes: number;
  steps: string[];
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface InterviewQuestion {
  q: string;
  a: string;
}

export type ArchGraphNodeKind =
  | "readme"
  | "config"
  | "core"
  | "utils"
  | "api"
  | "component";

export interface ArchGraphNode {
  id: string;
  label: string;
  kind: ArchGraphNodeKind;
  position: { x: number; y: number };
  purpose: string;
  dependencies: string[];
  usedBy: string[];
  complexity: "Low" | "Medium" | "High";
}

export interface ArchGraphEdge {
  id: string;
  source: string;
  target: string;
}

export interface ArchitectureGraph {
  nodes: ArchGraphNode[];
  edges: ArchGraphEdge[];
}

export interface LoadingIntel {
  total: number;
  ignored: number;
  relevant: number;
  selected: number;
  stages: number;
}

export interface ProgressSnapshot {
  overall: number;
  filesCompleted: number;
  totalFiles: number;
  hoursStudied: string;
  upcoming: string[];
}

export interface ExportOption {
  name: string;
  desc: string;
  hint: string;
  icon: "markdown" | "pdf" | "notion" | "obsidian" | "web";
}

export interface RepoPilotAnalysis {
  repository: Repository;
  purpose: Purpose;
  executiveSummary: ExecutiveSummaryItem[];
  executionFlow: ExecutionFlowStep[];
  architecture: ArchitectureModule[];
  architectureGraph: ArchitectureGraph;
  entryPoints: EntryPoint[];
  learningJourney: LearningStep[];
  conceptChain: string[];
  concepts: Concept[];
  importantFiles: ImportantFile[];
  ignoreForNow: IgnorePath[];
  dependencies: DependencyRow[];
  skillsUnlocked: string[];
  knowledgeCoverage: KnowledgeCoverageRow[];
  fingerprint: RepositoryFingerprint;
  readmeComparison: READMEComparison;
  startHere: StartHere;
  glossary: GlossaryTerm[];
  interviewQuestions: InterviewQuestion[];
  loadingIntel: LoadingIntel;
  progress: ProgressSnapshot;
  exportOptions: ExportOption[];
}