// Looks inside files. Splits each one into the pieces a person would point at
// (screens, data, functions, classes) and joins the pieces up by who uses whom.
// JavaScript and TypeScript are parsed in `javascript.ts`, and seven other
// languages in `tree.ts`. The rest are read by their layout, which is enough to
// find the pieces.

import { findAddresses, wordsFor, type Address } from "./addresses";
import { readScripts, type Button } from "./javascript";
import { classSteps, isTable, Teller } from "./tell";
import { familyOf, readLoose, readTree, type Family, type Piece } from "./tree";
import { mark, purpose, test, unmark } from "./words";
import { baseName, commentFor, languageOf, openingComment } from "./languages";

export type PartKind =
  "page" | "data" | "state" | "start" | "function" | "component" | "class" | "section";

export interface Part {
  /** The file and the name, such as `index.html#renderArena`. */
  id: string;
  file: string;
  name: string;
  kind: PartKind;
  /** First and last line, counted from 1. */
  from: number;
  to: number;
  text: string;
  about?: string;
  /** What it does, in order, in plain words. Code is marked with backticks. */
  steps: string[];
  /** Ids of the pieces it relies on. */
  uses: string[];
  usedBy: string[];
  /** Ids of data and state that it changes. */
  changes: string[];
  params: string[];
  returns?: string;
  /** Screens, storage, websites and other things outside the code. */
  touches: Touch[];
  /** For data: how many entries, and the fields each has. */
  shape?: { entries: number; fields: string[] };
  /** For a class: the facts it holds, and whether each one is a row in a database. */
  fields?: string[];
  table?: boolean;
  /** Notes above it, such as `@app.route("/")`. */
  notes?: string[];
  /** For state: each value and the functions that change it. */
  values?: { name: string; changedBy: string[] }[];
}

export interface Touch {
  kind: "screen" | "storage" | "network" | "file";
  name: string;
}

/** Something a visitor can do, and the piece of code that answers. */
export interface Action {
  label: string;
  where: string;
  runs: string;
  call: string;
}

export interface Region {
  id: string;
  label: string;
  heading?: string;
  from: number;
  to: number;
  elements: string[];
  actions: Button[];
  /** A header, menu or footer. */
  aside: boolean;
}

export interface Program {
  parts: Map<string, Part>;
  /** Web addresses that a server answers. */
  addresses: Address[];
  regions: Region[];
  actions: Action[];
  /** Code loaded from other websites. */
  libraries: string[];
  /** The lines of each file, so that a step can show its own. */
  files: Map<string, string[]>;
}

export const emptyPart = (
  file: string,
  name: string,
  kind: PartKind,
  from: number,
  to: number,
  text: string,
): Part => ({
  id: `${file}#${name}`,
  file,
  name,
  kind,
  from,
  to,
  text,
  steps: [],
  uses: [],
  usedBy: [],
  changes: [],
  params: [],
  touches: [],
});

export function readParts(contents: Map<string, string>): Program {
  const program: Program = {
    parts: new Map(),
    addresses: [],
    regions: [],
    actions: [],
    libraries: [],
    files: new Map(),
  };
  for (const [path, text] of contents)
    if (!path.endsWith(".ipynb")) program.files.set(path, text.split("\n"));
  const files = [...contents].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  readScripts(files, program);
  const pieces = new Map<Part, [Piece, Family]>();
  for (const [path, text] of files) {
    const language = languageOf(path);
    const family = familyOf(path);
    if (path.endsWith(".ipynb")) readNotebook(path, text, program);
    else if (family) readPieces(path, text, family, program, pieces);
    else if (language && !["js", "html", "style"].includes(language))
      readBraces(path, text, program);
  }
  // Names from anywhere in the project come first, before the book of phrases.
  const own = new Set([...pieces.keys()].map((p) => p.name.split(".").pop()!));
  for (const [part, [piece, family]] of pieces)
    if (part.kind === "function" || part.kind === "start") {
      const owner = program.parts.get(`${part.file}#${piece.owner}`);
      part.steps = new Teller(family, (name) => own.has(name)).tell({
        ...piece,
        pages: !!owner?.notes?.some((n) => /^@Controller\b/.test(n)),
      });
    }
  joinByName(program);
  for (const part of program.parts.values()) {
    part.uses = part.uses.filter((id) => id !== part.id && program.parts.has(id));
    for (const id of part.uses) program.parts.get(id)!.usedBy.push(part.id);
  }
  for (const part of program.parts.values()) introduce(part, program);
  program.addresses = findAddresses(contents, program);
  for (const a of program.addresses) {
    const part = program.parts.get(a.runs)!;
    const call = part.name.split(".").pop()!;
    program.actions.push({
      label: wordsFor(a.method, a.path),
      where: baseName(part.file),
      runs: part.id,
      call: / /.test(call) ? call : `${call}()`,
    });
  }
  return program;
}

/** "Runs `getToken()`." says little by itself, so what the function does goes after it. */
function introduce(part: Part, program: Program) {
  const helpers = new Map<string, string>();
  for (const id of part.uses) {
    const p = program.parts.get(id)!;
    const does = p.kind === "function" ? inShort(p) : undefined;
    if (does) helpers.set(p.name.split(".").pop()!, does);
  }
  if (!helpers.size) return;
  part.steps = part.steps.map((s) => {
    const text = unmark(s);
    const m = /^(\t*(?:.*, )?[Rr]uns `(?:[^`]*[^\w`])?(\w+)\([^`]*`)\.$/s.exec(text);
    const does = m && helpers.get(m[2]!);
    return does ? `${m[1]}: ${does}${s.slice(text.length)}` : s;
  });
}

/** One short sentence about a piece, starting in lower case. */
export function inShort(p: Part): string | undefined {
  const first = p.about && /^(.{12,110}?[.!])(?:\s|$)/.exec(p.about)?.[1];
  const said = first ?? (p.about && p.about.length < 100 ? p.about : purpose(p.name));
  if (!said) return undefined;
  const text = /^[A-Z][a-z]*\b(?!\.)/.test(said) ? said[0]!.toLowerCase() + said.slice(1) : said;
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

/** Turns what the grammar found in one file into pieces. */
function readPieces(
  path: string,
  text: string,
  family: Family,
  program: Program,
  pieces: Map<Part, [Piece, Family]>,
) {
  const lines = text.split("\n");
  for (const found of readTree(path, text)) {
    const name = found.owner ? `${found.owner}.${found.name}` : found.name;
    // A constructor with nothing but field settings, or an empty body, needs no piece of its own.
    if (found.kind === "function" && !found.body.length && found.to - found.from < 3) continue;
    const part = add(
      program,
      emptyPart(
        path,
        name,
        found.kind,
        found.from,
        found.to,
        lines.slice(found.from - 1, found.to).join("\n"),
      ),
    );
    pieces.set(part, [found, family]);
    part.params = found.params;
    part.notes = found.notes;
    const about =
      family === "python"
        ? found.kind === "data"
          ? commentFor(path, text, name)
          : found.kind === "start"
            ? undefined
            : docstring(part.text)
        : commentAbove(path, lines, found.from - 1);
    // Go comments start with the name: "Flags returns the full set" reads better as "Returns the full set".
    part.about = about
      ?.replace(new RegExp(`^${found.name}(?:\\(\\))?\\s+(?!is |are |was )(?=[a-z])`), "")
      .replace(/^[a-z]/, (c) => c.toUpperCase());
    if (found.kind === "data" && (found.entries ?? 0) > 1)
      part.shape = { entries: found.entries!, fields: found.fields.map((f) => f.name) };
    if (found.kind === "class") {
      part.fields = found.fields.map((f) => f.name);
      part.table = isTable(found);
      part.steps = classSteps(found);
    }
    for (const m of part.text.matchAll(
      /\b(?:open|read_csv|read_excel|read_json|to_csv|savefig|ReadFile|fopen)\(\s*[rf]?["']([^"'{%]+)["']/g,
    ))
      touch(part, "file", m[1]!);
    // An address in a comment or a setting is not a request.
    if (found.kind !== "class" && ASKS.test(part.text))
      for (const m of part.text.matchAll(/["']https?:\/\/([^/"'\s{]+)/g))
        touch(part, "network", m[1]!);
  }
}

const ASKS =
  /\b(requests|httpx|aiohttp|session)\.(get|post|put|delete|patch|request)\(|urlopen|http\.(Get|Post|NewRequest)|HttpClient|RestTemplate|WebClient|reqwest|curl_|file_get_contents|URLSession|Net::HTTP|HttpURLConnection/;

function add(program: Program, part: Part) {
  // Two pieces can share a name, such as methods of different classes.
  for (let n = 2; program.parts.has(part.id); n++) part.id = `${part.file}#${part.name} (${n})`;
  program.parts.set(part.id, part);
  return part;
}

/** Names that nearly always mean something built into the language. */
const BUILT_IN = new Set(
  "string int error len map list dict set str bool float new get from default main init String Error next print".split(
    " ",
  ),
);

/** Outside JavaScript, a piece uses another when it calls it by name. */
function joinByName(program: Program) {
  const byName = new Map<string, Part[]>();
  for (const p of program.parts.values()) {
    const short = p.name.split(".").pop()!;
    byName.set(short, [...(byName.get(short) ?? []), p]);
  }
  for (const p of program.parts.values()) {
    const language = languageOf(p.file);
    if (language === "js" || language === "html" || p.kind === "data") continue;
    const code = p.text.replace(/(["'`])(?:\\.|(?!\1)[^\\\n])*\1/g, '""');
    const names = new Set([...code.matchAll(/([A-Za-z_]\w*)\s*\(/g)].map((m) => m[1]!));
    const words = new Set(code.match(/[A-Za-z_]\w*/g));
    for (const [name, targets] of byName) {
      // A name that several pieces share can't be followed without knowing its type.
      const near = targets.filter((t) => t.file === p.file);
      const owner = p.name.includes(".") ? p.name.split(".")[0] : undefined;
      const same = near.filter((t) => owner && t.name === `${owner}.${name}`);
      const target = [same, near, targets].find((t) => t.length === 1)?.[0];
      if (!target || target.id === p.id || languageOf(target.file) !== language) continue;
      if (BUILT_IN.has(name)) continue;
      if (target.kind === "data" || target.kind === "class" ? words.has(name) : names.has(name))
        p.uses.push(target.id);
    }
  }
}

/* ── Reading by layout ──────────────────────────────────────────────── */

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;
const indentOf = (line: string) => /^\s*/.exec(line)![0].length;
const docstring = (text: string) => {
  const doc = /:\s*\n\s*[rR]?("""|''')([\s\S]*?)\1/.exec(text)?.[2];
  const first = doc
    ?.trim()
    .split(/\n\s*\n/)[0]!
    .replace(/\s+/g, " ")
    // Markup for the documentation, such as :class:`~click.Context` and ``value``.
    .replace(/:\w+:`~?([^`]+)`/g, "`$1`")
    .replace(/``([^`]+)``/g, "`$1`")
    .replace(/\*(\w+)\*/g, "`$1`");
  return first && first.length > 12 ? clip(first, 300) : undefined;
};
export const clip = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
const tick = (code: string, max = 70) =>
  `\`${clip(code.replace(/\s+/g, " ").replace(/`/g, "'").trim(), max)}\``;

export function touch(part: Part, kind: Touch["kind"], name: string) {
  if (!part.touches.some((t) => t.kind === kind && t.name === name))
    part.touches.push({ kind, name });
}

export function pythonSteps(lines: string[], lineOf: (i: number) => number): string[] {
  const joined: string[] = [];
  /** First and last line of each joined line. */
  const spans: [number, number][] = [];
  let depth = 0;
  for (const [i, raw] of lines.entries()) {
    const line = raw.replace(/(^|\s)#.*$/, "");
    if (depth > 0 && joined.length) {
      joined[joined.length - 1] += ` ${line.trim()}`;
      spans.at(-1)![1] = lineOf(i);
    } else if (line.trim()) {
      joined.push(line);
      spans.push([lineOf(i), lineOf(i)]);
    }
    depth = Math.max(0, depth + count(line, /[([{]/g) - count(line, /[)\]}]/g));
  }
  const walk = (from: number, to: number, depth: number): string[] => {
    const steps: string[] = [];
    const base = joined[from] === undefined ? 0 : indentOf(joined[from]!);
    let skipped = false;
    for (let i = from; i < to; i++) {
      const line = joined[i]!.trim();
      let end = i + 1;
      while (end < to && indentOf(joined[end]!) > base) end++;
      if (!line.endsWith(":")) {
        const said = pythonStep(line);
        if (said) steps.push(...mark([said], ...spans[i]!));
        continue;
      }
      // An `else` means nothing without its `if`.
      const branch = /^(elif|else)\b/.test(line);
      const lead: string | undefined = branch && skipped ? undefined : pythonBlock(line);
      if (!branch) skipped = lead === undefined;
      const inner = depth < 5 && lead !== undefined ? walk(i + 1, end, depth + 1) : [];
      // `if __name__` and `try` say nothing themselves, so their contents move up.
      if (inner.length)
        steps.push(...mark(lead ? under(lead, inner) : inner, spans[i]![0], spans[end - 1]![1]));
      else if (lead && end > i + 1 && !/^\s*pass\b/.test(joined[i + 1]!))
        // Never leave a choice out silently, or the next "Otherwise" would mean something else.
        steps.push(
          ...mark([`${lead}, does what the code shows there.`], spans[i]![0], spans[end - 1]![1]),
        );
      i = end - 1;
    }
    return steps;
  };
  const steps = walk(0, joined.length, 0);
  return steps.length > 24 ? [...steps.slice(0, 23), steps.at(-1)!] : steps;
}

/** Puts steps under the line that leads to them. A single short step joins that line instead. */
export const under = (lead: string, steps: string[]): string[] => {
  const only = steps.length === 1 ? unmark(steps[0]!) : undefined;
  if (
    only &&
    !only.startsWith("\t") &&
    !only.endsWith(":") &&
    lead.length + only.length < 170 &&
    !/^Chooses/.test(lead)
  )
    return [
      `${lead}, ${only[0]!.toLowerCase()}${only.slice(1)}`.replace(
        /^Has a helper of its own, (`[^`]*`), /,
        (_, name: string) =>
          /^(If|For|Once|When|Whenever|On|Goes|Again|Counts|Unless|Tries)\b/.test(only)
            ? `Has a helper of its own, ${name}: `
            : `Its helper ${name} `,
      ),
    ];
  return [`${lead}:`, ...steps.map((s) => `\t${s}`)];
};

/** The start of a sentence for a line that opens a block. Empty if it needs no mention, undefined to skip the block. */
function pythonBlock(line: string): string | undefined {
  let m: RegExpExecArray | null;
  if (/^(class|@)|TYPE_CHECKING/.test(line)) return undefined;
  if ((m = /^switch\s+(.+):$/.exec(line))) return `Chooses what to do from ${tick(m[1]!)}`;
  if ((m = /^case\s+(.+):$/.exec(line))) return `When it is ${tick(m[1]!)}`;
  if ((m = /^count\s+(\w+)\s+while\s+(.+):$/.exec(line)))
    return `Counts with ${tick(m[1]!)} while ${tick(m[2]!)}`;
  if (/^while true:$/i.test(line)) return "Again and again, until something stops it";
  if (/^(try|finally):$|__name__/.test(line)) return "";
  if ((m = /^(?:async\s+)?def\s+(\w+)/.exec(line)))
    return `Has a helper of its own, ${tick(m[1]!)}`;
  if ((m = /^if\s+(.+):$/.exec(line))) return `If ${test(m[1]!)}`;
  if ((m = /^elif\s+(.+):$/.exec(line))) return `Otherwise, if ${test(m[1]!)}`;
  if (/^else:$/.test(line)) return "Otherwise";
  if ((m = /^except\s*(.*?)(?:\s+as\s+\w+)?:$/.exec(line)))
    return m[1] ? `If that fails with ${tick(m[1])}` : "If that fails";
  if ((m = /^(?:async\s+)?for\s+(.+?)\s+in\s+(.+):$/.exec(line)))
    return `For each ${tick(m[1]!, 30)} in ${tick(m[2]!)}`;
  if ((m = /^while\s+(.+):$/.exec(line))) return `Again and again while ${test(m[1]!)}`;
  if ((m = /^(?:async\s+)?with\s+(.+?)(?:\s+as\s+\w+)?:$/.exec(line)))
    return `With ${tick(m[1]!)} open`;
  return undefined;
}

function pythonStep(line: string): string | undefined {
  let m: RegExpExecArray | null;
  if (/^break\b/.test(line)) return "Leaves the loop.";
  if (/^continue\b/.test(line)) return "Moves on to the next round.";
  if (/^(import|from|pass|global|nonlocal|assert|@)|TypeVar\(|^Ok\(\(\)\)/.test(line))
    return undefined;
  if ((m = /^return\b\s*(.*)$/.exec(line)))
    return m[1] === "Ok(())" ? undefined : m[1] ? `Gives back ${tick(m[1])}.` : "Stops there.";
  if ((m = /^raise\s+(.+)$/.exec(line))) return `Stops with an error: ${tick(m[1]!)}.`;
  if ((m = /^yield\s+(.+)$/.exec(line))) return `Hands over ${tick(m[1]!)} and waits.`;
  if ((m = /^(\w+)\[\s*(["'])(.+?)\2\s*\]\s*=\s*(.+)$/.exec(line)))
    return `Fills in ${tick(m[3]!)} of ${tick(m[1]!)} with ${tick(m[4]!, 90)}.`;
  if ((m = /^([\w.]+(?:\s*,\s*[\w.]+)*)\s*(?::[^=]+)?=\s*(.+)$/.exec(line)))
    return m[2]!.length < 4
      ? undefined
      : `${/[.[]/.test(m[1]!) ? "Sets" : "Works out"} ${tick(m[1]!, 40)} ${/[.[]/.test(m[1]!) ? "to" : "as"} ${tick(m[2]!, 90)}.`;
  if ((m = /^([\w.[\]"']+)\s*([+\-*/])=\s*(.+)$/.exec(line)))
    return m[2] === "+"
      ? `Adds ${tick(m[3]!)} to ${tick(m[1]!)}.`
      : `Changes ${tick(m[1]!)} with ${tick(`${m[2]} ${m[3]}`)}.`;
  if ((m = /^(?:plt|ax\w*|fig|sns)\.(\w+)\(/.exec(line)))
    return /plot|hist|scatter|bar|heatmap|box|line|fill|imshow|savefig/.test(m[1]!)
      ? `Draws a chart with ${tick(line)}.`
      : undefined;
  if ((m = /^print\((.*)\)$/.exec(line))) return m[1] ? `Prints ${tick(m[1])}.` : undefined;
  if ((m = /^([\w.]+)\.(?:append|add|extend|insert)\((.*)\)$/.exec(line)))
    return `Adds ${tick(m[2]!)} to ${tick(m[1]!)}.`;
  if (/^(?:await\s+)?[\w.]+\(.*\)$/.test(line)) return `Runs ${tick(line)}.`;
  return undefined;
}

/** A notebook is read a heading at a time. */
function readNotebook(path: string, text: string, program: Program) {
  type Cell = { cell_type: string; source: string | string[] };
  let cells: Cell[];
  try {
    cells = (JSON.parse(text) as { cells?: Cell[] }).cells ?? [];
  } catch {
    return;
  }
  const source = (c: Cell) => (Array.isArray(c.source) ? c.source.join("") : c.source);
  let current: { name: string; about: string; code: string[]; from: number } | undefined;
  const finish = () => {
    if (!current?.code.length) return;
    const code = current.code.join("\n\n");
    const part = add(
      program,
      emptyPart(path, current.name, "section", current.from, current.from, code),
    );
    part.about = current.about || undefined;
    // Lines such as `%matplotlib inline` and `!pip install` aren't Python.
    const plain = code.replace(/^\s*[%!].*$/gm, "");
    // The lines of a cell aren't lines of the file, so its steps don't point at any.
    part.steps = new Teller("python", () => false)
      .tell({ body: readLoose(plain) })
      .map((s) => unmark(s));
    current = undefined;
  };
  cells.forEach((cell, i) => {
    const body = source(cell).trim();
    if (!body) return;
    if (cell.cell_type === "markdown") {
      const heading = /^#{1,4}\s+(.+)$/m.exec(body)?.[1];
      const words = body
        .replace(/^#{1,6}\s+.*$/gm, "")
        .replace(/[*_`]|!?\[|\]\([^)]*\)/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (heading || !current || current.code.length) {
        finish();
        const name = heading ?? clip(words, 48);
        current = {
          name: name.replace(/[*_`#]/g, "").trim(),
          about: heading ? clip(words, 300) : "",
          code: [],
          from: i + 1,
        };
      } else current.about = clip(`${current.about} ${words}`.trim(), 300);
      return;
    }
    if (cell.cell_type !== "code") return;
    current ??= { name: `Cell ${i + 1}`, about: "", code: [], from: i + 1 };
    current.code.push(body);
  });
  finish();
}

/* ── Languages that use braces ──────────────────────────────────────── */

const DEFINITIONS =
  /^[ \t]{0,4}(?:(?:pub(?:\([^)]*\))?|public|private|protected|internal|static|final|abstract|override|async|unsafe|export|suspend|virtual|inline|const)\s+)*(?:(func|fn|fun|function|def|class|struct|enum|trait|interface|type|impl|object|module)\s+(?:\([^)\n]*\)\s*)?(?:<[^>\n]*>\s*)?([A-Za-z_]\w*)|[\w<>[\],.*&: ]+?[\s*&]([A-Za-z_]\w*)\s*\([^;{}]*\)\s*(?:const\s*|throws\s+[\w.,\s]+)?(?:\{|$))/;
const NOT_NAMES = new Set(["if", "for", "while", "switch", "return", "catch", "else", "new", "do"]);

function readBraces(path: string, text: string, program: Program) {
  const lines = text.split("\n");
  // Strings and comments can hold braces, so blank them before counting.
  const bare = text
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, (m) => " ".repeat(m.length))
    .replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])'/g, (m) => `"${" ".repeat(m.length - 2)}"`)
    .split("\n");
  const ruby = /\.(rb|ex|exs|lua)$/.test(path);
  for (let i = 0; i < lines.length; i++) {
    // Rust keeps its tests at the end of the file.
    if (/^\s*mod tests?\b/.test(bare[i]!)) break;
    const m = DEFINITIONS.exec(bare[i]!);
    const name = m?.[2] ?? m?.[3];
    // `int add(int a)` with its brace on the next line.
    if (m?.[3] && !bare[i]!.includes("{") && !/^\s*\{/.test(bare[i + 1] ?? "")) continue;
    if (!m || !name || NOT_NAMES.has(name) || m[1] === "impl" || m[1] === "module") continue;
    let end = i;
    if (ruby) {
      const indent = indentOf(lines[i]!);
      while (
        end + 1 < lines.length &&
        !(indentOf(lines[end + 1]!) === indent && /^\s*end\b/.test(lines[end + 1]!))
      )
        end++;
      end = Math.min(end + 1, lines.length - 1);
    } else {
      let depth = 0;
      let opened = false;
      for (let j = i; j < lines.length; j++) {
        depth += count(bare[j]!, /\{/g) - count(bare[j]!, /\}/g);
        opened ||= bare[j]!.includes("{");
        end = j;
        if (opened ? depth <= 0 : /;\s*$/.test(bare[j]!)) break;
        if (!opened && j - i > 12) break;
      }
      if (!opened) continue;
    }
    if (end - i < 2) continue;
    const kind = /class|struct|enum|trait|interface|type|object/.test(m[1] ?? "")
      ? "class"
      : "function";
    const part = add(
      program,
      emptyPart(path, name, kind, i + 1, end + 1, lines.slice(i, end + 1).join("\n")),
    );
    part.about = commentAbove(path, lines, i) ?? undefined;
    if (kind === "function" && !ruby) part.steps = braceSteps(bare, lines, i, end);
    if (ASKS.test(part.text))
      for (const u of part.text.matchAll(/"https?:\/\/([^/"\s{]+)/g)) touch(part, "network", u[1]!);
    if (kind === "class") {
      const inside = bare.slice(i + 1, end).map((l) => DEFINITIONS.exec(l));
      const names = inside
        .map((d) => d && (d[2] ?? d[3]))
        .filter((n): n is string => !!n && !NOT_NAMES.has(n))
        .map((n) => tick(n));
      if (names.length)
        part.steps = [
          `Offers ${names.slice(0, 8).join(", ")}${names.length > 8 ? ` and ${names.length - 8} more` : ""}.`,
        ];
    }
    // Methods inside a class are pieces of their own, so only skip plain functions.
    if (kind === "function") i = end;
  }
}

/**
 * Rewrites the body of a function with braces as lines with colons and
 * indents, so that one reader can explain both kinds of language.
 */
function braceSteps(bare: string[], lines: string[], from: number, to: number): string[] {
  const out: string[] = [];
  const at: number[] = [];
  let line0 = from;
  let depth = 0;
  let held = "";
  let started = false;
  // The depths at which a `case` is open. Its lines aren't in braces of their own.
  const cases: number[] = [];
  const endCase = () => {
    if (cases.at(-1) === depth - 1) depth = cases.pop()!;
  };
  const put = (text: string) => {
    out.push("    ".repeat(Math.max(0, depth)) + text);
    at.push(line0 + 1);
  };
  for (let i = from; i <= to; i++) {
    // `bare` has the comments blanked out, and the same length up to them.
    const comment = /\/\/|\/\*/.exec(lines[i]!)?.index;
    const hidden = comment !== undefined && !bare[i]!.slice(comment).trim();
    let line = (hidden ? lines[i]!.slice(0, comment) : lines[i]!).trim();
    if (!bare[i]!.trim() || line.startsWith("#[")) continue;
    if (!started) {
      started = bare[i]!.includes("{");
      continue;
    }
    while (/^\}/.test(line)) {
      endCase();
      depth--;
      line = line.slice(1).trim();
    }
    if (!held) line0 = i;
    line = `${held} ${line}`.trim();
    held = "";
    if (!line || /^[);,\]?]+$/.test(line)) continue;
    const label = /^(?:case\s+(.+?)|default)\s*:(?!:)\s*(\{?)(.*)$/.exec(line);
    if (label) {
      endCase();
      // `case 1:` straight before `case 2:` means the same is done for both.
      const before = / *case (.+):$/.exec(out.at(-1) ?? "")?.[1];
      if (before && label[1]) {
        out.pop();
        at.pop();
      }
      put(label[1] ? `case ${before ? `${before}, ` : ""}${label[1]}:` : "else:");
      cases.push(depth);
      depth++;
      if (label[2]) cases.pop();
      if (!label[3] || /^break;?$/.test(label[3])) continue;
      line = label[3];
    }
    if (cases.at(-1) === depth - 1 && /^break;?$/.test(line)) continue;
    // A statement that runs over several lines is read as one.
    const next =
      lines
        .slice(i + 1, to + 1)
        .find((l) => l.trim())
        ?.trim() ?? "";
    if (
      !line.endsWith("{") &&
      (/^\{/.test(next) || /^(if|while|for|match)\b(?!\s*\()/.test(line))
    ) {
      held = line;
      continue;
    }
    // In Rust, `Some(x) => ...` is one of the choices of a `match`.
    const arm = /^([^=]+?)\s*=>\s*(.*?),?$/.exec(line);
    if (arm && !/\($/.test(arm[1]!) && !arm[1]!.includes("(|")) {
      if (/^\{\s*\}$/.test(arm[2]!)) continue;
      put(arm[1] === "_" ? "else:" : `case ${arm[1]}:`);
      depth++;
      if (arm[2] === "{") continue;
      put(statement(arm[2]!));
      depth--;
      continue;
    }
    const open = count(line, /[([]/g) - count(line, /[)\]]/g);
    if ((open > 0 || /^\./.test(next)) && !/[{;]$/.test(line) && line.length < 300) {
      held = line;
      continue;
    }
    if (line.endsWith("{")) {
      put(`${blockLead(line.slice(0, -1).trim())}:`);
      depth++;
      continue;
    }
    // `if (x) return y;` on one line.
    const short =
      /^((?:else )?if|for|while)\s*(\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))\s*(.+)$/.exec(line);
    if (short) {
      put(`${blockLead(`${short[1]} ${short[2]}`)}:`);
      depth++;
      put(statement(short[3]!));
      depth--;
    } else put(statement(line));
  }
  return pythonSteps(out, (i) => at[i]!);
}

const blockLead = (text: string): string => {
  const t = text
    .replace(/^else if\b/, "elif")
    .replace(/^(?:let|const|var|return)\s[^=]*=\s*(?=(?:if|match|loop|switch)\b)/, "");
  const word = /^(if|elif|while|switch|match|for|foreach)\b\s*(.*)$/.exec(t);
  if (/^else\b/.test(t)) return "else";
  if (/^(try|finally|do|loop|unsafe)?$/.test(t)) return t === "loop" ? "while true" : "try";
  if (/^catch\b/.test(t)) return "except";
  if (!word) return t;
  const inner = /^\((.*)\)$/.exec(word[2]!)?.[1] ?? word[2]!;
  if (word[1] === "switch" || word[1] === "match") return `switch ${inner}`;
  if (!word[1]!.startsWith("for")) return `${word[1]} ${inner}`;
  const each =
    /^(?:final |const |var |auto |let )*(?:[\w<>[\],.?&*]+\s+)?[&*]?(.+?)\s*(?::=\s*range|:| in | as )\s*(.+)$/.exec(
      inner,
    );
  if (each && !inner.includes(";")) return `for ${each[1]!.trim()} in ${each[2]}`;
  const counted = /^[^;]*?(\w+)\s*:?=[^;]*;([^;]*);/.exec(inner);
  if (counted) return `count ${counted[1]} while ${counted[2]!.trim()}`;
  return inner ? `while ${inner}` : "while true";
};

const statement = (line: string): string => {
  const t = line.replace(/\??[;,]*$/, "").trim();
  const print =
    /^(?:System\.out\.print(?:ln|f)?|fmt\.Print(?:ln|f)?|Console\.Write(?:Line)?|println|print|printf|puts|e?println!|echo)\s*\(?(.*?)\)?$/.exec(
      t,
    );
  if (print) return `print(${print[1]})`;
  if (/^(std::)?cout\s*<</.test(t)) return `print(${t.replace(/^(std::)?cout\s*<<\s*/, "")})`;
  if (/^throw\b/.test(t)) return t.replace(/^throw\s+(new\s+)?/, "raise ");
  // Leave out the type in `int total = 0`.
  return t
    .replace(/^(?:let |const |var |val |final |static |mut |auto )+/, "")
    .replace(/^(?!return\b|raise\b)[\w:<>[\],.*&?]+\s+[*&]?(\w+(?:\[[^\]]*\])?\s*=[^=])/, "$1")
    .replace(/^(\w+(?:\s*,\s*\w+)*)\s*:=/, "$1 =");
};

function commentAbove(path: string, lines: string[], line: number) {
  let from = line;
  while (from > 0 && /^\s*(\/\/|\/\*|\*|#|@|\*\/)/.test(lines[from - 1]!)) from--;
  if (from === line) return undefined;
  const text = lines
    .slice(from, line)
    .filter((l) => !/^\s*(@|#\[|#\s*(include|define|if|end|pragma|un|el))/.test(l))
    .join("\n");
  return openingComment(path.replace(/\.\w+$/, ".js"), `${text.replace(/^\s*#/gm, "//")}\n`);
}
