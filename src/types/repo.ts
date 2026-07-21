export interface RepoEntryPoint {
  path: string;
  badge?: string;
  description: string;
}

export interface RepoDependency {
  name: string;
  type: string;
  description?: string;
}

export interface ExecutionStep {
  step: number;
  title: string;
  description: string;
  file?: string;
}

export interface EducationalContext {
  prerequisites?: string;
  whyThisFile?: string;
  executionFlow?: string;
  whatToSkip?: string;
  whatToReadNext?: string;
}

export interface LearningPathStep {
  id: string;
  title: string;
  duration?: string;
  status?: "completed" | "in-progress" | "locked";
  description: string;
  keyTakeaways?: string[];
  modulePath?: string;
  educationalContext?: EducationalContext;
}

export interface ConceptItem {
  id: string;
  name: string;
  category?: string;
  description: string;
}

export interface RepoPayload {
  repository: {
    name?: string;
    description?: string;
    url?: string;
    stars?: number | string;
  };
  metrics: {
    totalModules?: number;
    coreConcepts?: number;
    learningTime?: string;
    difficulty?: string;
  };
  architecture: {
    overview?: string;
    keyEntryPoints?: RepoEntryPoint[];
  };
  learningPath: LearningPathStep[];
  overview?: {
    summary?: string;
    highlights?: string[];
  };
  systemOverview?: {
    description?: string;
    architectureType?: string;
  };
  entryPoints: RepoEntryPoint[];
  dependencies: RepoDependency[];
  executionFlow: ExecutionStep[];
  concepts: ConceptItem[];
}
