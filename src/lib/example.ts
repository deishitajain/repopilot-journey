// Real results, so the home page can show them without calling GitHub.
// Made by running RepoPilot on each repository on 30 December 2026.

/** What RepoPilot says about creating an account in github.com/bradtraversy/mern-tutorial. */
export const EXAMPLE_STEPS = [
  "Reads `name`, `email` and `password` from what the visitor sent.",
  "If `name`, `email` or `password` is empty, stops with the error “Please add all fields”.",
  "Looks up one `User` in the database by `email`.",
  "If there is one, stops with the error “User already exists”.",
  "Scrambles `password` so it can’t be read back.",
  "Adds a new `User` to the database.",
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
    choice: { chosen: 1, alphabetical: 0.7, chance: 0.77 },
    order: { files: 7, route: 6, alphabetical: 5, chance: 5.3 },
  },
  {
    name: "excalidraw",
    language: "TypeScript",
    choice: { chosen: 0.46, alphabetical: 0.12, chance: 0.19 },
    order: { files: 7, route: 6, alphabetical: 5, chance: 4.6 },
  },
  {
    name: "express",
    language: "JavaScript",
    choice: null,
    order: { files: 7, route: 6, alphabetical: 5, chance: 4.4 },
  },
];
