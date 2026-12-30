// Turns the pieces found by `parts.ts` into a guide: how the project works, what
// happens after each action, and, when nearly all the code sits in a few files,
// a route through the pieces instead of the files.

import { wordsFor } from "./addresses";
import { checkChoice, checkOrder } from "./check";
import { readable, sentence } from "./javascript";
import { baseName, languageOf } from "./languages";
import { clip, inShort, type Part, type Program } from "./parts";
import { nest } from "./steps";
import type { teacher } from "./ideas";
import { purpose, unmark } from "./words";
import type {
  Named,
  Evidence,
  Explained,
  LearningStep,
  Onward,
  Question,
  Trace,
  TraceStep,
} from "./types";

const PIECES = 11;
const TRACES = 20;
const NAMES = 700;
const LONGEST = 160;

const runs = (p: Part) => ["function", "component", "start", "section", "class"].includes(p.kind);
const named = (id: string) => id.slice(id.lastIndexOf("#") + 1);
const code = (name: string) => `\`${name}\``;
const lines = (p: Part) => p.to - p.from + 1;
const plural = (n: number, word: string) =>
  `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
/** How many of its steps are arithmetic. */
const sumsIn = (p: Part) =>
  p.steps.filter((s) => /^\t*(?:Works out|Adds|Sets) .*` (?:as|to) `.*[\w)\]] [*/+-] [\w(]/.test(s))
    .length;
const KINDS: Record<Part["kind"], string> = {
  page: "The page",
  data: "Data",
  state: "Memory",
  start: "Start",
  function: "Function",
  component: "Component",
  class: "Class",
  section: "Section",
};

/** Routes between files say little when most of the code is in one or two of them. */
export function fewFiles(program: Program, contents: Map<string, string>): boolean {
  const sizes = new Map<string, number>();
  for (const p of program.parts.values())
    if (runs(p)) sizes.set(p.file, contents.get(p.file)!.split("\n").length);
  const pieces = [...program.parts.values()].filter(runs).length;
  if (pieces < 4) return false;
  // A route through pieces only helps if the pieces can be explained.
  const known = [...program.parts.values()].filter((p) => runs(p) && (p.steps.length || p.about));
  if (known.length < pieces / 2) return false;
  const total = [...sizes.values()].reduce((n, s) => n + s, 0);
  return sizes.size <= 4 || Math.max(...sizes.values()) > Math.max(300, total * 0.6);
}

/* ── How it works ───────────────────────────────────────────────────── */

export function howItWorks(program: Program): string[] {
  const parts = [...program.parts.values()];
  const out: string[] = [];
  const touched = (kind: string) => [
    ...new Set(parts.flatMap((p) => p.touches.filter((t) => t.kind === kind).map((t) => t.name))),
  ];

  const pages = new Set(program.regions.map((r) => r.id.split("@")[0]!));
  if (pages.size === 1)
    out.push(
      `It is one web page in ${plural(program.regions.length, "part")}: ${sentence(
        program.regions.map((r) => r.label),
        7,
      )}.`,
    );
  else if (pages.size)
    out.push(`It has ${pages.size} web pages: ${sentence([...pages].map(code), 7)}.`);

  const data = parts
    .filter((p) => p.kind === "data" && (p.shape?.entries ?? 0) > 2 && p.shape!.fields.length)
    .sort((a, b) => lines(b) - lines(a))[0];
  if (data)
    out.push(
      `Its information is written into the code. The largest set is ${code(data.name)}: ${plural(data.shape!.entries, "entry").replace("entrys", "entries")}, each with ${sentence(data.shape!.fields.map(code), 5)}.`,
    );

  if (program.addresses.length > 1)
    out.push(
      `It is a server that answers ${plural(program.addresses.length, "web address").replace(/addresss$/, "addresses")}, such as ${sentence(
        program.addresses.slice(0, 4).map((a) => code(a.path)),
        4,
      )}.`,
    );
  const tables = parts.filter((p) => p.table);
  if (tables.length)
    out.push(
      `It keeps its information in a database, in ${plural(tables.length, "table")}: ${sentence(
        tables.map((t) => code(tableName(t))),
        7,
      )}.`,
    );

  const state = parts
    .filter((p) => p.kind === "state")
    .sort((a, b) => b.usedBy.length - a.usedBy.length)[0];
  const moving = state?.values
    ?.filter((v) => v.changedBy.length)
    .sort((a, b) => b.changedBy.length - a.changedBy.length);
  if (moving && moving.length > 1)
    out.push(
      `While it runs, it keeps track of ${plural(moving.length, "thing")} that change, such as ${sentence(
        moving.slice(0, 4).map((v) => code(v.name)),
        4,
      )}.${program.regions.length ? " The page is drawn from these." : ""}`,
    );

  const busiest = parts
    .filter(
      (p) => (p.kind === "function" || p.kind === "class") && lines(p) > 14 && p.usedBy.length > 1,
    )
    .sort(
      (a, b) =>
        b.usedBy.length * 12 +
        Math.min(lines(b), 80) -
        a.usedBy.length * 12 -
        Math.min(lines(a), 80),
    )
    .slice(0, 2);
  if (busiest.length)
    out.push(
      `Much of the work goes through ${busiest.map((p) => `${code(p.name)} (used by ${plural(p.usedBy.length, "other piece")})`).join(" and ")}.`,
    );

  const sums = parts
    .filter((p) => p.kind === "function" && sumsIn(p) > 3 && !busiest.includes(p))
    .sort((a, b) => sumsIn(b) * b.usedBy.length - sumsIn(a) * a.usedBy.length)[0];
  if (sums) out.push(`The main calculation is in ${code(sums.name)}.`);

  const network = touched("network");
  const hosts = network.filter((n) => !n.includes(" "));
  if (hosts.length) out.push(`While it runs, it asks ${sentence(hosts.map(code), 5)} for data.`);
  else if (network.length) out.push("It asks other addresses for data, worked out while it runs.");
  const storage = touched("storage");
  if (storage.length)
    out.push(
      `It saves ${sentence(storage.map(code), 5)} in the visitor's own browser, so that data stays on one device.`,
    );
  const files = touched("file");
  if (files.length) out.push(`It reads or writes ${sentence(files.map(code), 5)}.`);
  if (program.libraries.length)
    out.push(`It loads code from elsewhere: ${sentence(program.libraries.map(code), 6)}.`);
  return out;
}

/* ── What happens when ──────────────────────────────────────────────── */

export function traces(program: Program, entry?: string): Trace[] {
  const out: Trace[] = [];
  const seen = new Set<string>();
  const starts = [...program.parts.values()].filter(
    (p) => p.kind === "start" && p.steps.length > (program.regions.length ? 0 : 2),
  );
  // Every file runs its loose lines when it is loaded, but only some of them set a program going.
  const goes = starts.filter((p) =>
    p.name === "startup"
      ? /\.listen\(|__main__|createServer|\b(app|server|uvicorn|asyncio)\.run\(|\.mainloop\(/.test(
          p.text,
        )
      : starts.length < 4,
  );
  const start =
    starts.find((p) => languageOf(p.file) === "html") ??
    starts.find((p) => p.file === entry) ??
    (program.regions.length ? undefined : goes[0]);
  if (start)
    out.push({
      label: languageOf(start.file) === "html" ? "The page opens" : "The program starts",
      where: baseName(start.file),
      steps: follow(start, program),
    });
  // Several buttons can run the same function. Show each function once.
  for (const a of program.actions) {
    if (out.length >= TRACES) break;
    const part = program.parts.get(a.runs);
    if (!part || seen.has(a.runs) || !part.steps.length || /^close\b/i.test(a.label)) continue;
    seen.add(a.runs);
    out.push({
      label: a.label,
      where: a.where,
      steps: [
        {
          text: / \//.test(a.call) ? "Runs the code written for it." : `Runs ${code(a.call)}.`,
          runs: part.id,
          steps: follow(part, program, a.call),
        },
      ],
    });
  }
  return out;
}

/** Values written straight into a call, such as the 5 in `goToStep(5)`, by the name they arrive under. */
function given(part: Part, text: string): Map<string, string> {
  const at = text.lastIndexOf(`${part.name}(`);
  const args =
    at < 0 ? [] : (/^\(([^()]*)\)/.exec(text.slice(at + part.name.length))?.[1] ?? "").split(",");
  const out = new Map<string, string>();
  args.forEach((a, i) => {
    const value = a.trim();
    const name = part.params[i];
    if (name && /^(-?\d+(\.\d+)?|'[^']*'|"[^"]*"|true|false)$/.test(value))
      out.set(name, value.replace(/"/g, "'"));
  });
  return out;
}

const upper = (text: string) => text[0]!.toUpperCase() + text.slice(1);

/** With the values known, some branches can't be taken. Leaves those out, so the trace shows what really runs. */
function settle(steps: TraceStep[], values: Map<string, string>): TraceStep[] {
  if (!values.size) return steps;
  const out: TraceStep[] = [];
  // Whether an earlier branch of the same `if` was: taken, ruled out, or not known.
  let before: boolean | undefined;
  for (const step of steps) {
    const otherwise = /^Otherwise(?:, |:$)/.test(step.text);
    let text = otherwise ? step.text.replace(/^Otherwise(, |:$)/, "") : step.text;
    if (otherwise && before === true) continue;
    const test = /^if `(\w+)` is (not )?(?:`([^`]+)`|([^\s`]+))(?:, |:$)/i.exec(text);
    const value = test && values.get(test[1]!);
    const other = test?.[3] ?? test?.[4];
    if (test && value !== undefined && /^('[^']*'|-?[\d.]+|true|false)$/.test(other!)) {
      const yes = (value === other) === !test[2];
      before = yes;
      if (!yes) continue;
      text = text.slice(test[0].length);
      if (text) out.push({ ...step, text: upper(text) });
      else out.push(...settle(step.steps, values));
      continue;
    }
    if (otherwise && before === false) {
      if (text) out.push({ ...step, text: upper(text) });
      else out.push(...settle(step.steps, values));
      before = undefined;
      continue;
    }
    before = undefined;
    out.push({ ...step, steps: settle(step.steps, values) });
  }
  return out;
}

function follow(part: Part, program: Program, call = "", path: string[] = []): TraceStep[] {
  const values = given(part, call);
  const been = [...path, part.id];
  // Drop the branches that can't run before opening up the functions inside them.
  const open = (steps: TraceStep[]) => {
    for (const step of steps) {
      open(step.steps);
      const next = part.uses
        .map((id) => program.parts.get(id)!)
        .find(
          (p) =>
            p.kind === "function" &&
            new RegExp(
              `\`(?:[^\`]*\\W)?${p.name.split(".").pop()!.replace(/\$/g, "\\$&")}\\(`,
            ).test(step.text),
        );
      if (!next || been.length > 3 || been.includes(next.id) || step.steps.length) continue;
      step.runs = next.id;
      step.steps = follow(next, program, step.text, been);
      const does = purpose(next.name);
      if (does && /^Runs `[^`]*`\.$/.test(step.text))
        step.text = `${step.text.slice(0, -1)}: ${does[0]!.toLowerCase()}${does.slice(1)}`;
    }
    return steps;
  };
  return open(settle(nest(part.steps, program.files.get(part.file)), values));
}

/* ── Explaining one piece ───────────────────────────────────────────── */

/** The methods of a class, each opening to its own steps. */
function methodsOf(p: Part, program: Program): TraceStep[] {
  if (p.kind !== "class") return [];
  return (
    [...program.parts.values()]
      .filter((m) => m.file === p.file && m.name.startsWith(`${p.name}.`) && m.steps.length)
      // Reading or setting one fact, or printing itself, needs no explaining.
      .filter(
        (m) =>
          !/\.(__repr__|__str__|toString|hashCode|equals|String)$/.test(m.name) &&
          !(
            /\.(get|set|is)[A-Z]\w*$/.test(m.name) &&
            m.steps.length === 1 &&
            lines(m) < 6 &&
            !m.about
          ),
      )
      .slice(0, 16)
      .map((m) => {
        const short = m.name.slice(p.name.length + 1);
        const setup = /^(__init__|constructor)$/.test(short) || short === p.name;
        const does = setup ? "runs when a new one is made." : inShort(m);
        return {
          text: `${code(short)}${does ? `: ${does}` : ""}`,
          runs: m.id,
          steps: nest(m.steps.slice(0, 16), program.files.get(m.file)),
        };
      })
  );
}
const stepsOf = (p: Part, program: Program, max = 99): TraceStep[] => [
  ...nest(p.steps.slice(0, max), program.files.get(p.file)),
  ...methodsOf(p, program),
];

export const explained = (p: Part, program: Program): Explained => ({
  name: p.name,
  kind: KINDS[p.kind],
  from: p.from,
  to: p.to,
  about: p.about,
  purpose: whenUsed(p, program) ?? (p.kind === "function" ? purpose(p.name) : undefined),
  steps: stepsOf(p, program, 16),
});

const tableName = (p: Part) => {
  const name = p.name.replace(/(?<=\w)_?Schema$/, "");
  return name[0]!.toUpperCase() + name.slice(1);
};
const joined = (parts: string[], most: number) =>
  parts.length > most
    ? `${parts.slice(0, most).join(", ")}, and ${parts.length - most} more`
    : parts.join(", ").replace(/, ([^,]*)$/, " and $1");

/** What a file is for, judged from the pieces in it. */
export function roleInWords(file: string, program: Program): string | undefined {
  const all = [...program.parts.values()].filter((p) => p.file === file);
  const parts = all.filter((p) => !p.name.includes("."));
  const out: string[] = [];

  const answered = program.addresses.filter((a) => program.parts.get(a.runs)?.file === file);
  const paths = [...new Set(answered.map((a) => code(a.path)))];
  if (paths.length)
    out.push(
      `Decides what happens when someone uses the address ${joined(paths, 4).replace(/ and (?=`[^`]*`$)/, " or ")}.`,
    );

  const tables = parts.filter((p) => p.table);
  if (tables.length === 1)
    out.push(
      `Describes what the database keeps about each ${code(tableName(tables[0]!))}${tables[0]!.fields?.length ? `: ${joined(tables[0]!.fields.map(code), 8)}` : ""}.`,
    );
  else if (tables.length)
    out.push(
      `Describes what the database keeps: ${joined(
        tables.map((t) => code(tableName(t))),
        7,
      )}.`,
    );
  if (out.length) return out.join(" ");

  const views = parts.filter((p) => p.kind === "component");
  if (views.length === 1) {
    const shown = views[0]!.steps
      .map(unmark)
      .filter((s) => /^(Shows|Draws|Picks)\b(?! a small piece)/.test(s))
      .at(-1);
    if (shown) return shown;
  } else if (views.length)
    return `Draws parts of the page: ${joined(
      views.map((v) => code(v.name)),
      6,
    )}.`;

  const start = parts.find((p) => p.kind === "start");
  if (
    start &&
    (parts.filter((p) => /function|class/.test(p.kind)).length < 3 || start.name !== "startup")
  ) {
    const first = start.steps
      .map(unmark)
      .filter((s) => !/^\t|:$/.test(s))
      .slice(0, 2);
    if (first.length) return `This runs first. ${first.join(" ")}`;
  }

  const classes = parts.filter((p) => p.kind === "class");
  if (classes.length === 1) {
    const said = classes[0]!.about && inShort(classes[0]!);
    if (said) return said[0]!.toUpperCase() + said.slice(1);
  }
  const does = parts
    .filter((p) => p.kind === "function")
    .map((p) => purpose(p.name))
    .filter((s): s is string => !!s)
    .map((s) => s.replace(/\.$/, ""));
  if (does.length > 1 || (does.length && parts.length < 3)) {
    const text = joined(
      [...new Set(does)].map((s, i) => (i ? s[0]!.toLowerCase() + s.slice(1) : s)),
      3,
    );
    return `${text}.`;
  }
  const functions = parts.filter((p) => p.kind === "function");
  if (functions.length === 1 && functions[0]!.about) {
    const said = inShort(functions[0]!);
    if (said) return said[0]!.toUpperCase() + said.slice(1);
  }
  return undefined;
}

/** The visit that sets a piece of code going, if there is one. */
function whenUsed(p: Part, program: Program) {
  const a = program.addresses.find((x) => x.runs === p.id);
  if (!a) return undefined;
  const words = wordsFor(a.method, a.path);
  return `Runs when ${words[0]!.toLowerCase()}${words.slice(1)}.`;
}

/** Every piece with a name of its own and what can be said about it in a line. */
export function namesOf(program: Program): Named[] {
  return [...program.parts.values()]
    .filter((p) => /^(data|function|component|class)$/.test(p.kind))
    .map((p) => {
      const step = p.steps.map(unmark).find((s) => !/^\t|^(If|Otherwise)\b/.test(s));
      const more = p.shape ? `${p.shape.entries} entries of information.` : "";
      const says = inShort(p) ?? (step ? step.replace(/:$/, ".") : more);
      return {
        name: p.name,
        path: p.file,
        line: p.from,
        says: clip(says[0] ? says[0].toUpperCase() + says.slice(1) : "", 160),
        weight: p.usedBy.length,
      };
    })
    .filter((n) => n.says)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, NAMES)
    .map(({ weight: _, ...n }) => n);
}

/** The pieces of one file that say most about it. */
export function insideOf(file: string, program: Program): Explained[] {
  return [...program.parts.values()]
    .filter(
      (p) =>
        p.file === file && (p.about || p.steps.length) && lines(p) > 2 && !p.name.includes("."),
    )
    .sort(
      (a, b) =>
        b.usedBy.length * 10 +
        Math.min(lines(b), 120) -
        a.usedBy.length * 10 -
        Math.min(lines(a), 120),
    )
    .slice(0, 8)
    .sort((a, b) => a.from - b.from)
    .map((p) => explained(p, program));
}

function factsOf(p: Part, program: Program) {
  const list = (ids: string[], keep: (q: Part) => boolean) =>
    ids
      .map((id) => program.parts.get(id))
      .filter((q): q is Part => !!q && keep(q))
      .map((q) => q.name);
  const values = [...program.parts.values()].flatMap((s) =>
    (s.values ?? []).filter((v) => v.changedBy.includes(p.name)).map((v) => v.name),
  );
  const screens = new Set(
    p.touches
      .filter((t) => t.kind === "screen")
      .map((t) => program.regions.find((r) => r.elements.includes(t.name))?.label ?? t.name),
  );
  return [
    { label: "Takes", items: p.params },
    { label: "Reads", items: list(p.uses, (q) => q.kind === "data") },
    {
      label: "Changes",
      items: [...new Set([...values, ...list(p.changes, (q) => q.kind === "data")])],
    },
    { label: "Draws in", items: [...screens] },
    { label: "Gives back", items: p.returns ? [p.returns] : [] },
    {
      label: "Saved in the browser as",
      items: p.touches.filter((t) => t.kind === "storage").map((t) => t.name),
    },
    {
      label: "Asks for data",
      items: p.touches.filter((t) => t.kind === "network").map((t) => t.name),
    },
    { label: "Files", items: p.touches.filter((t) => t.kind === "file").map((t) => t.name) },
  ].filter((f) => f.items.length);
}

/* ── A route through the pieces ─────────────────────────────────────── */

export function pieceRoute(
  program: Program,
  slots: number,
  mix: {
    pick: (items: string[], n: number, seed: string) => string[];
    shuffle: (items: string[], seed: string) => string[];
    entry?: string;
    teach: ReturnType<typeof teacher>;
  },
) {
  const parts = [...program.parts.values()];
  const part = (id: string) => program.parts.get(id)!;
  const links = (id: string) => part(id).uses.filter((u) => runs(part(u)));

  // How many calls away from the start, or from something a visitor does.
  const distance = new Map<string, number>();
  const first = [
    ...parts.filter((p) => p.kind === "start").map((p) => p.id),
    ...program.actions.map((a) => a.runs),
  ];
  const queue = [
    ...new Set(
      first.length ? first : parts.filter((p) => runs(p) && !p.usedBy.length).map((p) => p.id),
    ),
  ];
  queue.forEach((id) => distance.set(id, 0));
  for (let i = 0; i < queue.length; i++)
    for (const next of links(queue[i]!))
      if (!distance.has(next)) {
        distance.set(next, distance.get(queue[i]!)! + 1);
        queue.push(next);
      }

  const evidence = (p: Part): Evidence[] => {
    const draws = p.touches.some((t) => t.kind === "screen");
    const outside = p.touches.some((t) => t.kind === "network" || t.kind === "file");
    return [
      {
        label: `Used by ${plural(p.usedBy.length, "piece")}`,
        points: Math.min(p.usedBy.length, 8) * 5,
      },
      {
        label: `Brings together ${plural(p.uses.length, "piece")}`,
        points: Math.min(p.uses.length, 10) * 3,
      },
      { label: `${plural(lines(p), "line")} long`, points: Math.min(lines(p), 120) / 6 },
      { label: "Changes what the program remembers", points: p.changes.length ? 6 : 0 },
      { label: "Does the arithmetic", points: Math.min(sumsIn(p), 5) * 4 },
      { label: "Draws on the page", points: draws ? 4 : 0 },
      { label: "Reaches outside the program", points: outside ? 8 : 0 },
      { label: "Runs first", points: p.kind === "start" ? 12 : 0 },
      { label: "Explains itself in a comment", points: p.about ? 4 : 0 },
      { label: "Very short", points: lines(p) < 7 && p.kind === "function" ? -14 : 0 },
      {
        label: "A small helper that relies on nothing else",
        points: !p.uses.length && lines(p) < 20 ? -10 : 0,
      },
    ].map((e) => ({ ...e, points: Math.round(e.points) }));
  };
  const weigh = (p: Part) => evidence(p).reduce((n, e) => n + e.points, 0);

  // The page, the main data and the memory come first: the functions only make sense with them.
  const page = parts.filter((p) => p.kind === "page").slice(0, 2);
  const data = parts
    .filter(
      (p) => p.kind === "data" && p.usedBy.length && (p.shape?.entries ?? 0) > 1 && lines(p) > 5,
    )
    .sort(
      (a, b) =>
        b.usedBy.length * 8 + Math.min(lines(b), 60) - a.usedBy.length * 8 - Math.min(lines(a), 60),
    )
    .slice(0, 1);
  const state = parts.filter((p) => p.kind === "state" && (p.values?.length ?? 0) > 1).slice(0, 1);
  const begin = parts
    .filter((p) => p.kind === "start" && (p.steps.length > 1 || p.file === mix.entry))
    .sort((a, b) => Number(b.file === mix.entry) - Number(a.file === mix.entry))
    .slice(0, 1);
  const opening = [...page, ...data, ...state, ...begin];
  const working = parts.filter(
    (p) => runs(p) && (p.kind !== "start" || !begin.length) && !begin.includes(p),
  );
  // A class and its methods would say the same thing twice.
  const chosen = working
    .filter((p) => {
      const owner = p.name.includes(".") && program.parts.get(`${p.file}#${p.name.split(".")[0]}`);
      // Short methods are explained with their class. Long ones get a stop of their own.
      return !owner || lines(p) > 24;
    })
    .sort((a, b) => weigh(b) - weigh(a))
    .slice(0, Math.max(3, Math.min(slots, PIECES) - opening.length));

  // Sections of a notebook are already in order. Elsewhere, follow the calls.
  const order: Part[] = [...begin];
  const pool = new Set(chosen);
  if (chosen.every((p) => p.kind === "section"))
    order.push(...chosen.sort((a, b) => a.from - b.from));
  else
    while (pool.size) {
      const next = [...pool].sort((a, b) => {
        const link = (p: Part) => order.filter((o) => o.uses.includes(p.id)).length;
        const far = (p: Part) => distance.get(p.id) ?? 9;
        return (
          Number(b.kind === "start") - Number(a.kind === "start") ||
          Number(link(b) > 0) - Number(link(a) > 0) ||
          far(a) - far(b) ||
          (a.file < b.file ? -1 : a.file > b.file ? 1 : a.from - b.from)
        );
      })[0]!;
      order.push(next);
      pool.delete(next);
    }

  const all = [...new Set([...opening, ...order])];
  const reason = (p: Part): string => {
    if (p.about) return p.about;
    if (p.kind === "page")
      return `What a visitor sees: ${sentence(
        program.regions.filter((r) => r.id.startsWith(`${p.file}@`)).map((r) => r.label),
        6,
      )}.`;
    if (p.kind === "data")
      return `${plural(p.shape!.entries, "entry").replace("entrys", "entries")} of information that the rest of the code reads.${p.shape!.fields.length ? ` Each one has ${sentence(p.shape!.fields.map(code), 5)}.` : ""}`;
    if (p.kind === "state")
      return "What the program remembers while it runs, and which functions change it.";
    const plain = p.steps.filter((s) => !s.startsWith("\t")).map(unmark);
    const telling = plain.filter((s) =>
      /^(Draws|Asks|Saves|Sets|Keeps|Looks|Runs|Shows|Goes|Fills|Offers|Adds|Copies)/.test(s),
    );
    const said = [...new Set((telling.length ? telling : plain).filter((s) => !s.endsWith(":")))]
      .slice(0, 2)
      .join(" ");
    return said || `${readable(p.name)}, in ${plural(lines(p), "line")}.`;
  };
  const why = (p: Part, i: number): string => {
    if (p.kind === "page")
      return "This is what the browser opens. Know the screens first. Every function on this route exists to fill one of them.";
    if (p.kind === "data")
      return "Read one entry to learn its shape, then skip the rest. You will see these field names everywhere.";
    if (p.kind === "state")
      return "Most functions either change one of these or draw from them. Keep the names in mind.";
    if (p.kind === "start")
      return page.length
        ? "This is what runs first, before a visitor touches anything."
        : "This is what runs when the file is started. Everything else waits to be called.";
    const said: string[] = [];
    const before = all.slice(0, i).filter((q) => q.uses.includes(p.id) && runs(q));
    if (before.length)
      said.push(
        `You've just seen it used by ${sentence(
          before.map((q) => (q.kind === "start" ? "what runs first" : q.name)),
          3,
        )}.`,
      );
    const by = program.actions.filter((a) => a.runs === p.id);
    if (by.length)
      said.push(
        `It runs when someone uses ${sentence(
          by.map((a) => `“${a.label}”`),
          3,
        )}.`,
      );
    const more = p.usedBy.filter((id) => runs(part(id))).length;
    if (more > 1) said.push(`${plural(more, "piece")} of code rely on it.`);
    const later = all.slice(i + 1).filter((q) => p.uses.includes(q.id));
    if (later.length)
      said.push(
        `It leads to ${sentence(
          later.map((q) => q.name),
          3,
        )}, later on the route.`,
      );
    return (
      said.join(" ") ||
      "It holds a good share of the code, even though nothing on the route runs it directly."
    );
  };

  /** Where the code itself leads from here, as far as it is on the route. */
  const onward = (p: Part, i: number): Onward[] =>
    all.slice(i + 1).flatMap((q) => {
      const because =
        p.kind === "page"
          ? q.kind === "start"
            ? "Runs as soon as the page has loaded."
            : q.kind === "data"
              ? "Holds the information that fills the page."
              : q.kind === "state"
                ? "Keeps track of what the visitor has chosen."
                : undefined
          : p.uses.includes(q.id)
            ? `${p.kind === "start" ? "Runs next" : `${code(p.name)} ${runs(q) ? "runs" : "reads"} it`}. ${purpose(q.name) ?? ""}`.trim()
            : undefined;
      return because ? [{ file: q.id, because }] : [];
    });
  const journey: LearningStep[] = all.map((p, i) => {
    const text = p.kind === "data" ? firstEntry(p.text) : p.kind === "page" ? "" : outdent(p.text);
    const shown = text.split("\n").slice(0, LONGEST);
    return {
      file: p.id,
      path: p.file,
      from: p.from,
      title:
        p.kind === "page"
          ? baseName(p.file)
          : p.kind === "state"
            ? "What it remembers"
            : p.kind === "start"
              ? "What runs first"
              : p.name,
      role: KINDS[p.kind],
      minutes: ["page", "data", "state"].includes(p.kind)
        ? 2
        : Math.min(15, Math.max(1, Math.round(lines(p) / 14))),
      lines: lines(p),
      reason: clip(reason(p), 340),
      why: why(p, i),
      about: p.about,
      purpose: p.kind === "function" ? purpose(p.name) : undefined,
      steps:
        p.kind === "page"
          ? nest(pageSteps(p, program))
          : p.kind === "state"
            ? nest(stateSteps(p))
            : p.kind === "data"
              ? nest(readers(p, program), program.files.get(p.file))
              : stepsOf(p, program),
      ideas: mix.teach(
        p.file,
        p.kind === "page" ? (program.files.get(p.file) ?? []) : p.text.split("\n"),
        p.kind === "page" ? 1 : p.from,
        p.kind === "page",
      ),
      onward: onward(p, i),
      inside: [],
      facts: factsOf(p, program),
      exports: [],
      imports: p.uses,
      usedBy: p.usedBy,
      packages: [],
      code: shown.join("\n"),
      hidden: p.kind === "page" ? 0 : Math.max(0, lines(p) - shown.length),
      questions: questionsFor(p, program, mix),
      evidence: opening.includes(p) ? [] : evidence(p).filter((e) => e.points),
    };
  });

  const testable = [...new Set([...data, ...state, ...order])].map((p) => p.id);
  const everything = parts.filter((p) => p.kind !== "page").map((p) => p.id);
  const notebook = order.every((p) => p.kind === "section");
  return {
    journey,
    distance,
    ranked: [...parts]
      .filter(runs)
      .sort((a, b) => weigh(b) - weigh(a))
      .map((p) => p.id),
    describe: (id: string) => clip(reason(part(id)), 220),
    check: notebook ? undefined : checkOrder(testable, (id) => part(id).uses),
    choice: notebook ? undefined : checkChoice(testable, everything, (id) => part(id).uses),
  };
}

const pageSteps = (p: Part, program: Program) =>
  program.regions
    .filter((r) => r.id.startsWith(`${p.file}@`))
    .flatMap((r) => {
      const fills = [...program.parts.values()].filter((q) =>
        q.touches.some((t) => t.kind === "screen" && r.elements.includes(t.name)),
      );
      return [
        `${r.label}${r.heading ? `, headed “${r.heading}”` : ""}. Line ${r.from}.`,
        ...(fills.length
          ? [
              `\tFilled or changed by ${sentence(
                fills.map((q) => code(q.name)),
                5,
              )}.`,
            ]
          : []),
      ];
    });
const stateSteps = (p: Part) =>
  (p.values ?? []).map(({ name, changedBy }) =>
    changedBy.length
      ? `${code(name)} is changed by ${sentence(changedBy.map(code), 5)}.`
      : `${code(name)} is set once and then only read.`,
  );
const readers = (p: Part, program: Program) =>
  p.usedBy.map((id) => {
    const q = program.parts.get(id)!;
    const found = q.steps.find((s) => s.includes(p.name));
    const line = found && unmark(found).trim();
    return line
      ? `${code(q.name)}: ${line[0]!.toLowerCase()}${line.slice(1)}`
      : `${code(q.name)} reads it.`;
  });

/** One entry shows the shape of all of them. */
function firstEntry(text: string) {
  const all = outdent(text).split("\n");
  const end = all.findIndex((l, i) => i > 1 && /^ {2,4}[}\]],?$/.test(l));
  return end > 0 && end < all.length - 2
    ? all.slice(0, end + 1).join("\n")
    : all.slice(0, 40).join("\n");
}
function outdent(text: string) {
  const all = text.split("\n");
  const rest = all.slice(1).filter((l) => l.trim());
  const extra = Math.min(...rest.map((l) => /^\s*/.exec(l)![0].length), 99);
  return extra === 99
    ? text
    : [
        all[0],
        ...all.slice(1).map((l) => l.slice(Math.min(extra, /^\s*/.exec(l)![0].length))),
      ].join("\n");
}

function questionsFor(
  p: Part,
  program: Program,
  { pick, shuffle }: Pick<Parameters<typeof pieceRoute>[2], "pick" | "shuffle">,
): Question[] {
  const out: Question[] = [];
  const parts = [...program.parts.values()];
  const ask = (prompt: string, answer: string | undefined, wrong: string[], explain: string) => {
    const others = [...new Set(wrong)].filter((w) => w !== answer);
    if (answer && others.length > 1 && out.length < 2)
      out.push({
        prompt,
        answer,
        choices: shuffle([answer, ...pick(others, 3, p.id)], p.id + prompt),
        explain,
      });
  };
  if (!runs(p)) return out;
  const values = parts.flatMap((s) => s.values ?? []);
  const changes = values.filter((v) => v.changedBy.includes(p.name)).map((v) => v.name);
  ask(
    "Which of these does it change?",
    changes[0],
    values.filter((v) => !p.text.includes(v.name)).map((v) => v.name),
    `It changes ${sentence(changes, 6)}.`,
  );
  const calls = p.uses.filter((id) => runs(program.parts.get(id)!)).map(named);
  ask(
    "Which of these does it rely on?",
    calls[0],
    parts
      .filter((q) => runs(q) && q.kind !== "start" && q.id !== p.id && !p.text.includes(q.name))
      .map((q) => q.name),
    `It relies on ${sentence(calls, 6)}.`,
  );
  const by = p.usedBy
    .filter((id) => runs(program.parts.get(id)!) && program.parts.get(id)!.kind !== "start")
    .map(named);
  ask(
    "If you broke this, which of these would break too?",
    by[0],
    parts
      .filter((q) => runs(q) && q.kind !== "start" && q.id !== p.id && !p.usedBy.includes(q.id))
      .map((q) => q.name),
    `It is used by ${sentence(by, 6)}.`,
  );
  return out;
}
