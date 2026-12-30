// Reads JavaScript, TypeScript and web pages. The code is parsed, never run.
// Each function is turned into plain steps, and names are followed to the
// pieces they belong to, including from the buttons on a page.

import { parse, type ParserPlugin } from "@babel/parser";
import { baseName, importsOf, languageOf, openingComment, resolveImport } from "./languages";
import { mark, test as inWords, unmark } from "./words";
import { clip, emptyPart, touch, under, type Part, type Program, type Region } from "./parts";

// Babel's node types are a large union. The code below checks `type` before it
// reads anything, so one loose shape is easier to follow.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = any;

interface Script {
  file: string;
  /** The file with everything except this script blanked out, so lines still match. */
  text: string;
  shared: boolean;
}

interface Unit {
  file: string;
  text: string;
  shared: boolean;
  statements: Node[];
  own: Map<string, Part>;
  nodes: Map<Part, Node>;
}

const STEPS = 32;
/** Deeper than this, detail stops helping. */
const DEPTH = 3;

export function readScripts(files: [string, string][], program: Program) {
  const paths = new Set(files.map(([p]) => p));
  const project = { paths, packages: new Map<string, string>() };
  const linked = new Set<string>();
  const scripts: Script[] = [];

  for (const [file, text] of files) {
    if (languageOf(file) !== "html") continue;
    for (const ref of importsOf(file, text)) {
      const [target] = resolveImport(file, ref, project);
      if (target) linked.add(target);
      else if (/^(https?:)?\/\//.test(ref.spec)) {
        const name = libraryName(ref.spec);
        if (!program.libraries.includes(name)) program.libraries.push(name);
      }
    }
    for (const m of text.matchAll(/(<script\b([^>]*)>)([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/.test(m[2]!) || !m[3]!.trim()) continue;
      if (/type\s*=\s*["'](?!module|text\/javascript|text\/babel)/i.test(m[2]!)) continue;
      const from = m.index + m[1]!.length;
      scripts.push({
        file,
        text: blank(text.slice(0, from)) + m[3]!,
        shared: !/type\s*=\s*["']module/i.test(m[2]!),
      });
    }
    readPage(file, text, program);
  }
  for (const [file, text] of files)
    if (languageOf(file) === "js") {
      const single = /\.(vue|svelte|astro)$/.test(file);
      const inner = single ? /(<script\b[^>]*>)([\s\S]*?)<\/script>/i.exec(text) : null;
      if (single && !inner) continue;
      scripts.push({
        file,
        text: inner ? blank(text.slice(0, inner.index + inner[1]!.length)) + inner[2]! : text,
        // Plain scripts on one page can use each other's names without importing.
        shared: linked.has(file) && !/^\s*(import|export)\s/m.test(text),
      });
    }

  const units = scripts.map((s) => collect(s, program)).filter((u): u is Unit => !!u);
  const globals = new Map<string, Part>();
  for (const u of units) if (u.shared) u.own.forEach((part, name) => globals.set(name, part));
  const perFile = new Map<string, Map<string, Part>>();
  for (const u of units) perFile.set(u.file, new Map([...(perFile.get(u.file) ?? []), ...u.own]));

  const scopes = units.map((u) => {
    const scope = new Map([...(u.shared ? globals : []), ...u.own]);
    for (const ref of importsOf(u.file, u.text))
      for (const target of resolveImport(u.file, ref, project))
        for (const name of ref.names) {
          const there = perFile.get(target);
          // A default import can be renamed, so fall back to the main piece of the file.
          const part =
            there?.get(name) ??
            [...(there?.values() ?? [])].find((p) => p.text.startsWith("export default"));
          if (part) scope.set(name, part);
        }
    return scope;
  });

  // Functions that pass their first value on to browser storage.
  const storing = new Set<string>();
  for (const u of units)
    for (const [part, node] of u.nodes)
      walk(node, (n) => {
        if (
          storageCall(n) &&
          n.arguments[0]?.type === "Identifier" &&
          part.params.includes(n.arguments[0].name)
        )
          storing.add(part.id);
      });

  units.forEach((u, i) => {
    for (const [part, node] of u.nodes)
      new Reader(u, scopes[i]!, program, storing).read(part, node);
  });
  linkPage(units, scopes, globals, program);
  for (const part of program.parts.values())
    if (part.kind === "state")
      part.values = part.values?.map(({ name }) => ({
        name,
        changedBy: [...program.parts.values()]
          .filter((p) => p.changes.includes(`${part.id}.${name}`))
          .map((p) => p.name),
      }));
  // Changes were noted for each value. From here on, the piece is enough.
  for (const part of program.parts.values())
    part.changes = [...new Set(part.changes.map((c) => c.replace(/(#[^.]+)\..*$/, "$1")))];
}

const blank = (text: string) => text.replace(/[^\n]/g, " ");
const libraryName = (url: string) => {
  const parts = url
    .replace(/^(https?:)?\/\//, "")
    .split(/[?#]/)[0]!
    .split("/")
    .filter(Boolean);
  if (/^(unpkg|cdn\.jsdelivr|esm|cdn\.skypack)/.test(parts[0]!)) {
    const rest = parts.slice(1).filter((p) => !["npm", "gh"].includes(p));
    return (rest[0]?.startsWith("@") ? rest.slice(0, 2).join("/") : (rest[0] ?? "")).replace(
      /(.)@.*$/,
      "$1",
    );
  }
  if (parts[0] === "cdnjs.cloudflare.com") return parts[3] ?? parts[0];
  return parts[0]!;
};

/* ── Finding the pieces ─────────────────────────────────────────────── */

function collect({ file, text, shared }: Script, program: Program): Unit | undefined {
  let body: Node[];
  try {
    const typed = /\.(ts|tsx|mts|cts)$/.test(file) || /\.(vue|svelte|astro)$/.test(file);
    const plugins: ParserPlugin[] = typed ? ["typescript"] : [];
    if (!/\.(ts|mts|cts)$/.test(file)) plugins.push("jsx");
    plugins.push("decorators-legacy");
    body = parse(text, {
      sourceType: "unambiguous",
      errorRecovery: true,
      allowReturnOutsideFunction: true,
      allowAwaitOutsideFunction: true,
      plugins,
    }).program.body;
  } catch {
    return undefined;
  }
  const unit: Unit = {
    file,
    text,
    shared,
    statements: unwrap(body),
    own: new Map(),
    nodes: new Map(),
  };
  const make = (name: string, kind: Part["kind"], outer: Node, node: Node) => {
    const part = emptyPart(
      file,
      name,
      kind,
      outer.loc.start.line,
      outer.loc.end.line,
      text.slice(outer.start, outer.end),
    );
    if (program.parts.has(part.id)) return undefined;
    part.about = comment(outer, file);
    program.parts.set(part.id, part);
    if (!name.includes(".")) unit.own.set(name, part);
    if (node) unit.nodes.set(part, node);
    return part;
  };
  const state: Node[] = [];
  const start: Node[] = [];

  for (const outer of unit.statements) {
    const s = outer.type.startsWith("Export") && outer.declaration ? outer.declaration : outer;
    if (s.type === "FunctionDeclaration" || s.type === "ArrowFunctionExpression") {
      const name = s.id?.name ?? baseName(file).replace(/\.\w+$/, "");
      const part = make(name, kindOf(name, s), outer, s);
      if (part) part.params = s.params.flatMap(namesIn);
    } else if (s.type === "ClassDeclaration") {
      const name = s.id?.name ?? baseName(file).replace(/\.\w+$/, "");
      make(name, "class", outer, s);
      if (s.loc.end.line - s.loc.start.line > 60)
        for (const m of s.body.body)
          if (
            /Method$/.test(m.type) &&
            m.body &&
            m.loc.end.line - m.loc.start.line > 6 &&
            m.key.name
          ) {
            const part = make(`${name}.${m.key.name}`, "function", m, m);
            if (part) part.params = m.params.flatMap(namesIn);
          }
    } else if (s.type === "VariableDeclaration") {
      const one = s.declarations.length === 1 ? s.declarations[0] : undefined;
      const fn = one && functionIn(one.init);
      if (one?.id.type === "Identifier" && fn) {
        const part = make(one.id.name, kindOf(one.id.name, fn), outer, fn);
        if (part) part.params = fn.params.flatMap(namesIn);
      } else if (s.kind === "const" && one?.id.type === "Identifier") {
        const shape = shapeOf(one.init);
        const part = make(one.id.name, "data", outer, one.init);
        if (part) part.shape = shape;
      } else if (s.kind !== "const" && !isRequire(one?.init)) state.push(s);
    } else if (
      s.type === "ExpressionStatement" &&
      s.expression.type === "AssignmentExpression" &&
      functionIn(s.expression.right) &&
      s.expression.left.type === "MemberExpression"
    ) {
      // `app.use = function` and `exports.run = () =>`
      const name = s.expression.left.property.name;
      const fn = functionIn(s.expression.right);
      if (name && !/^on[a-z]+$/.test(name)) {
        const part = make(name, "function", outer, fn);
        if (part) part.params = fn.params.flatMap(namesIn);
      } else start.push(s);
    } else if (
      /^(ExpressionStatement|IfStatement|ForStatement|ForOfStatement|TryStatement)$/.test(s.type)
    ) {
      if (!(s.expression?.type === "StringLiteral")) start.push(s);
    }
  }
  if (state.length) {
    const span = { ...state[0], end: state[0].end };
    const last = state.at(-1);
    const part = make("state", "state", span, undefined);
    if (part) {
      part.to = last.loc.end.line;
      part.text = state.map((s) => text.slice(s.start, s.end)).join("\n");
      part.about = undefined;
      part.values = state.flatMap((s) =>
        s.declarations
          .flatMap((d: Node) => namesIn(d.id))
          .map((name: string) => ({ name, changedBy: [] })),
      );
      unit.own.delete("state");
      part.values!.forEach((v) => unit.own.set(v.name, part));
    }
  }
  if (start.length) {
    const part = make("startup", "start", start[0], { type: "BlockStatement", body: start });
    if (part) {
      part.from = start[0].loc.start.line;
      part.to = start.at(-1).loc.end.line;
      part.text = start.map((s) => text.slice(s.start, s.end)).join("\n");
      unit.own.delete("startup");
    }
  }
  return unit;
}

/** Some pages wrap all their code in one function that runs when the page is ready. */
function unwrap(body: Node[]): Node[] {
  return body.flatMap((s) => {
    const e = s.type === "ExpressionStatement" ? s.expression : undefined;
    let fn: Node;
    if (e?.type === "CallExpression") {
      if (/Function/.test(e.callee.type)) fn = e.callee;
      else if (
        e.callee.property?.name === "addEventListener" &&
        /^(DOMContentLoaded|load)$/.test(e.arguments[0]?.value)
      )
        fn = e.arguments[1];
      else if (
        e.callee.property?.name === "ready" ||
        e.callee.name === "$" ||
        e.callee.name === "jQuery"
      )
        fn = e.arguments[0];
    } else if (e?.type === "AssignmentExpression" && e.left.property?.name === "onload")
      fn = e.right;
    return /Function/.test(fn?.type) && fn.body.type === "BlockStatement" && fn.body.body.length > 2
      ? unwrap(fn.body.body)
      : [s];
  });
}

const kindOf = (name: string, fn: Node): Part["kind"] => {
  if (!/^[A-Z]/.test(name)) return "function";
  let jsx = false;
  walk(fn, (n) => (jsx ||= n.type === "JSXElement" || n.type === "JSXFragment"));
  return jsx ? "component" : "function";
};
/** The function in `() => {}`, or inside a wrapper such as memo() or debounce(). */
const functionIn = (init: Node): Node => {
  if (!init) return undefined;
  if (/^(Arrow)?FunctionExpression$/.test(init.type)) return init;
  if (init.type === "CallExpression" && init.arguments.length <= 2)
    return init.arguments
      .map((a: Node) => (a?.type?.includes("Function") ? a : undefined))
      .find(Boolean);
  if (/^TS(As|Satisfies)Expression$/.test(init.type)) return functionIn(init.expression);
  return undefined;
};
const isRequire = (init: Node) => init?.type === "CallExpression" && init.callee.name === "require";

function shapeOf(init: Node): Part["shape"] {
  const node = /^TS/.test(init?.type) ? init.expression : init;
  const keys = (o: Node): string[] =>
    o?.type === "ObjectExpression"
      ? o.properties
          .map((p: Node) => p.key?.name ?? p.key?.value)
          .filter(Boolean)
          .map(String)
      : [];
  if (node?.type === "ArrayExpression")
    return { entries: node.elements.length, fields: keys(node.elements[0]) };
  if (node?.type === "ObjectExpression") {
    const inner = node.properties[0]?.value;
    const first = inner?.type === "ArrayExpression" ? inner.elements[0] : inner;
    return { entries: node.properties.length, fields: keys(first) };
  }
  return undefined;
}

const namesIn = (p: Node): string[] => {
  if (!p) return [];
  if (p.type === "Identifier") return [p.name];
  if (p.type === "AssignmentPattern") return namesIn(p.left);
  if (p.type === "RestElement") return namesIn(p.argument);
  if (p.type === "ObjectPattern")
    return p.properties.flatMap((q: Node) => namesIn(q.type === "RestElement" ? q : q.value));
  if (p.type === "ArrayPattern") return p.elements.flatMap(namesIn);
  return [];
};

function comment(node: Node, file: string) {
  const last = node.leadingComments?.at(-1);
  if (!last || node.loc.start.line - last.loc.end.line > 1) return undefined;
  const all = node.leadingComments.filter((c: Node) => c.type === last.type);
  const text =
    last.type === "CommentBlock"
      ? `/*${last.value}*/\n`
      : `${all.map((c: Node) => `//${c.value}`).join("\n")}\n`;
  return openingComment(file.replace(/\.\w+$/, ".js"), text);
}

function walk(node: Node, visit: (n: Node, parent: Node) => void, parent?: Node) {
  if (!node || typeof node.type !== "string") return;
  visit(node, parent);
  for (const key of Object.keys(node)) {
    if (
      /^(loc|start|end|leadingComments|trailingComments|innerComments|extra|typeAnnotation)$/.test(
        key,
      )
    )
      continue;
    const value = node[key];
    if (Array.isArray(value)) value.forEach((v) => walk(v, visit, node));
    else if (value && typeof value === "object") walk(value, visit, node);
  }
}

const storageCall = (n: Node) =>
  n.type === "CallExpression" &&
  /^(localStorage|sessionStorage)$/.test(
    n.callee.object?.name ?? n.callee.object?.property?.name ?? "",
  ) &&
  /^(get|set|remove)Item$/.test(n.callee.property?.name);

/* ── Saying what a piece does ───────────────────────────────────────── */

const MUTATES = /^(push|pop|shift|unshift|splice|sort|reverse|fill|set|add|delete|clear)$/;

class Reader {
  private part!: Part;
  private local = new Set<string>();
  /** Page elements and lookups held in variables, by variable name. */
  private held = new Map<string, string>();
  private setters = new Map<string, string>();

  constructor(
    private unit: Unit,
    private scope: Map<string, Part>,
    private program: Program,
    private storing: Set<string>,
  ) {}

  read(part: Part, node: Node) {
    this.part = part;
    const uses = new Set<string>();
    walk(node, (n) => {
      if (n.type === "VariableDeclarator") {
        const names = namesIn(n.id);
        if (part.kind !== "start") names.forEach((x) => this.local.add(x));
        const hook = n.init?.callee?.name ?? n.init?.callee?.property?.name;
        if (/^use(State|Reducer)$/.test(hook ?? "") && names.length === 2)
          this.setters.set(names[1]!, names[0]!);
        const element = elementIn(n.init);
        if (element && names[0]) this.held.set(names[0], element);
      } else if (/Function/.test(n.type))
        n.params?.flatMap(namesIn).forEach((x: string) => this.local.add(x));
      else if (n.type === "CatchClause") namesIn(n.param).forEach((x) => this.local.add(x));
    });
    const known = (name: string) => (this.local.has(name) ? undefined : this.scope.get(name));
    walk(node, (n, parent) => {
      if (n.type === "Identifier" || n.type === "JSXIdentifier") {
        if (parent?.type === "MemberExpression" && parent.property === n && !parent.computed)
          return;
        if (
          parent?.type === "ObjectProperty" &&
          parent.key === n &&
          !parent.shorthand &&
          !parent.computed
        )
          return;
        const target = known(n.name);
        if (target) uses.add(target.id);
      }
      if (n.type === "MemberExpression" && n.object.type === "ThisExpression") {
        const method = this.program.parts.get(
          `${part.file}#${part.name.split(".")[0]}.${n.property.name}`,
        );
        if (method) uses.add(method.id);
      }
      if (n.type === "AssignmentExpression" || n.type === "UpdateExpression") {
        const root = rootOf(n.left ?? n.argument);
        this.change(root ? known(root) : undefined, root);
      }
      if (n.type === "CallExpression") {
        const root = rootOf(n.callee.object);
        if (MUTATES.test(n.callee.property?.name ?? "") && root) this.change(known(root), root);
        const target = known(n.callee.name);
        if (storageCall(n) || (target && this.storing.has(target.id))) {
          const key = this.constant(n.arguments[0]);
          if (key) touch(part, "storage", key);
        }
        const url = this.address(n);
        if (url) touch(part, "network", url);
        const element = elementIn(n);
        if (element) touch(part, "screen", element);
      }
      // Buttons written inside a string call functions by name.
      if (n.type === "TemplateLiteral" || n.type === "StringLiteral") {
        const written = this.unit.text.slice(n.start, n.end);
        if (/\bon[a-z]+\s*=/.test(written))
          for (const m of written.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)) {
            const target = this.scope.get(m[1]!);
            if (target?.kind === "function") uses.add(target.id);
          }
      }
    });
    part.uses = [...uses];
    if (part.kind === "data") return;
    if (part.kind === "class") {
      const methods = node.body.body
        .filter((m: Node) => /Method$/.test(m.type) && m.key.name && m.kind !== "constructor")
        .map((m: Node) => `\`${m.key.name}\``);
      if (methods.length) part.steps = [`Offers ${sentence(methods, 8)}.`];
      return;
    }
    const block =
      node.type === "BlockStatement"
        ? node.body
        : node.body?.type === "BlockStatement"
          ? node.body.body
          : [
              {
                type: "ReturnStatement",
                argument: node.body,
                start: node.body?.start,
                end: node.body?.end,
              },
            ];
    part.returns = returned(block, this.unit.text);
    const steps = this.steps(block);
    // What it gives back comes last, and matters most.
    part.steps = steps.length > STEPS ? [...steps.slice(0, STEPS - 1), steps.at(-1)!] : steps;
  }

  private change(target: Part | undefined, name?: string) {
    if (target && (target.kind === "state" || target.kind === "data"))
      this.part.changes.push(target.kind === "state" ? `${target.id}.${name}` : target.id);
  }

  private code(n: Node, max = 64) {
    return `\`${clip(
      this.unit.text.slice(n.start, n.end).replace(/\s+/g, " ").replace(/`/g, "'").trim(),
      max,
    )}\``;
  }
  /** The text of a literal, or of a constant that holds one. */
  private constant(n: Node): string | undefined {
    if (n?.type === "StringLiteral") return n.value;
    if (n?.type === "TemplateLiteral") return n.quasis[0].value.raw || undefined;
    if (n?.type !== "Identifier") return undefined;
    const pattern = new RegExp(`\\b${n.name.replace(/\$/g, "\\$")}\\s*=\\s*["'\`]([^"'\`]+)`);
    return pattern.exec(this.part.text)?.[1] ?? pattern.exec(this.unit.text)?.[1];
  }
  private address(n: Node): string | undefined {
    const name = n.callee.name ?? n.callee.property?.name;
    const web =
      n.callee.name === "fetch" ||
      n.callee.object?.name === "axios" ||
      (n.callee.object?.name === "$" && /^(ajax|get|post|getJSON)$/.test(name));
    if (!web) return undefined;
    const url = this.constant(n.arguments[0]);
    return url
      ? (/^(?:https?:)?\/\/([^/?#]+)/.exec(url)?.[1] ?? clip(url, 40))
      : "an address worked out as it runs";
  }

  private place(id: string) {
    const region = this.program.regions.find((r) => r.elements.includes(id));
    if (!region) return `\`${id}\``;
    // "Screen 4: contender roster" has been introduced by now, so "Screen 4" will do.
    const short = /^([^:]{3,14}\d):/.exec(region.label)?.[1];
    return short ? `\`${id}\` on ${short}` : `\`${id}\` (${region.label})`;
  }

  steps(block: Node[], depth = 0): string[] {
    if (depth > DEPTH) return [];
    const out: string[] = [];
    let worked: string[] = [];
    let first: Node;
    let last: Node;
    const flush = () => {
      if (worked.length) out.push(...at([`Works out ${sentence(worked, 6)}.`], first, last));
      worked = [];
    };
    for (const s of block) {
      if (s.type === "VariableDeclaration") {
        for (const d of s.declarations) {
          const said = this.lookup(d);
          if (typeof said === "string") {
            flush();
            out.push(...at([said], s));
          } else if (said) {
            const names = namesIn(d.id).map((x) => `\`${x}\``);
            const helper = this.helper(d.init);
            if (helper) {
              flush();
              out.push(...at([`Works out ${sentence(names, 6)} with \`${helper}()\`.`], s));
            } else {
              if (!worked.length) first = s;
              last = s;
              worked.push(...names);
            }
          }
        }
        continue;
      }
      const said = this.say(s, depth);
      if (said.length) flush();
      out.push(...at(said, s));
    }
    flush();
    return out.filter((s, i) => unmark(s) !== unmark(out[i - 1] ?? ""));
  }

  /** The first function of the project's own that a value is worked out with. */
  private helper(n: Node): string | undefined {
    let found: string | undefined;
    walk(n, (c) => {
      if (c.type !== "CallExpression" || c.callee.type !== "Identifier") return;
      const name = c.callee.name;
      if (
        !/^(require|parse(Int|Float)|String|Number|Boolean|Symbol|BigInt|is(NaN|Finite)|structuredClone|(en|de)codeURI\w*)$/.test(
          name,
        )
      )
        found ??= name;
    });
    return found;
  }

  /** A sentence for a variable worth its own step, true for one worth naming, or false to leave it out. */
  private lookup(d: Node): string | boolean {
    const init = d.init?.type === "AwaitExpression" ? d.init.argument : d.init;
    if (!init || elementIn(init) || this.held.has(d.id.name)) return false;
    const name = namesIn(d.id).map((x) => `\`${x}\``);
    if (!name.length || (/Literal$/.test(init.type) && init.type !== "TemplateLiteral"))
      return false;
    let web = false;
    walk(init, (n) => (web ||= n.type === "CallExpression" && !!this.address(n)));
    if (web) {
      let host = "";
      walk(init, (n) => (host ||= n.type === "CallExpression" ? (this.address(n) ?? "") : ""));
      return `Asks \`${host}\` for data.`;
    }
    if (init.type === "CallExpression") {
      const called = init.callee.name;
      if (/^use(State|Reducer)$/.test(called ?? init.callee.property?.name ?? ""))
        return `Remembers ${name[0]}, starting as ${init.arguments[0] ? this.code(init.arguments[0], 40) : "nothing"}.`;
      if (/^use[A-Z]/.test(called ?? "")) return `Gets ${sentence(name, 4)} from \`${called}\`.`;
      const method = init.callee.property?.name;
      const source = init.callee.object;
      const fn = init.arguments[0];
      const test =
        fn?.type === "ArrowFunctionExpression" && fn.body.type !== "BlockStatement"
          ? fn.body
          : undefined;
      if (source && test && method === "filter")
        return `Keeps the entries of ${this.code(source, 36)} where ${this.code(test, 90)}, as ${name[0]}.`;
      if (source && test && method === "find")
        return `Looks up ${name[0]} in ${this.code(source, 36)}, where ${this.code(test, 80)}.`;
      if (called && this.scope.has(called) && !this.local.has(called))
        return `Gets ${sentence(name, 4)} from ${this.code(init, 56)}.`;
    }
    // Sums are often the heart of a program, so they are shown in full.
    if (isSum(init) || (init.type === "ConditionalExpression" && init.end - init.start < 90))
      return `Works out ${name[0]} as ${this.code(init, 110)}.`;
    return true;
  }

  private say(s: Node, depth: number): string[] {
    switch (s.type) {
      case "ExpressionStatement":
        return this.expression(s.expression, depth);
      case "ReturnStatement": {
        if (!s.argument) return [];
        let jsx = false;
        walk(s.argument, (n) => (jsx ||= n.type === "JSXElement"));
        if (jsx) return [this.shown(s.argument)];
        if (depth) return [`Gives back ${this.code(s.argument, 50)}.`];
        const keys = objectKeys(s.argument);
        return [
          keys.length > 2
            ? `Gives back ${sentence(
                keys.map((k) => `\`${k}\``),
                7,
              )}.`
            : `Gives back ${this.code(s.argument)}.`,
        ];
      }
      case "IfStatement": {
        const test = inWords(this.unit.text.slice(s.test.start, s.test.end));
        const inside = (n: Node) => (n.type === "BlockStatement" ? n.body : [n]);
        const body = inside(s.consequent);
        const last = body.at(-1);
        const ends = last?.type === "ReturnStatement";
        const steps = this.steps(ends ? body.slice(0, -1) : body, depth + 1);
        if (ends)
          steps.push(
            ...at(
              [last.argument ? `Gives back ${this.code(last.argument, 60)}.` : "Stops there."],
              last,
            ),
          );
        const out = steps.length ? under(`If ${test}`, steps) : [];
        const otherwise = s.alternate
          ? this.steps(inside(s.alternate), depth + (s.alternate.type === "IfStatement" ? 0 : 1))
          : [];
        if (!otherwise.length) return out;
        if (s.alternate.type === "IfStatement" && steps.length)
          return [
            ...out,
            `Otherwise, ${otherwise[0]![0]!.toLowerCase()}${otherwise[0]!.slice(1)}`,
            ...otherwise.slice(1),
          ];
        return [...out, ...under(steps.length ? "Otherwise" : `Unless ${test}`, otherwise)];
      }
      case "ForOfStatement":
      case "ForInStatement":
      case "ForStatement":
      case "WhileStatement": {
        const inner = this.steps(
          s.body.type === "BlockStatement" ? s.body.body : [s.body],
          depth + 1,
        );
        const over =
          s.right && s.left.declarations
            ? `For each \`${namesIn(s.left.declarations[0].id).join(", ")}\` in ${this.code(s.right, 40)}`
            : s.type === "ForStatement" && s.init?.declarations && s.test
              ? `For each \`${namesIn(s.init.declarations[0].id)[0]}\` while ${this.code(s.test, 40)}`
              : `Again and again while ${s.test ? this.code(s.test, 40) : "it runs"}`;
        return inner.length ? under(over, inner) : [];
      }
      case "TryStatement": {
        const failed = s.handler ? this.steps(s.handler.body.body, depth + 1) : [];
        return [
          ...this.steps(s.block.body, depth),
          ...(!s.handler
            ? []
            : failed.length
              ? under("If that fails", failed)
              : ["If that fails, carries on without an error."]),
        ];
      }
      case "ThrowStatement":
        return [`Stops with an error: ${this.code(s.argument, 60)}.`];
      case "SwitchStatement":
        return [
          `Chooses what to do from ${this.code(s.discriminant, 40)}: ${sentence(
            s.cases.filter((c: Node) => c.test).map((c: Node) => this.code(c.test, 24)),
            6,
          )}.`,
        ];
      case "BlockStatement":
        return this.steps(s.body, depth);
      case "FunctionDeclaration": {
        const inner = this.steps(s.body.body, depth + 1);
        return inner.length ? under(`Has a helper of its own, \`${s.id.name}\``, inner) : [];
      }
      default:
        return [];
    }
  }

  private expression(e: Node, depth: number): string[] {
    if (e.type === "AwaitExpression") return this.expression(e.argument, depth);
    if (e.type === "LogicalExpression" && e.operator === "&&") {
      const inner = this.expression(e.right, depth + 1);
      return inner.length
        ? under(`If ${inWords(this.unit.text.slice(e.left.start, e.left.end))}`, inner)
        : [];
    }
    if (e.type === "UpdateExpression")
      return [
        `${e.operator === "++" ? "Adds one to" : "Takes one from"} ${this.code(e.argument, 40)}.`,
      ];
    if (e.type === "AssignmentExpression") {
      const { left, right } = e;
      const property = left.property?.name;
      const id = left.object && this.elementOf(left.object);
      if (
        /^(textContent|innerText|innerHTML|value|src|href)$/.test(property ?? "") &&
        (id || /inner|textContent/.test(property))
      ) {
        if (!id) return [];
        const list =
          property === "innerHTML" &&
          /\.map\s*\(/.test(this.unit.text.slice(right.start, right.end));
        if (/Literal$/.test(right.type) && !right.value && right.type === "StringLiteral")
          return [`Clears ${this.place(id)}.`];
        const from = list && right.type === "CallExpression" ? rootOf(right) : undefined;
        return [
          list
            ? `Draws a list in ${this.place(id)}${from ? `, one item for each of \`${from}\`` : ""}.`
            : property === "innerHTML"
              ? `Draws the contents of ${this.place(id)}.`
              : `Puts ${right.type !== "TemplateLiteral" && right.end - right.start < 44 ? this.code(right, 44) : "new text"} in ${this.place(id)}.`,
        ];
      }
      if (
        /^(className|style|disabled|cssText)$/.test(property ?? "") ||
        left.object?.property?.name === "style"
      )
        return [];
      if (/^(ctx|context|canvas)$/.test(left.object?.name ?? ""))
        return ["Draws a picture on a canvas."];
      if (
        e.operator === "=" &&
        right.type === "CallExpression" &&
        right.callee.name === "setTimeout"
      )
        return this.later(right, depth);
      if (e.operator === "=") return [`Sets ${this.code(left, 40)} to ${this.code(right, 56)}.`];
      return [
        e.operator === "+="
          ? `Adds ${this.code(right, 60)} to ${this.code(left, 30)}.`
          : `Changes ${this.code(left, 30)} with \`${e.operator}\` ${this.code(right, 50)}.`,
      ];
    }
    if (e.type !== "CallExpression" && e.type !== "OptionalCallExpression") return [];
    const name = e.callee.property?.name ?? e.callee.name;
    if (/^(then|catch|finally)$/.test(name) && e.callee.object?.type === "CallExpression") {
      const fn = e.arguments[0];
      const after = fn?.body
        ? this.steps(
            fn.body.type === "BlockStatement"
              ? fn.body.body
              : [{ type: "ExpressionStatement", expression: fn.body }],
            depth + 1,
          )
        : [];
      const lead =
        name === "then" ? "When that is done" : name === "catch" ? "If that fails" : "Either way";
      return [
        ...this.expression(e.callee.object, depth),
        ...(after.length ? under(lead, after) : []),
      ];
    }
    if (/^(ctx|context)$/.test(e.callee.object?.name ?? ""))
      return ["Draws a picture on a canvas."];
    if (name === "writeText")
      return [
        `Copies ${e.arguments[0] ? this.code(e.arguments[0], 40) : "text"} to the clipboard.`,
      ];
    if (name === "scrollTo") return ["Scrolls the page."];
    if (this.setters.has(name))
      return [
        `Changes \`${this.setters.get(name)}\` to ${e.arguments[0] ? this.code(e.arguments[0], 50) : "nothing"}.`,
      ];
    if (this.scope.has(e.callee.name) && !this.local.has(e.callee.name))
      return [`Runs ${this.code(e, 60)}.`];
    if (e.callee.object?.type === "ThisExpression") return [`Runs ${this.code(e, 60)}.`];
    if (e.callee.object?.property?.name === "classList") {
      const id = this.elementOf(e.callee.object.object);
      if (!id || e.arguments[0]?.value !== "hidden") return [];
      const when = name === "toggle" && e.arguments[1];
      if (when)
        return [
          `Hides ${this.place(id)} if ${inWords(this.unit.text.slice(when.start, when.end))}, and shows it otherwise.`,
        ];
      return [
        `${name === "add" ? "Hides" : name === "remove" ? "Shows" : "Shows or hides"} ${this.place(id)}.`,
      ];
    }
    if (storageCall(e)) {
      const key = this.constant(e.arguments[0]);
      return [
        `${name === "setItem" ? "Saves to" : name === "getItem" ? "Reads" : "Clears"} browser storage${key ? ` under \`${key}\`` : ""}.`,
      ];
    }
    const url = e.type === "CallExpression" && this.address(e);
    if (url) return [`Asks \`${url}\` for data.`];
    if (name === "addEventListener") {
      const id = this.elementOf(e.callee.object);
      const handler = e.arguments[1];
      const inner = /Function/.test(handler?.type)
        ? this.steps(
            handler.body.type === "BlockStatement"
              ? handler.body.body
              : [{ type: "ExpressionStatement", expression: handler.body }],
            depth + 1,
          )
        : handler
          ? [`Runs ${this.code(handler, 40)}.`]
          : [];
      return under(
        `On ${this.code(e.arguments[0], 20)}${id ? ` in ${this.place(id)}` : ""}`,
        inner.length ? inner : ["Runs a small function."],
      );
    }
    if (name === "forEach") {
      const fn = e.arguments[0];
      const inner = /Function/.test(fn?.type)
        ? this.steps(
            fn.body.type === "BlockStatement"
              ? fn.body.body
              : [{ type: "ExpressionStatement", expression: fn.body }],
            depth + 1,
          )
        : [];
      return inner.length
        ? under(
            `For each \`${fn.params.flatMap(namesIn)[0] ?? "item"}\` in ${this.code(e.callee.object, 40)}`,
            inner,
          )
        : [];
    }
    if (/^use(Layout)?Effect$/.test(name)) {
      const fn = e.arguments[0];
      const inner = fn?.body?.type === "BlockStatement" ? this.steps(fn.body.body, depth + 1) : [];
      const when =
        e.arguments[1]?.elements?.length === 0
          ? "Once, when it appears"
          : e.arguments[1]?.elements
            ? `Whenever ${sentence(
                e.arguments[1].elements.map((x: Node) => this.code(x, 24)),
                4,
              )} changes`
            : "After every update";
      return inner.length ? under(when, inner) : [];
    }
    if (name === "setTimeout") return this.later(e, depth);
    if (/^(preventDefault|stopPropagation)$/.test(name) || e.callee.object?.name === "console")
      return [];
    if (MUTATES.test(name)) {
      const root = rootOf(e.callee.object);
      if (root)
        return [
          `${/^(push|unshift|add|set)$/.test(name) ? "Adds to" : /^(pop|shift|splice|delete|clear)$/.test(name) ? "Removes from" : "Rearranges"} \`${root}\`.`,
        ];
    }
    if (
      /^(alert|confirm|prompt|open|click|print|toBlob|writeText|start|listen|render|send|json|redirect|next)$/.test(
        name,
      )
    )
      return [`Runs ${this.code(e, 60)}.`];
    return [];
  }

  private later(e: Node, depth: number) {
    const fn = e.arguments[0];
    const body = fn?.body;
    const inner = body
      ? this.steps(
          body.type === "BlockStatement"
            ? body.body
            : [{ type: "ExpressionStatement", expression: body }],
          depth + 1,
        )
      : [];
    return inner.length ? under("A moment later", inner) : [];
  }

  private elementOf(n: Node): string | undefined {
    return elementIn(n) ?? (n?.type === "Identifier" ? this.held.get(n.name) : undefined);
  }

  private shown(n: Node) {
    const seen: string[] = [];
    walk(n, (x) => {
      if (
        x.type === "JSXOpeningElement" &&
        /^[A-Z]/.test(x.name.name ?? "") &&
        !seen.includes(x.name.name)
      )
        seen.push(x.name.name);
    });
    return seen.length
      ? `Shows ${sentence(
          seen.map((s) => `\`${s}\``),
          6,
        )}.`
      : "Shows its own markup.";
  }
}

export const sentence = (items: string[], max: number) => {
  const all = [...new Set(items)];
  const shown = all.slice(0, max);
  if (all.length > max) return `${shown.join(", ")} and ${all.length - max} more`;
  return shown.length > 1
    ? `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`
    : (shown[0] ?? "");
};
/** Notes which lines of the file a step describes. */
const at = (steps: string[], from: Node, to: Node = from) =>
  from?.loc ? mark(steps, from.loc.start.line, to.loc.end.line) : steps;
const isSum = (n: Node): boolean =>
  (n.type === "BinaryExpression" &&
    (/^[*/%-]$|^\*\*$/.test(n.operator) || (n.operator === "+" && !textIn(n)))) ||
  (n.type === "CallExpression" &&
    n.callee.object?.name === "Math" &&
    n.arguments.some((a: Node) => a.type !== "SpreadElement"));
const textIn = (n: Node) => {
  let found = false;
  walk(n, (x) => (found ||= /^(StringLiteral|TemplateLiteral)$/.test(x.type)));
  return found;
};

const rootOf = (n: Node): string | undefined => {
  while (n && n.type !== "Identifier")
    n = n.object ?? n.callee ?? n.expression ?? (n.elements?.[0]?.argument || undefined);
  return n?.name;
};
const elementIn = (n: Node): string | undefined => {
  if (n?.type !== "CallExpression") return undefined;
  const name = n.callee.property?.name;
  const first = n.arguments[0];
  // `screen-${n}` stands for any of `screen-1`, `screen-2` and so on.
  const value =
    first?.type === "TemplateLiteral"
      ? first.quasis.map((q: Node) => q.value.raw).join("…")
      : first?.value;
  if (typeof value !== "string") return undefined;
  if (name === "getElementById") return value;
  if (/^querySelector(All)?$/.test(name ?? "") || n.callee.name === "$")
    return /^#([\w…-]+)$/.exec(value)?.[1];
  return undefined;
};
const objectKeys = (n: Node): string[] =>
  n?.type === "ObjectExpression"
    ? n.properties
        .map((p: Node) => p.key?.name ?? p.key?.value)
        .filter(Boolean)
        .map(String)
    : [];
const returned = (block: Node[], text: string) => {
  const last = block.filter((s) => s.type === "ReturnStatement" && s.argument).at(-1);
  if (!last) return undefined;
  const keys = objectKeys(last.argument);
  return keys.length
    ? `{ ${clip(keys.join(", "), 80)} }`
    : clip(text.slice(last.argument.start, last.argument.end).replace(/\s+/g, " "), 60);
};

/* ── The page ───────────────────────────────────────────────────────── */

const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;

interface Element {
  tag: string;
  attributes: string;
  from: number;
  to: number;
  note?: string;
  children: Element[];
}

function elementsOf(html: string): Element[] {
  const root: Element = { tag: "", attributes: "", from: 0, to: html.length, children: [] };
  const stack = [root];
  let note: string | undefined;
  const tags =
    /<!--([\s\S]*?)-->|<(script|style)\b[\s\S]*?<\/\2>|<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
  for (const m of html.matchAll(tags)) {
    if (m[1] !== undefined) note = m[1].replace(/[=\-–—*]{2,}/g, "").trim();
    else if (m[4] && m[3]) {
      const at = stack.findLastIndex((e) => e.tag === m[4]!.toLowerCase());
      if (at > 0) for (const e of stack.splice(at)) e.to = m.index + m[0].length;
    } else if (m[4]) {
      const element: Element = {
        tag: m[4].toLowerCase(),
        attributes: m[5]!,
        from: m.index,
        to: html.length,
        note,
        children: [],
      };
      note = undefined;
      stack.at(-1)!.children.push(element);
      if (!VOID.test(m[4]) && !m[5]!.endsWith("/")) stack.push(element);
      else element.to = m.index + m[0].length;
    }
  }
  return root.children;
}
const attribute = (e: Element, name: string) =>
  new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i")
    .exec(e.attributes)
    ?.slice(1)
    .find((v) => v !== undefined);
const words = (html: string) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\$\{[^}]*\}/g, "…")
    .replace(/\s+/g, " ")
    .trim();
const flat = (elements: Element[]): Element[] => elements.flatMap((e) => [e, ...flat(e.children)]);

function readPage(file: string, html: string, program: Program) {
  const line = (at: number) => html.slice(0, at).split("\n").length;
  const top = elementsOf(html);
  const body = flat(top).find((e) => e.tag === "body");
  let blocks =
    body?.children ?? top.filter((e) => !/^(html|head|meta|link|title|!doctype)$/.test(e.tag));
  const big = (e: Element) => e.to - e.from > 200;
  // Many pages wrap everything in one element.
  for (let i = 0; i < 4 && blocks.filter(big).length === 1; i++) {
    const inner = blocks.find(big)!.children;
    if (inner.filter(big).length < 1) break;
    blocks = inner;
  }
  const seen = new Set<string>();
  const regions: Region[] = blocks
    .filter((e) => big(e) || attribute(e, "id"))
    .filter((e) => e.children.length || attribute(e, "id"))
    .map((e) => {
      const source = html.slice(e.from, e.to);
      const inside = flat([e]);
      const heading = words(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(source)?.[1] ?? "");
      const id = attribute(e, "id");
      const note = e.note && e.note.length < 60 ? e.note : undefined;
      let label = calm(
        note || attribute(e, "aria-label") || (heading.length < 50 && heading) || id || e.tag,
      );
      if (seen.has(label)) label = `${label} (line ${line(e.from)})`;
      seen.add(label);
      return {
        id: `${file}@${line(e.from)}`,
        label,
        heading: heading && calm(heading) !== label ? clip(heading, 90) : undefined,
        from: line(e.from),
        to: line(e.to),
        elements: inside.map((x) => attribute(x, "id")).filter((x): x is string => !!x),
        actions: buttonsIn(source),
        aside: /^(header|nav|footer)$/.test(e.tag),
      };
    })
    .filter((r) => r.elements.length || r.heading || r.actions.length);
  if (regions.length < 2) return;
  program.regions.push(...regions);
  const part = emptyPart(
    file,
    "page",
    "page",
    regions[0]!.from,
    regions.at(-1)!.to,
    html.slice(blocks[0]!.from, blocks.at(-1)!.to),
  );
  program.parts.set(part.id, part);
}

/** "closeDrawer" reads better as "Close drawer". */
export const readable = (name: string) =>
  calm(
    name
      .replace(/[_-]+/g, " ")
      .replace(/([a-z\d])([A-Z])/g, (_, a: string, b: string) => `${a} ${b.toLowerCase()}`),
  );

/** "SCREEN 4: ROSTER" reads better as "Screen 4: roster". */
const calm = (text: string) => {
  const t = text.replace(/\s+/g, " ").replace(/[.:]$/, "").trim();
  const quiet = /[a-z]/.test(t.replace(/&[a-z]+;/g, "")) ? t : t.toLowerCase();
  return quiet.charAt(0).toUpperCase() + quiet.slice(1);
};

export interface Button {
  label: string;
  code: string;
  /** False for a plain box that happens to react to a click. */
  real: boolean;
}

/** Elements that run code when used, with the words a visitor would see. */
export function buttonsIn(html: string): Button[] {
  return flat(
    elementsOf(html.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, (m) => "…".padEnd(m.length, " "))),
  )
    .map((e) => {
      const code = ["onclick", "onsubmit", "onchange", "oninput", "onkeyup"]
        .map((n) => attribute(e, n))
        .find(Boolean);
      if (!code) return undefined;
      const source = html.slice(e.from, e.to);
      const title = /<(h[1-6]|strong|b)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(source)?.[2];
      const send =
        e.tag === "form" ? /<button\b[^>]*>([\s\S]*?)<\/button>/i.exec(source)?.[1] : undefined;
      const tidy = (text?: string) =>
        words(text ?? "")
          .replace(/^[…•\s]+|[…•\s]+$/g, "")
          .replace(/…(\s*…)+/g, "…");
      const label =
        [
          attribute(e, "aria-label"),
          attribute(e, "title"),
          send,
          title,
          e.tag === "select" ? "" : source,
        ]
          .map(tidy)
          .find((t) => /[a-z]{2}/i.test(t)) ?? "";
      const real = /^(button|a|form|select|input|textarea|label)$/.test(e.tag);
      return { label: clip(label, 44), code: code.replace(/\s+/g, " "), real };
    })
    .filter((b): b is Button => !!b);
}

function linkPage(
  units: Unit[],
  scopes: Map<string, Part>[],
  globals: Map<string, Part>,
  program: Program,
) {
  const add = (label: string, where: string, code: string, scope: Map<string, Part>) => {
    const call = [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].find(
      (m) => scope.get(m[1]!)?.kind === "function",
    );
    const target = call && scope.get(call[1]!);
    // An icon has no words of its own, so the function's name has to do.
    label ||= readable(target?.name ?? "");
    if (!target || program.actions.some((a) => a.label === label && a.runs === target.id)) return;
    program.actions.push({ label, where, runs: target.id, call: clip(code.trim(), 60) });
  };
  // The header repeats what the screens offer, so it comes after them.
  const regions = [...program.regions].sort((a, b) => Number(a.aside) - Number(b.aside));
  for (const region of regions) {
    const page = program.parts.get(`${region.id.split("@")[0]}#page`)!;
    for (const b of [...region.actions].sort((a, z) => Number(z.real) - Number(a.real))) {
      add(b.label, region.label, b.code, globals);
      for (const m of b.code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)) {
        const target = globals.get(m[1]!);
        if (target && !page.uses.includes(target.id)) page.uses.push(target.id);
      }
    }
  }
  units.forEach((unit, i) => {
    const scope = scopes[i]!;
    for (const [part, node] of unit.nodes)
      walk(node, (n) => {
        if (n.type === "TemplateLiteral") {
          const written = unit.text.slice(n.start + 1, n.end - 1);
          if (/\bon[a-z]+\s*=/.test(written))
            for (const b of buttonsIn(written))
              add(b.label, `drawn by ${part.name}`, b.code, scope);
        }
        if (
          n.type === "CallExpression" &&
          n.callee.property?.name === "addEventListener" &&
          n.arguments[1]
        ) {
          const id = elementIn(n.callee.object) ?? heldElement(unit.text, n.callee.object?.name);
          const event = n.arguments[0]?.value;
          const handler = n.arguments[1];
          const code =
            handler.type === "Identifier"
              ? `${handler.name}()`
              : unit.text.slice(handler.start, handler.end);
          if (event)
            add(
              id ? `${calm(event)} on ${id}` : `${calm(event)}`,
              regionOf(program, id) ?? baseName(unit.file),
              code,
              scope,
            );
        }
        if (n.type === "JSXOpeningElement") {
          const on = n.attributes.find((a: Node) => /^on(Click|Submit|Change)$/.test(a.name?.name));
          if (!on?.value?.expression) return;
          const from = unit.text.indexOf(`</`, n.end);
          const inner = words(
            unit.text.slice(n.end, from < 0 ? n.end : from).replace(/\{[^{}]*\}/g, "…"),
          );
          const label =
            n.attributes.find((a: Node) => a.name?.name === "aria-label")?.value?.value ||
            inner.replace(/^[…\s]+|[…\s]+$/g, "");
          const code = unit.text.slice(on.value.expression.start, on.value.expression.end);
          if (label)
            add(clip(label, 44), part.name, /^[\w$]+$/.test(code) ? `${code}()` : code, scope);
        }
      });
  });
}
const heldElement = (text: string, name?: string) =>
  name
    ? new RegExp(
        `\\b${name.replace(/\$/g, "\\$")}\\s*=\\s*document\\.(?:getElementById\\(\\s*|querySelector\\(\\s*["']#)["']?([\\w-]+)`,
      ).exec(text)?.[1]
    : undefined;
const regionOf = (program: Program, id?: string) =>
  program.regions.find((r) => id && r.elements.includes(id))?.label;
