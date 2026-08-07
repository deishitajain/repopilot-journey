import { defineMcp } from "@lovable.dev/mcp-js";
import getRepositoryOverview from "./tools/get-repository-overview";
import getArchitecture from "./tools/get-architecture";
import getLearningJourney from "./tools/get-learning-journey";
import getFilesGuide from "./tools/get-files-guide";
import searchConcepts from "./tools/search-concepts";

export default defineMcp({
  name: "repopilot-journey",
  title: "RepoPilot Journey",
  version: "0.1.0",
  instructions:
    "Tools for RepoPilot, a repository intelligence platform that builds a navigable mental model of a codebase. Use `get_repository_overview` for identity and purpose, `get_architecture` for modules, dependency graph and execution flow, `get_learning_journey` for the ordered reading path, `get_files_guide` for which files matter and which to skip, and `search_concepts` for concepts, glossary and interview prep.",
  tools: [
    getRepositoryOverview,
    getArchitecture,
    getLearningJourney,
    getFilesGuide,
    searchConcepts,
  ],
});
