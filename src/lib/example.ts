// Real results, so the home page can show them without calling GitHub.
// Made by running RepoPilot on each repository on 30 December 2026.

export const EXAMPLE_ROUTE = [
  { file: "README.md", minutes: 3, role: "Overview" },
  { file: "pyproject.toml", minutes: 4, role: "Manifest" },
  { file: "src/click/__init__.py", minutes: 4, role: "Entry point" },
  { file: "src/click/core.py", minutes: 40, role: "Core code" },
  { file: "src/click/types.py", minutes: 40, role: "Shared helpers" },
  { file: "src/click/utils.py", minutes: 27, role: "Shared helpers" },
  { file: "src/click/exceptions.py", minutes: 17, role: "Core code" },
  { file: "src/click/_compat.py", minutes: 26, role: "Core code" },
  { file: "src/click/termui.py", minutes: 40, role: "Core code" },
];

export const RESULTS = [
  {
    name: "click",
    language: "Python",
    choice: { chosen: 0.93, alphabetical: 0.46, chance: 0.67 },
    order: { files: 7, route: 6, alphabetical: 5, chance: 5.9 },
  },
  {
    name: "cobra",
    language: "Go",
    choice: { chosen: 0.97, alphabetical: 0.7, chance: 0.77 },
    order: { files: 7, route: 6, alphabetical: 5, chance: 5.6 },
  },
  {
    name: "excalidraw",
    language: "TypeScript",
    choice: { chosen: 0.6, alphabetical: 0.12, chance: 0.19 },
    order: { files: 7, route: 4, alphabetical: 3, chance: 3.4 },
  },
  {
    name: "express",
    language: "JavaScript",
    choice: null,
    order: { files: 7, route: 6, alphabetical: 5, chance: 4.4 },
  },
  {
    name: "hexyl",
    language: "Rust",
    choice: null,
    order: { files: 4, route: 2, alphabetical: 1, chance: 1.7 },
  },
];
