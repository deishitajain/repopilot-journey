// Small helpers for showing explanations.

import type { TraceStep } from "./types";

const SHOWN = 14;

/** Turns steps that are indented with tabs into a tree, each with the lines of code it describes. */
export function nest(steps: string[], file?: string[]): TraceStep[] {
  const root: TraceStep = { text: "", steps: [] };
  const stack = [root];
  for (const raw of steps) {
    const depth = /^\t*/.exec(raw)![0].length;
    const [text, lines] = raw.slice(depth).split("\u0001") as [string, string?];
    const step: TraceStep = { text, steps: [] };
    if (lines && file && !text.endsWith(":")) {
      const [from, to] = lines.split("-").map(Number) as [number, number];
      const shown = file.slice(from - 1, Math.min(to, from - 1 + SHOWN));
      const extra = Math.min(...shown.filter((l) => l.trim()).map((l) => l.search(/\S/)));
      step.line = from;
      step.code = shown.map((l) => l.slice(extra).trimEnd().slice(0, 400)).join("\n");
      if (to - from >= SHOWN) step.code += "\n…";
    }
    stack.length = Math.min(stack.length, depth + 1);
    stack.at(-1)!.steps.push(step);
    stack.push(step);
  }
  return root.steps;
}

/** The part of an id that a person would say: `renderArena` for `index.html#renderArena`. */
export const said = (id: string) => {
  const name = id.split("#")[1];
  return name === "startup"
    ? "What runs first"
    : name === "page"
      ? "The page"
      : name === "state"
        ? "What it remembers"
        : (name ?? id);
};
