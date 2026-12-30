// Turns the files of a repository into a learning journey.
// Everything here is worked out from the files themselves: nothing is guessed
// by a model, so the same repository always gives the same guide.

import {
  baseName,
  canFollow,
  commentFor,
  dirName,
  exportsOf,
  importsOf,
  join,
  languageName,
  languageOf,
  openingComment,
  resolveFile,
  resolveImport,
  type Project,
} from "./languages";
import { ANALYSIS_VERSION } from "./types";
import type { RepoMeta, TreeFile } from "./github";
import { languagesOf, teacher } from "./ideas";
import { fewFiles, howItWorks, insideOf, namesOf, pieceRoute, roleInWords, traces } from "./inside";
import { readParts } from "./parts";
import { checkChoice, checkOrder } from "./check";
import { readJson } from "./json";
import type {
  ArchGraphNodeKind,
  EntryPoint,
  Evidence,
  LearningStep,
  Question,
  RepoPilotAnalysis,
  Term,
} from "./types";

const JOURNEY = 7;
const PIECES = 10;
const GRAPH = 14;
const COLUMN = 5;
const CODE_LINES = 260;

/* ── Which files matter ─────────────────────────────────────────────── */

const IGNORE: [RegExp, string][] = [
  [
    /(^|\/)(node_modules|vendor|third_party|bower_components)\//,
    "Code copied in from other projects.",
  ],
  [
    /(^|\/)(dist|build|out|target|coverage|\.next|__pycache__)\//,
    "Produced by a tool, not written by hand.",
  ],
  [
    /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|poetry\.lock|uv\.lock|Cargo\.lock|go\.sum|composer\.lock|Gemfile\.lock)$/,
    "Records exact dependency versions. Useful to tools, not to a first reading.",
  ],
  [
    /(^|\/)(__tests__|__mocks__|tests?|spec|e2e|cypress|testdata|fixtures?|__snapshots__|benchmarks?)\//i,
    "Tests and their data. Come back to these once you know what is being tested.",
  ],
  [
    /(\.|_|-)(test|spec|stories|bench)\.[a-z]+$|(^|\/)test_[^/]*\.py$|(^|\/)(conftest|tests?)\.[a-z]+$/i,
    "Tests and their data. Come back to these once you know what is being tested.",
  ],
  [
    /(^|\/)(examples?|demos?|samples?|playground|sandbox)\//i,
    "Examples of use. Helpful later, but not how the project itself works.",
  ],
  [/(^|\/)((dev-)?docs?|website|www|site)\//i, "Documentation or the project website."],
  [
    /(^|\/)\.(github|gitlab|circleci|vscode|husky|storybook|changeset|devcontainer)\//,
    "Settings for tools that surround the code.",
  ],
  [
    /\.(png|jpe?g|gif|svg|ico|webp|avif|mp4|webm|mp3|wav|woff2?|ttf|otf|eot|pdf|zip|gz|wasm|bin|exe|so|dll|jar|snap|map)$/i,
    "Images, fonts and other files that aren't text.",
  ],
  [
    /\.min\.(js|css)$|\.d\.ts$|(\.|_)(generated|gen|pb)\.[a-z0-9.]+$|_pb2(_grpc)?\.py$/,
    "Produced by a tool, not written by hand.",
  ],
  [
    /(^|\/)(serviceWorker|registerServiceWorker|reportWebVitals|setupTests)\.[jt]sx?$/,
    "Came with the project template. Most projects never touch it.",
  ],
  [/(^|\/)(locales?|i18n|translations?)\//i, "Translated text."],
];
export const ignoreReason = (path: string) => {
  // Java folders are package names, so `org/example/samples` doesn't mean samples.
  const plain = path.replace(/^(.*?\bsrc\/main\/(?:java|kotlin|scala)\/).*\//, "$1");
  return IGNORE.find(([pattern]) => pattern.test(plain))?.[1];
};

// The first version of RepoPilot scored files by name. The same idea decides
// what to read when there are no imports left to follow.
const NAME_SCORES: [RegExp, number][] = [
  [/(^|\/)(main|index|app|server|cli|__main__|lib|mod|root)\.[a-z]+$/i, 40],
  [/(^|\/)(core|engine|kernel|runtime)(\/|\.)/i, 25],
  [/(^|\/)(routes?|router|api|controllers?|handlers?|pages|app)\//i, 20],
  [/(^|\/)(services?|models?|store|state|domain|middleware|schema)(\/|\.)/i, 16],
  [/(^|\/)(components?|hooks|views)\//i, 10],
  [/(^|\/)(utils?|helpers?|constants?|types?)(\/|\.)/i, 2],
  [/(^|\/)(scripts?|tools?|bin|ci|config)\//i, -14],
  [/(\.config\.|rc\.)[a-z]+$|(^|\/)(setup|gulpfile|gruntfile|build)\.[a-z]+$/i, -30],
  [/\.(html|css|sql|sh)$/i, -40],
];
export function rank(path: string): number {
  let score = 30 - path.split("/").length * 4;
  if (/(^|\/)(src|lib|pkg|internal|packages)\//.test(path)) score += 14;
  for (const [pattern, value] of NAME_SCORES) if (pattern.test(path)) score += value;
  return score;
}

/* ── Where the code begins ──────────────────────────────────────────── */

export function findEntries(
  source: string[],
  contents: Map<string, string>,
  project: Project,
): EntryPoint[] {
  const found = new Map<string, string>();
  const add = (path: string | undefined, why: string) => {
    if (path && !found.has(path) && project.paths.has(path)) found.set(path, why);
  };
  const manifests = [...contents.keys()]
    .sort()
    .sort((a, b) => a.split("/").length - b.split("/").length);

  for (const path of manifests.filter((p) => baseName(p) === "package.json").slice(0, 25)) {
    const json = readJson(contents.get(path)!);
    if (!json) continue;
    const root = dirName(path);
    const label = path === "package.json" ? "package.json" : path;
    const targets: [unknown, string][] = [
      [json["source"], `Named as the source file in ${label}.`],
      [
        firstString(json["exports"]),
        `What other code receives when it imports this package, according to ${label}.`,
      ],
      [
        json["module"],
        `What other code receives when it imports this package, according to ${label}.`,
      ],
      [json["main"], `The main file named in ${label}.`],
      ...Object.values(
        typeof json["bin"] === "string" ? { bin: json["bin"] } : ((json["bin"] as object) ?? {}),
      ).map((b): [unknown, string] => [
        b,
        `Runs when someone uses the command that this package installs.`,
      ]),
    ];
    for (const [target, why] of targets)
      if (typeof target === "string") add(sourceFor(root, target, project), why);
    if (typeof json["main"] !== "string" && !json["exports"])
      add(resolveFile(join(root, "index"), project), `The default file for ${label}.`);
  }

  // With nothing to build, a website begins at its page.
  if (!manifests.some((p) => baseName(p) === "package.json"))
    source
      .filter((p) => /^((public|src|docs|frontend|client|static)\/)?index\.html?$/.test(p))
      .forEach((p) => add(p, "The page that a browser opens first."));

  const rules: [RegExp, string][] = [
    [
      /^((apps?|packages)\/[^/]+\/|(frontend|client|web|ui)\/)?(src\/)?(main|index)\.(tsx|jsx|ts|js|mjs|vue)$/,
      "The usual starting file for this kind of project.",
    ],
    [
      /^((apps?|packages)\/[^/]+\/|(backend|server|api)\/)?(src\/)?(server|app|cli|start|index)\.(tsx|jsx|ts|js|mjs)$/,
      "Named as the file that starts the application.",
    ],
    [
      /^((apps?|packages)\/[^/]+\/)?(src\/)?app\/(layout|page)\.(tsx|jsx|js)$/,
      "The first screen in the Next.js app folder.",
    ],
    [
      /^((apps?|packages)\/[^/]+\/)?(src\/)?pages\/(_app|index)\.(tsx|jsx|js)$/,
      "The first page in the pages folder.",
    ],
    [
      /^((apps?|packages)\/[^/]+\/)?(src\/)?routes\/(__root|index|\+layout|\+page)\.(tsx|jsx|svelte)$/,
      "The first route in the application.",
    ],
    [/(^|\/)__main__\.py$/, "Runs when the package is started from the command line."],
    [
      /^(manage|app|main|wsgi|asgi|run|cli)\.py$/,
      "The usual starting file for a Python application.",
    ],
    [/^(src\/)?[^/]+\/(main|app|cli)\.py$/, "The usual starting file for a Python application."],
    [
      /^(src\/)?[^/]+\/__init__\.py$/,
      "Defines what other code receives when it imports this package.",
    ],
    [/^(cmd\/[^/]+\/)?main\.go$/, "Holds the main function, where a Go program starts."],
    [
      /^((crates|src|packages)\/[^/]+\/)?(src\/)?main\.rs$/,
      "Holds the main function, where a Rust program starts.",
    ],
    [/^((crates|src|packages)\/[^/]+\/)?(src\/)?lib\.rs$/, "The root of a Rust library."],
    [/(Application|Main|App)\.(java|kt|scala)$/, "Named as the class that starts the application."],
  ];
  for (const [pattern, why] of rules)
    source
      .filter((p) => pattern.test(p))
      .slice(0, 6)
      .forEach((p) => add(p, why));

  if (!found.size && project.goModule) {
    // A Go library has no main file. By custom, the file named after it comes first.
    const top = source.filter((p) => p.endsWith(".go") && !p.includes("/"));
    const name = baseName(project.goModule.replace(/\/v\d+$/, ""));
    add(top.find((p) => p === `${name}.go`) ?? top[0], "The file named after this Go package.");
  }
  if (!found.size) {
    const best = [...source].sort((a, b) => rank(b) - rank(a))[0];
    add(best, "No standard starting file was found. This one has the most likely name and place.");
  }
  return [...found].map(([path, why]) => ({ path, why })).slice(0, 12);
}

function firstString(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return undefined;
  const map = value as Record<string, unknown>;
  for (const key of ["source", ".", "import", "module", "default", "require", "node"]) {
    const hit = firstString(map[key]);
    if (hit) return hit;
  }
  return undefined;
}

/** Packages usually point at built files. Find the file they were built from. */
function sourceFor(root: string, target: string, project: Project): string | undefined {
  const clean = target.replace(/^\.\//, "");
  const bare = clean
    .replace(/\.(d\.ts|[cm]?js|jsx)$/, "")
    .replace(/\.(cjs|esm|umd|min|prod|dev|development|production)$/, "");
  const inSource = bare.replace(
    /^(dist|build|lib|out|es|esm|cjs)\/(?:(?:esm|cjs|es|types|dev|prod)\/)?/,
    "",
  );
  for (const t of [clean, bare, `src/${inSource}`, inSource, "src/index", "src/main"]) {
    const hit = resolveFile(join(root, t), project);
    if (hit) return hit;
  }
  return undefined;
}

/* ── The analysis ───────────────────────────────────────────────────── */

interface Input {
  meta: RepoMeta;
  files: TreeFile[];
  contents: Map<string, string>;
  project: Project;
  entries: EntryPoint[];
  readme?: string;
  manifests: string[];
  truncated: boolean;
  failed: number;
}

interface FileInfo {
  path: string;
  text: string;
  lines: number;
  about?: string;
  exports: string[];
  imports: string[];
  packages: string[];
  usedBy: string[];
}

const plural = (n: number, word: string) =>
  `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
const list = (items: string[], max = 3) => {
  const shown = items.slice(0, max);
  const more = items.length - shown.length;
  if (more > 0) return `${shown.join(", ")} and ${more} more`;
  return shown.length > 1
    ? `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`
    : (shown[0] ?? "");
};
/** A short name that is still clear when many files are called index. */
export const shortName = (path: string) =>
  /^(index|mod|main|app|lib|__init__|page|layout|route|routes|types|utils|views|models|urls|forms|errors|schema|service|controller|handler)\.[a-z]+$/i.test(
    baseName(path),
  ) && path.includes("/")
    ? path
        .split("/")
        .slice(/\/src\/[^/]+$/.test(path) ? -3 : -2)
        .join("/")
    : baseName(path);

export function analyze(input: Input): RepoPilotAnalysis {
  const { meta, files, contents, project, entries, readme, manifests } = input;
  const kept = files.filter((f) => !ignoreReason(f.path));
  const source = kept.filter((f) => languageOf(f.path));

  // Read every file once and join them up.
  const info = new Map<string, FileInfo>();
  const nameUses = new Map<string, { file: string; by: Set<string> }>();
  // Downloads finish in any order, so sort first to give the same guide every time.
  for (const [path, text] of [...contents].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (!languageOf(path) || path === readme || manifests.includes(path)) continue;
    const imports = new Set<string>();
    const packages = new Set<string>();
    for (const ref of importsOf(path, text)) {
      const targets = resolveImport(path, ref, project);
      targets.forEach((t) => imports.add(t));
      if (!targets.length && isPackage(path, ref.spec)) packages.add(packageName(path, ref.spec));
      for (const name of targets.length === 1 ? ref.names : []) {
        const key = `${targets[0]}#${name}`;
        const use = nameUses.get(key) ?? { file: targets[0]!, by: new Set() };
        use.by.add(path);
        nameUses.set(key, use);
      }
    }
    info.set(path, {
      path,
      text,
      lines: text.split("\n").length,
      about: openingComment(path, text),
      exports: exportsOf(path, text),
      imports: [...imports],
      packages: [...packages],
      usedBy: [],
    });
  }
  linkNeighbours([...info.values()]);
  for (const file of info.values()) {
    for (const target of file.imports) info.get(target)?.usedBy.push(file.path);
    // The names other files ask for are the ones worth mentioning first.
    const uses = (name: string) => nameUses.get(`${file.path}#${name}`)?.by.size ?? 0;
    file.exports.sort((a, b) => uses(b) - uses(a));
  }

  // How many imports away from an entry point each file is.
  const distance = new Map<string, number>();
  const parent = new Map<string, string>();
  const readable = entries.filter((e) => info.has(e.path));
  const queue = readable.map((e) => e.path);
  queue.forEach((p) => distance.set(p, 0));
  for (let i = 0; i < queue.length; i++) {
    const path = queue[i]!;
    for (const next of info.get(path)!.imports) {
      if (distance.has(next) || !info.has(next)) continue;
      distance.set(next, distance.get(path)! + 1);
      parent.set(next, path);
      queue.push(next);
    }
  }

  const program = readParts(new Map([...info.values()].map((f) => [f.path, f.text])));
  const holds = (path: string) => [...program.parts.values()].filter((p) => p.file === path);
  const work = new Map(
    [...info.keys()].map((path) => [
      path,
      holds(path).reduce((n, p) => n + (p.kind === "class" ? 0 : p.steps.length), 0),
    ]),
  );
  const answers = new Map<string, number>();
  for (const a of program.addresses) {
    const file = program.parts.get(a.runs)!.file;
    answers.set(file, (answers.get(file) ?? 0) + 1);
  }

  const isEntry = (p: string) => distance.get(p) === 0;
  // Each part of a file's score, in words, so the guide can show its working.
  const evidenceFor = (f: FileInfo): Evidence[] => {
    const steps = distance.get(f.path);
    return [
      {
        label: `Used by ${plural(f.usedBy.length, "file")}`,
        points: Math.min(f.usedBy.length, 8) * 5,
      },
      {
        label: `${plural(work.get(f.path)!, "step")} of work inside`,
        points: Math.min(work.get(f.path)!, 60) / 3,
      },
      {
        label: `Answers ${answers.get(f.path)} of the site's addresses`,
        points: answers.has(f.path) ? 12 + Math.min(answers.get(f.path)!, 8) : 0,
      },
      {
        label: "Little happens inside",
        points: work.get(f.path)! < 2 && !holds(f.path).some((p) => p.table) ? -12 : 0,
      },
      {
        label: "Describes what is stored",
        points: holds(f.path).some((p) => p.table) ? 12 : 0,
      },
      {
        label: `Brings together ${plural(f.imports.length, "file")}`,
        points: Math.min(f.imports.length, 8) * 2,
      },
      { label: `${plural(f.lines, "line")} long`, points: Math.min(f.lines, 400) / 25 },
      { label: "Its name and folder", points: rank(f.path) / 3 },
      { label: "The code begins here", points: isEntry(f.path) ? 14 : 0 },
      { label: "Explains itself in a comment", points: f.about ? 4 : 0 },
      {
        label:
          steps === undefined
            ? "No route found from an entry point"
            : `${plural(steps, "import")} away from an entry point`,
        points: (steps ?? 6) * -2,
      },
      { label: "Almost empty", points: f.lines < 6 ? -25 : 0 },
      {
        // Such a file teaches little by itself.
        label: "Mostly passes other files along",
        points: f.lines < 100 && f.imports.length > 6 ? -14 : 0,
      },
    ];
  };
  const weigh = (f: FileInfo) => evidenceFor(f).reduce((n, e) => n + e.points, 0);
  const byWeight = [...info.values()].sort((a, b) => weigh(b) - weigh(a));

  /* The journey: one way in, then outwards along what it uses. */
  const start = [...readable]
    .map((e) => info.get(e.path)!)
    .sort(
      (a, b) =>
        Number(b.imports.length > 0) - Number(a.imports.length > 0) ||
        entries.findIndex((e) => e.path === a.path) - entries.findIndex((e) => e.path === b.path),
    )[0];
  const chosen = new Set<string>(start ? [start.path] : []);
  // A README with only a title teaches nothing.
  const readmeWords = readme ? (contents.get(readme) ?? "").split(/\s+/).filter(Boolean).length : 0;
  // The way in has to lead somewhere, so what it uses most comes too.
  const firstUse = byWeight
    .slice(0, 16)
    .find((f) => start?.imports.includes(f.path) && languageOf(f.path) !== "style");
  if (firstUse) chosen.add(firstUse.path);
  for (const file of byWeight) {
    if (chosen.size >= JOURNEY) break;
    // A list of colours and sizes needs no explaining.
    if (languageOf(file.path) === "style") continue;
    chosen.add(file.path);
  }
  const order: string[] = [];
  const pool = new Set(chosen);
  if (start) {
    order.push(start.path);
    pool.delete(start.path);
  }
  // Take next whichever file is best explained by what has already been read.
  while (pool.size) {
    const next = [...pool].sort((a, b) => {
      const link = (p: string) =>
        order.filter((o) => info.get(o)!.imports.includes(p)).length * 10 +
        info.get(p)!.imports.filter((i) => order.includes(i)).length * 4;
      return (
        link(b) - link(a) ||
        (distance.get(a) ?? 9) - (distance.get(b) ?? 9) ||
        weigh(info.get(b)!) - weigh(info.get(a)!)
      );
    })[0]!;
    order.push(next);
    pool.delete(next);
  }

  /* Inside the files. */
  const small = fewFiles(program, contents);
  const teach = teacher();
  const onPage = small && [...program.parts.values()].some((p) => p.kind === "page");
  // A script has no page to begin with, so its first stop is an overview of the file.
  const firstIdeas = small && !onPage && start ? teach(start.path, start.text.split("\n"), 1) : [];
  const pieces = small
    ? pieceRoute(program, PIECES, { pick, shuffle, teach, entry: start?.path })
    : undefined;

  const describe = (f: FileInfo): string => {
    if (f.about) return f.about;
    const role = roleInWords(f.path, program);
    if (role) return role;
    const parts: string[] = [];
    if (f.exports.length) parts.push(`Defines ${list(f.exports)}.`);
    if (f.imports.length) parts.push(`Brings together ${list(f.imports.map(shortName))}.`);
    if (!parts.length)
      parts.push(`A ${languageName(f.path) ?? "source"} file of ${plural(f.lines, "line")}.`);
    return parts.join(" ");
  };

  const exportedElsewhere = (path: string) =>
    [...info.values()].filter((f) => f.path !== path).flatMap((f) => f.exports);
  const allPaths = [...info.keys()];

  const onward = (f: FileInfo, later: string[]) =>
    later.map((p) => {
      const names = info
        .get(p)!
        .exports.filter((e) => new RegExp(`\\b${e.replace(/\W/g, "\\$&")}\\b`).test(f.text));
      return {
        file: p,
        because: names.length
          ? `This file uses ${list(
              names.map((n) => `\`${n}\``),
              3,
            )} from it.`
          : describe(info.get(p)!).slice(0, 160),
      };
    });
  const journey: LearningStep[] = [];
  const fileStop = (path: string, i: number) => {
    const f = info.get(path)!;
    const before = order.slice(0, i);
    const importers = before.filter((p) => f.usedBy.includes(p));
    const known = before.filter((p) => f.imports.includes(p));
    const later = order.slice(i + 1).filter((p) => f.imports.includes(p));
    const why: string[] = [];
    if (isEntry(path)) why.push(entries.find((e) => e.path === path)!.why);
    if (importers.length)
      why.push(`You've just seen it used by ${list(importers.map(shortName))}.`);
    else if (known.length)
      why.push(`It builds on ${list(known.map(shortName))}, which you've already read.`);
    if (f.usedBy.length > 1)
      why.push(`${f.usedBy.length} of the files RepoPilot read depend on it.`);
    if (later.length)
      why.push(
        `It leads to ${list(later.map(shortName))}, ${later.length > 1 ? "which come" : "which comes"} later.`,
      );
    if (!why.length)
      why.push(
        "It carries a lot of the project's own code, even though nothing read so far points to it.",
      );
    const lines = f.text.split("\n");
    journey.push({
      file: path,
      path,
      from: 1,
      steps: [],
      inside: insideOf(path, program),
      ideas: teach(path, lines, 1),
      onward: onward(f, later),
      facts: [],
      title: shortName(path),
      role: isEntry(path) ? "Entry point" : roleOf(path),
      minutes: minutesFor(f.lines),
      lines: f.lines,
      reason: describe(f),
      why: why.join(" "),
      about: f.about,
      exports: f.exports.slice(0, 12),
      imports: f.imports,
      usedBy: f.usedBy,
      packages: f.packages,
      code: lines.slice(0, CODE_LINES).join("\n"),
      hidden: Math.max(0, lines.length - CODE_LINES),
      questions: questionsFor(f, allPaths, exportedElsewhere(path)),
      evidence: evidenceFor(f)
        .map((e) => ({ ...e, points: Math.round(e.points) }))
        .filter((e) => e.points),
    });
  };
  if (!pieces) order.forEach(fileStop);
  else {
    if (!onPage && start) {
      fileStop(start.path, order.length);
      Object.assign(journey[0]!, {
        ideas: firstIdeas,
        why: entries.find((e) => e.path === start.path)!.why,
        questions: [],
        onward: pieces.journey
          .slice(0, 3)
          .map((s) => ({ file: s.file, because: s.purpose ?? s.reason })),
      });
    }
    journey.push(...pieces.journey);
  }

  /* Following one path of imports down from the start. */
  const flow: { file: string; detail: string }[] = [];
  for (let f = start; f && flow.length < 7;) {
    const seen = new Set(flow.map((s) => s.file).concat(f.path));
    const next: FileInfo | undefined = f.imports
      .map((p) => info.get(p)!)
      .filter((n) => n && !seen.has(n.path))
      .sort((a, b) => weigh(b) + b.imports.length * 5 - weigh(a) - a.imports.length * 5)[0];
    flow.push({
      file: f.path,
      detail: `${describe(f)}${next ? ` It then hands over to ${shortName(next.path)}.` : ""}`,
    });
    f = next;
  }

  /* The map. In a small project it shows pieces of code instead of files. */
  const links = (p: string) => (pieces ? program.parts.get(p)!.uses : info.get(p)!.imports);
  const users = (p: string) => (pieces ? program.parts.get(p)!.usedBy : info.get(p)!.usedBy);
  const nameOf = (p: string) => (pieces ? program.parts.get(p)!.name : shortName(p));
  const far = pieces?.distance ?? distance;
  const onRoute = pieces
    ? pieces.journey.map((s) => s.file).filter((p) => program.parts.has(p) && !p.endsWith("#page"))
    : order;
  const mapped = [...new Set([...onRoute, ...(pieces?.ranked ?? byWeight.map((f) => f.path))])]
    .filter((p) => onRoute.includes(p) || users(p).length || links(p).length)
    .slice(0, GRAPH);
  const columns = new Map<number, string[]>();
  for (const p of mapped) {
    const d = Math.min(far.get(p) ?? 4, 4);
    columns.set(d, [...(columns.get(d) ?? []), p]);
  }
  // Tall columns are split, so the map stays readable.
  const stacks = [...columns.keys()]
    .sort((a, b) => a - b)
    .flatMap((d) => {
      const all = columns.get(d)!;
      const parts = Math.ceil(all.length / COLUMN);
      return Array.from({ length: parts }, (_, i) =>
        all.slice(Math.floor((i * all.length) / parts), Math.floor(((i + 1) * all.length) / parts)),
      );
    });
  const nodes = stacks.flatMap((stack, x) =>
    stack.map((p, y, all) => ({
      id: p,
      label: nameOf(p),
      kind: kindOf(p),
      position: { x: x * 260, y: (y - (all.length - 1) / 2) * 110 + (x % 2) * 30 },
      purpose: pieces ? pieces.describe(p) : describe(info.get(p)!),
      dependencies: links(p).map(nameOf),
      usedBy: users(p).map(nameOf),
      lines: pieces ? 0 : info.get(p)!.lines,
    })),
  );
  const edges = mapped.flatMap((p) =>
    links(p)
      .filter((t) => mapped.includes(t))
      .map((t) => ({ id: `${p}>${t}`, source: p, target: t })),
  );

  /* Folders. */
  const folders = new Map<string, TreeFile[]>();
  for (const f of source) {
    const key = folderKey(f.path);
    if (key) folders.set(key, [...(folders.get(key) ?? []), f]);
  }
  const modules = [...folders]
    .map(([path, inside]) => {
      const known = inside
        .map((f) => info.get(f.path))
        .filter((f): f is FileInfo => !!f)
        .sort((a, b) => b.usedBy.length - a.usedBy.length);
      const top = known[0];
      return {
        path: `${path}/`,
        role: roleOf(`${path}/x`),
        files: inside.length,
        weight: inside.length + known.length * 6,
        detail: top
          ? top.usedBy.length
            ? `${shortName(top.path)} is the most used file here: ${plural(top.usedBy.length, "other file")} ${top.usedBy.length === 1 ? "depends" : "depend"} on it.`
            : `${shortName(top.path)}: ${describe(top)}`
          : "Not read in this pass.",
      };
    })
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 9)
    .map(({ weight: _, ...rest }) => rest);

  /* Vocabulary. */
  const concepts: Term[] = [...nameUses]
    .map(([key, use]) => ({ name: key.slice(key.lastIndexOf("#") + 1), ...use }))
    .filter((c) => c.name.length > 2 && info.get(c.file)?.exports.includes(c.name))
    .sort((a, b) => b.by.size - a.by.size)
    .slice(0, 12)
    .map((c) => {
      const note = commentFor(c.file, info.get(c.file)!.text, c.name);
      const where = `Defined in ${c.file} and used by ${list([...c.by].map(shortName))}.`;
      return { term: c.name, definition: note ? `${note} ${where}` : where };
    });

  const dependencies = readDependencies(manifests, contents, project);
  const packageUse = new Map<string, number>();
  for (const f of info.values())
    for (const p of f.packages) packageUse.set(p, (packageUse.get(p) ?? 0) + 1);
  const glossary: Term[] = [...packageUse]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([term, n]) => ({
      term,
      definition: `${KNOWN[term] ?? "An outside package or standard module."} Imported by ${plural(n, "file")} that RepoPilot read.`,
    }));

  /* Words about the whole. */
  const readmeText = (readme && contents.get(readme)) ?? "";
  const about = meta.description?.trim().replace(/([^.!?])$/, "$1.");
  const intro = readmeIntro(readmeText, meta.name, !about);
  // With no description, a web page still says what it is in its title.
  const page = [...contents].find(([p]) => /(^|\/)index\.html?$/.test(p))?.[1] ?? "";
  const said = [
    /<meta\s+name=["']description["']\s+content=["']([^"']+)/i.exec(page)?.[1],
    /<title>([^<]+)/i.exec(page)?.[1],
  ].find((t) => t && t.trim().length > 12);
  const summary =
    [about, intro].filter(Boolean).join(" ") ||
    said?.replace(/&amp;/g, "&").trim() ||
    "The repository has no description, and its README has no introduction.";
  const framework = detectFramework(
    dependencies.flatMap((d) => d.items),
    kept,
  );
  const primary =
    meta.language ?? mostCommon(source.map((f) => languageName(f.path)!)) ?? "Unknown";
  const packagesCount = manifests.filter(
    (m) => baseName(m) === "package.json" || baseName(m) === "Cargo.toml",
  ).length;
  const hub = [...info.values()].sort((a, b) => b.usedBy.length - a.usedBy.length)[0];

  const highlights = [
    start && `The code begins in ${start.path}.`,
    !pieces && hub?.usedBy.length
      ? `${hub.path} is depended on more than any other file that was read.`
      : undefined,
    modules[0] && `Most of the source is in ${list(modules.slice(0, 3).map((m) => m.path))}.`,
    framework && `It is built with ${framework}.`,
    readme && readmeWords <= 25
      ? "The README is almost empty, so this guide comes from the code itself."
      : undefined,
  ].filter((t): t is string => !!t);

  const works = howItWorks(program);

  /* The way in, and what the reader will meet there. */
  const entry = start && {
    path: start.path,
    why: [
      entries.find((e) => e.path === start.path)!.why,
      source.length === 1
        ? `It is also the only code file, ${start.lines.toLocaleString("en")} lines long, so everything happens in here.`
        : start.imports.length
          ? `It brings in ${list(start.imports.map(shortName))}, so the rest can be followed from here.`
          : undefined,
    ]
      .filter(Boolean)
      .join(" "),
  };
  const outside = [...program.libraries, ...glossary.map((g) => g.term)].map(
    (name) => [name, KNOWN[/tailwind/.test(name) ? "tailwindcss" : name]] as const,
  );
  const madeWith: Term[] = [
    ...languagesOf(new Map([...info.values()].map((f) => [f.path, f.text]))),
    ...outside
      .flatMap(([term, definition]) =>
        definition ? [{ term: SPELLED[term] ?? term, definition }] : [],
      )
      .filter((t, i, all) => all.findIndex((o) => o.definition === t.definition) === i)
      .slice(0, 6),
  ];
  const flows = traces(program, start?.path);
  const spread = pieces
    ? [...program.parts.values()]
        .filter((p) => p.kind === "function" && p.usedBy.length > 1)
        .sort((a, b) => b.usedBy.length - a.usedBy.length)[0]
    : undefined;
  const interview = [
    ...flows
      .slice(0, 12)
      .filter((t) => t.steps[0]?.runs && t.steps[0].steps.length > 1)
      .slice(0, 3)
      .map((t) => ({
        q: `What happens in the code when someone uses “${t.label}”?`,
        a: `${t.steps[0]!.text} ${t.steps[0]!.steps.map((s) => s.text.replace(/:$/, ", it takes a few more steps.")).join(" ")}`,
      })),
    spread && {
      q: `What would you check after changing ${spread.name}?`,
      a: `Everything that uses it: ${list(
        spread.usedBy.map((id) => program.parts.get(id)!.name),
        8,
      )}.`,
    },
    start && {
      q: `Where does execution begin in ${meta.name}, and how do you know?`,
      a: `In ${start.path}. ${entries.find((e) => e.path === start.path)!.why}`,
    },
    !pieces && hub && hub.usedBy.length > 1
      ? {
          q: `Which file would you be most careful about changing?`,
          a: `${hub.path}. ${plural(hub.usedBy.length, "file")} that RepoPilot read depend on it: ${list(hub.usedBy.map(shortName), 6)}.`,
        }
      : undefined,
    !pieces && flow.length > 2
      ? {
          q: "Walk through one path from the entry point into the core.",
          a: `${flow.map((s) => shortName(s.file)).join(", then ")}. Each one relies on the next.`,
        }
      : undefined,
    modules.length > 1
      ? {
          q: "How is the source divided?",
          a:
            modules
              .slice(0, 5)
              .map((m) => `${m.path} (${m.role.toLowerCase()}, ${plural(m.files, "file")})`)
              .join(", ") + ".",
        }
      : undefined,
    ...concepts
      .slice(0, 3)
      .map((c) => ({ q: `What is ${c.term}, and who uses it?`, a: c.definition })),
    glossary[0]
      ? {
          q: "Which outside packages does the code lean on most?",
          a: `${list(
            glossary.map((g) => g.term),
            5,
          )}.`,
        }
      : undefined,
  ].filter((q): q is { q: string; a: string } => !!q);

  const followed = source.filter((f) => canFollow(f.path)).length;
  const limits = [
    `RepoPilot read ${plural(info.size, "source file")} of ${source.length.toLocaleString("en")}. Counts such as "used by" cover only those files.`,
    pieces
      ? "Nearly all the code is in very few files, so the route goes through pieces of code instead of whole files."
      : undefined,
    program.parts.size
      ? "The explanations say what the code does. RepoPilot can't know why the author chose to do it that way."
      : undefined,
    !pieces && followed < source.length / 2
      ? "Imports can't be followed in this project's main language yet, so the order relies on file names and sizes."
      : undefined,
    input.truncated
      ? "GitHub shortened the file list because the repository is very large, so some folders are missing."
      : undefined,
    input.failed ? `${plural(input.failed, "file")} could not be downloaded.` : undefined,
    `The map follows ${pieces ? "calls" : "imports"}. It can't see connections made while the program runs, such as plugins or network calls.`,
  ].filter((t): t is string => !!t);

  const ignored = new Map<string, { why: string; n: number }>();
  for (const f of files) {
    const why = ignoreReason(f.path);
    if (!why) continue;
    const key =
      f.path.includes("/") && !/\.(lock|json|ya?ml|sum)$/.test(f.path)
        ? `${f.path.split("/")[0]}/`
        : f.path;
    ignored.set(key, { why: ignored.get(key)?.why ?? why, n: (ignored.get(key)?.n ?? 0) + 1 });
  }

  return {
    version: ANALYSIS_VERSION,
    analyzedAt: new Date().toISOString(),
    repository: {
      url: `https://github.com/${meta.owner.login}/${meta.name}`,
      owner: meta.owner.login,
      name: meta.name,
      branch: meta.default_branch,
      description: meta.description ?? "",
      stars: meta.stargazers_count,
      license:
        meta.license?.spdx_id && meta.license.spdx_id !== "NOASSERTION"
          ? meta.license.spdx_id
          : undefined,
      primaryLanguage: primary,
      framework,
      type: packagesCount > 2 ? `Several packages (${packagesCount})` : "Single project",
    },
    summary,
    highlights,
    unit: pieces ? "piece" : "file",
    entry,
    madeWith,
    works,
    traces: flows,
    journey,
    check: pieces ? pieces.check : checkOrder(order, (p) => info.get(p)!.imports),
    choice: pieces
      ? pieces.choice
      : checkChoice(order, [...info.keys()], (p) => info.get(p)!.imports),
    flow,
    modules,
    graph: { nodes, edges },
    entryPoints: entries,
    importantFiles: byWeight.slice(0, 12).map((f) => ({ path: f.path, purpose: describe(f) })),
    ignored: [...ignored]
      .sort((a, b) => b[1].n - a[1].n)
      .slice(0, 10)
      .map(([path, { why }]) => ({ path, why })),
    dependencies,
    names: namesOf(program),
    concepts,
    glossary,
    interview,
    counts: {
      total: files.length,
      ignored: files.length - kept.length,
      source: source.length,
      read: info.size,
      selected: journey.length,
    },
    limits,
  };
}

/* ── Smaller pieces ─────────────────────────────────────────────────── */

const minutesFor = (lines: number) => Math.min(40, Math.max(1, Math.round(lines / 22)));

function questionsFor(f: FileInfo, paths: string[], otherExports: string[]): Question[] {
  const out: Question[] = [];
  const far = paths.filter((p) => p !== f.path && !f.imports.includes(p) && !f.usedBy.includes(p));
  const imported = f.imports.find((p) => paths.includes(p));
  if (imported && far.length >= 2)
    out.push({
      prompt: "Which of these files does it rely on directly?",
      answer: imported,
      choices: shuffle([imported, ...pick(far, 3, f.path)], f.path),
      explain: `It relies on ${list(f.imports.map(shortName), 6)}.`,
    });
  const own = f.exports[0];
  const others = [...new Set(otherExports)].filter(
    (n) => !f.exports.includes(n) && !f.text.includes(n),
  );
  if (own && others.length >= 2)
    out.push({
      prompt: "Which of these is defined in this file?",
      answer: own,
      choices: shuffle([own, ...pick(others, 3, f.path)], own),
      explain: `This file defines ${list(f.exports, 6)}.`,
    });
  const user = f.usedBy[0];
  if (out.length < 2 && user && far.length >= 2)
    out.push({
      prompt: "Which of these files depends on it?",
      answer: user,
      choices: shuffle([user, ...pick(far, 3, user)], user),
      explain: `${list(f.usedBy.map(shortName), 6)} ${f.usedBy.length === 1 ? "relies on" : "rely on"} it.`,
    });
  return out;
}

// Choices are mixed the same way each time, so a saved guide doesn't change.
const hash = (text: string) =>
  [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const shuffle = (items: string[], seed: string) =>
  [...items].sort((a, b) => hash(a + seed) - hash(b + seed));
const pick = (items: string[], n: number, seed: string) => shuffle(items, seed).slice(0, n);

function isPackage(path: string, spec: string) {
  const language = languageOf(path);
  if (language === "js") return !/^[.~#/]|^@\//.test(spec);
  if (language === "rust") return !/^(mod |crate|self|super)/.test(spec);
  return !spec.startsWith(".");
}
function packageName(path: string, spec: string) {
  const language = languageOf(path);
  if (language === "js")
    return spec
      .replace(/^node:/, "")
      .split("/")
      .slice(0, spec.startsWith("@") ? 2 : 1)
      .join("/");
  if (language === "python") return spec.split(".")[0]!;
  if (language === "rust") return spec.split("::")[0]!;
  if (language === "java") return spec.split(".").slice(0, 3).join(".");
  return spec;
}

const ROLES: [RegExp, string, ArchGraphNodeKind][] = [
  [/(^|\/)(components?|ui|views?|widgets?|screens?|layouts?)\//i, "Interface", "component"],
  [
    /(^|\/)(routes?|router|pages|app|api|controllers?|handlers?|endpoints?|server|cmd)(\/|\.)/i,
    "Routes and handlers",
    "api",
  ],
  [/(^|\/)(hooks|composables)\//i, "Shared interface logic", "utils"],
  [
    /(^|\/)(models?|schemas?|entities|db|database|migrations|store|state)(\/|\.)/i,
    "Data and state",
    "core",
  ],
  [/(^|\/)(utils?|helpers?|shared|common|constants?|types?)(\/|\.)/i, "Shared helpers", "utils"],
  [/(\.config\.|(^|\/)(config|settings)(\/|\.))/i, "Configuration", "config"],
  [/(^|\/)(scripts?|tools?|bin)\//i, "Scripts", "config"],
];
const roleOf = (path: string) => ROLES.find(([p]) => p.test(path))?.[1] ?? "Core code";
const kindOf = (path: string): ArchGraphNodeKind =>
  ROLES.find(([p]) => p.test(path))?.[2] ?? "core";

/** Group files by the folder that means something, not only by "src". */
function folderKey(path: string) {
  const parts = path.split("/").slice(0, -1);
  if (!parts.length) return "";
  const root = parts.findIndex(
    (p) =>
      ![
        "src",
        "packages",
        "apps",
        "app",
        "lib",
        "crates",
        "internal",
        "pkg",
        "main",
        "java",
      ].includes(p),
  );
  return parts.slice(0, root < 0 ? parts.length : root + 1).join("/");
}

function mostCommon(items: string[]) {
  const n = new Map<string, number>();
  items.forEach((i) => n.set(i, (n.get(i) ?? 0) + 1));
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
}

/** The README paragraph that introduces the project by name, or the first real one if anything will do. */
function readmeIntro(text: string, name: string, anything: boolean): string | undefined {
  const plain = text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/<[^>]+>/g, "");
  const paragraphs: string[] = [];
  for (const block of plain.split(/\n\s*\n/)) {
    if (/^\s*([#>|*+=-]\s|\d+\.|\.\.|:|\|)/.test(block) || /\n[=~-]{3,}\s*$/.test(block)) continue;
    const clean = block
      .replace(/!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])/g, "")
      .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, "$1")
      .replace(/`([^<`]+)\s*<[^>]*>`_+/g, "$1")
      .replace(/[*_`]+/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (
      clean.split(" ").length >= 8 &&
      /[.!?:]$/.test(clean) &&
      !/\blicen[cs]ed?\b|^(click|see|run|install|to|first|make sure|clone|open|please|note)\b/i.test(
        clean,
      )
    )
      paragraphs.push(clean);
  }
  const plainName = name.toLowerCase().replace(/[-_.]/g, " ");
  const opens = (p: string) =>
    p
      .toLowerCase()
      .replace(/[-_.]/g, " ")
      .replace(/^(the|an?) /, "");
  const introduces = (p: string) =>
    opens(p).startsWith(plainName) &&
    /^ (is|are|provides|lets|allows|helps|makes|gives)\b/.test(opens(p).slice(plainName.length));
  const best = paragraphs.find(introduces) ?? (anything ? paragraphs[0] : undefined);
  return best && best.length > 420 ? `${best.slice(0, 417).replace(/\s+\S*$/, "")}…` : best;
}

/** Go and Java files in one folder use each other without importing, so join them by the names they define. */
function linkNeighbours(files: FileInfo[]) {
  const folders = new Map<string, FileInfo[]>();
  for (const f of files)
    if (["go", "java"].includes(languageOf(f.path) ?? ""))
      folders.set(dirName(f.path), [...(folders.get(dirName(f.path)) ?? []), f]);
  for (const group of folders.values()) {
    const definedIn = new Map<string, string>();
    for (const f of group) {
      const names =
        languageOf(f.path) === "java"
          ? f.exports
          : [...f.text.matchAll(/^(?:func|type)\s+([A-Za-z]\w{3,})/gm)].map((m) => m[1]!);
      names.forEach((n) => definedIn.set(n, f.path));
    }
    for (const f of group) {
      const words = new Set(f.text.replace(/^\s*\/\/.*$/gm, "").match(/[A-Za-z]\w{3,}/g));
      for (const [name, path] of definedIn)
        if (path !== f.path && words.has(name) && !f.imports.includes(path)) f.imports.push(path);
    }
  }
}

function readDependencies(manifests: string[], contents: Map<string, string>, project: Project) {
  const groups = new Map<string, Set<string>>([
    ["Used when running", new Set()],
    ["Used when developing", new Set()],
  ]);
  const add = (group: string, names: string[]) =>
    names.filter((n) => n && !project.packages.has(n)).forEach((n) => groups.get(group)!.add(n));
  for (const path of manifests) {
    const text = contents.get(path);
    if (!text) continue;
    const name = baseName(path);
    if (name === "package.json" || name === "composer.json") {
      const json = readJson(text) ?? {};
      const keys = (k: string) => Object.keys((json[k] as object) ?? {});
      add("Used when running", [
        ...keys("dependencies"),
        ...keys("peerDependencies"),
        ...keys("require"),
      ]);
      add("Used when developing", keys("devDependencies"));
    } else if (name === "requirements.txt") {
      add(
        "Used when running",
        [...text.matchAll(/^([A-Za-z][\w.-]*)/gm)].map((m) => m[1]!),
      );
    } else if (name === "pyproject.toml") {
      const block = /^dependencies\s*=\s*\[([\s\S]*?)^\]|^dependencies\s*=\s*\[([^\]\n]*)\]/m.exec(
        text,
      );
      add(
        "Used when running",
        [...(block?.[1] ?? block?.[2] ?? "").matchAll(/["']([A-Za-z][\w.-]*)/g)].map((m) => m[1]!),
      );
    } else if (name === "go.mod") {
      add(
        "Used when running",
        [...text.matchAll(/^(?:require\s+|\s+)([\w.-]+\.[\w./-]+)\s+v[^\n]*$/gm)]
          .filter((m) => !m[0].includes("// indirect"))
          .map((m) => m[1]!),
      );
    } else if (name === "Cargo.toml") {
      for (const [heading, group] of [
        ["dependencies", "Used when running"],
        ["dev-dependencies", "Used when developing"],
      ] as const) {
        const block =
          new RegExp(`^\\[${heading}\\]\\s*\\n([\\s\\S]*?)(?=^\\[|$(?![\\s\\S]))`, "m").exec(
            text,
          )?.[1] ?? "";
        add(
          group,
          [...block.matchAll(/^([\w-]+)\s*=/gm)].map((m) => m[1]!),
        );
        add(
          group,
          [...text.matchAll(new RegExp(`^\\[${heading}\\.([\\w-]+)\\]`, "gm"))].map((m) => m[1]!),
        );
      }
    }
  }
  return [...groups]
    .map(([role, items]) => ({ role, items: [...items].slice(0, 24) }))
    .filter((g) => g.items.length);
}

function detectFramework(packages: string[], files: TreeFile[]): string | undefined {
  const has = (n: string) =>
    packages.some((p) => p.toLowerCase() === n || p.toLowerCase().endsWith(`/${n}`));
  const pairs: [string, string][] = [
    ["next", "Next.js"],
    ["nuxt", "Nuxt"],
    ["@remix-run/react", "Remix"],
    ["@tanstack/react-start", "TanStack Start"],
    ["astro", "Astro"],
    ["@sveltejs/kit", "SvelteKit"],
    ["@angular/core", "Angular"],
    ["@nestjs/core", "NestJS"],
    ["electron", "Electron"],
    ["expo", "Expo"],
    ["react-native", "React Native"],
    ["vue", "Vue"],
    ["svelte", "Svelte"],
    ["react", "React"],
    ["express", "Express"],
    ["fastify", "Fastify"],
    ["django", "Django"],
    ["fastapi", "FastAPI"],
    ["flask", "Flask"],
    ["gin", "Gin"],
    ["actix-web", "Actix Web"],
    ["axum", "Axum"],
  ];
  const hit = pairs.find(([p]) => has(p));
  if (hit) return hit[1];
  return files.some((f) => f.path === "manage.py") ? "Django" : undefined;
}

const SPELLED: Record<string, string> = {
  "cdn.tailwindcss.com": "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  "chart.js": "Chart.js",
  lucide: "Lucide",
  react: "React",
  express: "Express",
};
const KNOWN: Record<string, string> = {
  react: "A library for building interfaces from components.",
  "react-dom": "Puts React components on a web page.",
  next: "A framework for React websites.",
  vue: "A framework for building interfaces.",
  express: "A small web server framework for Node.js.",
  zod: "Checks that data has the expected shape.",
  typescript: "Adds types to JavaScript.",
  "chart.js": "Draws charts, such as line and bar charts.",
  lucide: "A set of small icons.",
  jquery: "An older library that makes it shorter to change a page.",
  bootstrap: "Ready-made styles for buttons, grids and forms.",
  three: "Draws 3D scenes in the browser.",
  d3: "Draws charts and maps from data.",
  gsap: "Animates parts of a page.",
  firebase: "A ready-made database and sign-in from the cloud.",
  "socket.io": "Sends messages between browser and server instantly.",
  mongoose: "Stores and reads data in a MongoDB database.",
  flask: "A small framework for websites in Python.",
  django: "A large framework for websites in Python.",
  fastapi: "A framework for web services in Python.",
  requests: "Asks web addresses for data in Python.",
  matplotlib: "Draws charts in Python.",
  seaborn: "Draws statistical charts in Python.",
  sklearn: "Ready-made machine learning methods.",
  tensorflow: "Builds and trains neural networks.",
  torch: "Builds and trains neural networks.",
  streamlit: "Turns a Python script into a web page.",
  cv2: "Works with images and video.",
  random: "Makes random numbers and choices.",
  math: "Common maths functions.",
  datetime: "Works with dates and times.",
  time: "Works with time and waiting.",
  sqlite3: "A small database kept in one file.",
  tkinter: "Makes desktop windows in Python.",
  pygame: "Makes games in Python.",
  tailwindcss: "Styles pages with small utility classes.",
  axios: "Makes web requests.",
  fs: "Node.js module for reading and writing files.",
  path: "Node.js module for working with file paths.",
  http: "Node.js module for web servers and requests.",
  os: "Module for working with the operating system.",
  util: "Node.js helper functions.",
  events: "Node.js module for sending and receiving events.",
  crypto: "Module for hashing and encryption.",
  sys: "Python module for the running interpreter.",
  re: "Python module for searching text with patterns.",
  typing: "Python module for type hints.",
  collections: "Python module with extra container types.",
  "collections.abc": "Python module describing container types.",
  functools: "Python module for working with functions.",
  dataclasses: "Python module for simple data classes.",
  json: "Module for reading and writing JSON.",
  asyncio: "Python module for running tasks side by side.",
  logging: "Python module for recording what a program does.",
  numpy: "Fast arrays and numerical work.",
  pandas: "Tables of data.",
  fmt: "Go package for formatting text.",
  strings: "Go package for working with text.",
  errors: "Go package for creating errors.",
  io: "Package for reading and writing streams.",
  std: "The Rust standard library.",
  serde: "Turns Rust data into formats such as JSON and back.",
  clap: "Reads command line options in Rust.",
  anyhow: "Simplifies error handling in Rust.",
};
