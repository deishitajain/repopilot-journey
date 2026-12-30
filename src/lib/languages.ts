// What RepoPilot knows about each language: which files are source files, what
// they import, what they export, and which file an import points at.

export type Language = "js" | "python" | "go" | "rust" | "java" | "html" | "style" | "other";

const EXTENSIONS: Record<string, [Language, string]> = {
  ts: ["js", "TypeScript"],
  tsx: ["js", "TypeScript"],
  mts: ["js", "TypeScript"],
  cts: ["js", "TypeScript"],
  js: ["js", "JavaScript"],
  jsx: ["js", "JavaScript"],
  mjs: ["js", "JavaScript"],
  cjs: ["js", "JavaScript"],
  vue: ["js", "Vue"],
  svelte: ["js", "Svelte"],
  astro: ["js", "Astro"],
  py: ["python", "Python"],
  go: ["go", "Go"],
  rs: ["rust", "Rust"],
  java: ["java", "Java"],
  kt: ["java", "Kotlin"],
  scala: ["java", "Scala"],
  rb: ["other", "Ruby"],
  php: ["other", "PHP"],
  cs: ["other", "C#"],
  swift: ["other", "Swift"],
  dart: ["other", "Dart"],
  c: ["other", "C"],
  h: ["other", "C"],
  cc: ["other", "C++"],
  cpp: ["other", "C++"],
  hpp: ["other", "C++"],
  ino: ["other", "C++"],
  ex: ["other", "Elixir"],
  exs: ["other", "Elixir"],
  lua: ["other", "Lua"],
  sh: ["other", "Shell"],
  zig: ["other", "Zig"],
  html: ["html", "HTML"],
  htm: ["html", "HTML"],
  css: ["style", "CSS"],
  sql: ["other", "SQL"],
  ipynb: ["python", "Jupyter Notebook"],
};

export const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
export const dirName = (path: string) =>
  path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
const extension = (path: string) => baseName(path).split(".").pop()!.toLowerCase();

const lookup = (path: string) => {
  const ext = extension(path);
  return baseName(path).includes(".") && Object.hasOwn(EXTENSIONS, ext)
    ? EXTENSIONS[ext]
    : undefined;
};
export const languageOf = (path: string): Language | undefined => lookup(path)?.[0];
export const languageName = (path: string): string | undefined => lookup(path)?.[1];
/** Languages whose imports RepoPilot can follow. */
export const canFollow = (path: string) =>
  !["other", "style", undefined].includes(languageOf(path));

function all(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)]
    .map((m) => m.slice(1).find((g) => g !== undefined) ?? "")
    .filter(Boolean);
}
const unique = <T>(items: T[]) => [...new Set(items)];

/** Comments can hold example imports, so they are removed before looking for real ones. */
function withoutComments(language: Language, text: string) {
  if (language === "python")
    return text.replace(/("""|''')[\s\S]*?\1/g, "").replace(/^\s*#.*$/gm, "");
  return text.replace(/^\s*\/\*[\s\S]*?\*\//gm, "").replace(/^\s*\/\/.*$/gm, "");
}

export interface ImportRef {
  spec: string;
  names: string[];
}

const namesIn = (list: string) =>
  list
    .split(",")
    .map((part) =>
      part
        .replace(/\btype\b/, "")
        .trim()
        .split(/\s+as\s+|\s*:\s*/)[0]!
        .trim(),
    )
    .filter((name) => /^[A-Za-z_$][\w$]*$/.test(name));

export function importsOf(path: string, source: string): ImportRef[] {
  const language = languageOf(path);
  if (!language) return [];
  const text = withoutComments(language, source);
  const refs: ImportRef[] = [];
  if (language === "js") {
    for (const m of text.matchAll(
      /\b(?:import|export)\s+(?:type\s+)?([\w$*\s{},]*?)\s*from\s*["']([^"'\n]+)["']/g,
    )) {
      const braces = /\{([\s\S]*)\}/.exec(m[1]!)?.[1] ?? "";
      const main = /^\s*([A-Za-z_$][\w$]*)/.exec(m[1]!)?.[1];
      refs.push({ spec: m[2]!, names: [...namesIn(braces), ...(main ? [main] : [])] });
    }
    for (const m of text.matchAll(
      /(?:(?:const|let|var)\s+(?:\{([^}]*)\}|([\w$]+))\s*=\s*)?\brequire\(\s*["']([^"'\n]+)["']\s*\)/g,
    ))
      refs.push({ spec: m[3]!, names: m[1] ? namesIn(m[1]) : m[2] ? [m[2]] : [] });
    for (const spec of all(text, /\bimport\s*\(\s*["']([^"'\n]+)["']/g))
      refs.push({ spec, names: [] });
    for (const spec of all(text, /^\s*import\s+["']([^"'\n]+)["']/gm))
      refs.push({ spec, names: [] });
  } else if (language === "python") {
    for (const m of text.matchAll(
      /^[ \t]*from[ \t]+(\.*[\w.]*)[ \t]+import[ \t]+(?:\(([^)]*)\)|([^\n#]+))/gm,
    ))
      refs.push({ spec: m[1]!, names: namesIn(m[2] ?? m[3] ?? "") });
    for (const m of text.matchAll(/^[ \t]*import[ \t]+([\w., \t]+)/gm))
      for (const part of m[1]!.split(","))
        refs.push({ spec: part.trim().split(/\s+/)[0]!, names: [] });
  } else if (language === "go") {
    for (const m of text.matchAll(/^import\s*(?:\(([\s\S]*?)\)|(?:[\w.]+\s+)?"([^"]+)")/gm))
      for (const spec of m[2] ? [m[2]] : all(m[1] ?? "", /"([^"]+)"/g))
        refs.push({ spec, names: [] });
  } else if (language === "rust") {
    for (const spec of all(text, /^\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*;/gm))
      refs.push({ spec: `mod ${spec}`, names: [] });
    for (const m of text.matchAll(
      /^\s*(?:pub(?:\([^)]*\))?\s+)?use\s+([\w:]+?)(?:::\{([\s\S]*?)\})?\s*(?:as\s+\w+\s*)?;/gm,
    )) {
      const tail = m[1]!.split("::").pop()!;
      refs.push({ spec: m[1]!, names: m[2] ? namesIn(m[2]) : /^[A-Z]/.test(tail) ? [tail] : [] });
    }
  } else if (language === "html") {
    for (const spec of all(source, /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi))
      refs.push({ spec, names: [] });
    for (const spec of all(source, /<link\b[^>]*\bhref\s*=\s*["']([^"']+\.css)["']/gi))
      refs.push({ spec, names: [] });
    for (const spec of all(source, /<a\b[^>]*\bhref\s*=\s*["']([^"':#?]+\.html?)["'#?]/gi))
      refs.push({ spec, names: [] });
  } else if (language === "java") {
    for (const spec of all(text, /^\s*import\s+(?:static\s+)?([\w.]+)\s*;?\s*$/gm))
      refs.push({ spec, names: [spec.split(".").pop()!] });
  }
  return refs;
}

export function exportsOf(path: string, source: string): string[] {
  const language = languageOf(path);
  if (!language) return [];
  const text = withoutComments(language, source);
  let names: string[] = [];
  if (language === "js") {
    names = all(
      text,
      /^export\s+(?:default\s+)?(?:declare\s+)?(?:async\s+)?(?:abstract\s+)?(?:function\*?|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm,
    );
    for (const list of all(text, /^export\s+(?:type\s+)?\{([^}]*)\}/gm))
      names.push(
        ...list
          .split(",")
          .map((p) =>
            p
              .trim()
              .split(/\s+as\s+/)
              .pop()!
              .replace(/^type\s+/, ""),
          )
          .filter((n) => /^[\w$]+$/.test(n) && n !== "default"),
      );
    names.push(
      ...all(text, /^(?:const|let|var)\s+([\w$]+)\s*=\s*(?:exports\s*=\s*)?module\.exports\s*=/gm),
    );
    names.push(...all(text, /^(?:module\.)?exports\.([A-Za-z_$][\w$]*)\s*=/gm));
    names.push(
      ...all(text, /^(?:exports\s*=\s*)?module\.exports\s*=\s*([A-Za-z_$][\w$]*)\s*;?\s*$/gm),
    );
  } else if (language === "python") {
    names = all(text, /^(?:async\s+)?(?:def|class)\s+([A-Za-z]\w*)/gm);
  } else if (language === "go") {
    names = all(text, /^(?:func|type|var|const)\s+([A-Z]\w*)/gm);
  } else if (language === "rust") {
    names = all(
      text,
      /^pub(?:\([^)]*\))?\s+(?:async\s+)?(?:unsafe\s+)?(?:fn|struct|enum|trait|type|const|static)\s+(\w+)/gm,
    );
  } else if (language === "java") {
    names = all(text, /\b(?:class|interface|enum|record|object)\s+([A-Z]\w*)/g);
  } else if (language === "other") {
    names = all(text, /^\s*(?:public\s+)?(?:class|module|def|function|func)\s+([A-Za-z]\w*)/gm);
  }
  return unique(names.filter((n) => n !== "from"));
}

const LEGAL =
  /copyright|licen[cs]e|all rights reserved|eslint|prettier|@ts-|use strict|coding[:=]|spdx|generated/i;

/** The comment that opens a file, when it explains something. */
export function openingComment(path: string, source: string): string | undefined {
  const language = languageOf(path);
  const text = source.replace(/^\uFEFF?(#!.*\n)?/, "").slice(0, 6000);
  const found: string[] = [];
  if (language === "python") {
    const doc = /^(?:\s*#.*\n)*\s*[rR]?("""|''')([\s\S]*?)\1/.exec(text);
    if (doc) found.push(doc[2]!);
  } else {
    let rest = text;
    // Several comments can come first, and the first is often only the licence.
    for (let i = 0; i < 4; i++) {
      const block =
        /^\s*(?:["']use \w+["'];?\s*)?(?:\/\*\*?([\s\S]*?)\*\/|((?:[ \t]*\/\/[^\n]*\n)+)|<!--([\s\S]*?)-->)/.exec(
          rest,
        );
      if (!block) break;
      found.push(block[1] ?? block[2] ?? block[3] ?? "");
      rest = rest.slice(block[0].length);
    }
  }
  for (const raw of found) {
    const clean = tidyComment(raw);
    if (clean && !LEGAL.test(clean)) return clean;
  }
  return undefined;
}

function tidyComment(raw: string): string | undefined {
  const lines = raw.split("\n").map((l) => l.replace(/^\s*(?:\/\/[/!]?|\*|#)?\s?/, "").trimEnd());
  const paragraph: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (/^@(?!fileoverview|description)/.test(t)) break;
    if (!t) {
      if (paragraph.length) break;
      continue;
    }
    if (/^[-=*_#~]{3,}$/.test(t)) continue;
    paragraph.push(t.replace(/^@(fileoverview|description)\s*/, ""));
  }
  const text = paragraph
    .join(" ")
    .replace(/\{@\w+\s+([^}]*)\}/g, "$1")
    .replace(/<\/?[a-z]+\d?\b[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.split(" ").length < 4 || /[{};]\s*$/.test(text)) return undefined;
  return text.length > 320 ? `${text.slice(0, 317).replace(/\s+\S*$/, "")}…` : text;
}

/** The comment directly above the place where a name is defined. */
export function commentFor(path: string, source: string, name: string): string | undefined {
  const safe = name.replace(/[$]/g, "\\$&");
  const define = new RegExp(
    `^[^\\n]*\\b(?:function\\*?|class|const|let|var|interface|type|enum|def|func|fn|struct|trait)\\s+(?:\\([^)]*\\)\\s*)?${safe}\\b`,
    "m",
  ).exec(source);
  if (!define) return undefined;
  if (languageOf(path) === "python") {
    const doc = /^[^\n]*(?:\([\s\S]*?\))?[^\n]*:\s*\n\s*[rR]?("""|''')([\s\S]*?)\1/.exec(
      source.slice(define.index, define.index + 3000),
    );
    return doc ? tidyComment(doc[2]!) : undefined;
  }
  const before = source.slice(Math.max(0, define.index - 2500), define.index);
  const block =
    /\/\*\*?((?:(?!\*\/)[\s\S])*)\*\/\s*$/.exec(before)?.[1] ??
    /((?:^[ \t]*\/\/[^\n]*\n)+)$/m.exec(before)?.[1];
  const text = block && tidyComment(block);
  return text && !LEGAL.test(text) ? text : undefined;
}

export interface Project {
  paths: Set<string>;
  /** Package name to folder, for repositories that hold several packages. */
  packages: Map<string, string>;
  goModule?: string;
}

const JS_ENDINGS = [
  "",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".mts",
  ".vue",
  ".svelte",
  "/index.ts",
  "/index.tsx",
  "/index.js",
  "/index.jsx",
  "/index.mjs",
];

export function join(base: string, relative: string): string {
  const out = base ? base.split("/") : [];
  for (const part of relative.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
}

export function resolveFile(base: string, project: Project): string | undefined {
  for (const end of JS_ENDINGS)
    if (languageOf(base + end) && project.paths.has(base + end)) return base + end;
  // TypeScript projects often write ".js" for a file that is ".ts" on disk.
  const bare = base.replace(/\.(m|c)?jsx?$/, "");
  if (bare !== base)
    for (const end of [".ts", ".tsx", ".mts"]) if (project.paths.has(bare + end)) return bare + end;
  return undefined;
}

/** The files inside this repository that an import refers to. An empty list means it is an outside package. */
export function resolveImport(from: string, ref: ImportRef, project: Project): string[] {
  const language = languageOf(from);
  const { paths } = project;
  const one = (path: string | undefined) => (path && path !== from ? [path] : []);
  const { spec } = ref;

  if (language === "html") {
    if (/^([a-z]+:)?\/\//i.test(spec)) return [];
    const clean = spec.replace(/[?#].*$/, "");
    const near = join(dirName(from), clean);
    return one([near, join("", clean), join("public", clean)].find((p) => paths.has(p)));
  }

  if (language === "js") {
    const clean = spec.replace(/[?#].*$/, "");
    if (clean.startsWith(".")) return one(resolveFile(join(dirName(from), clean), project));
    const alias = /^(?:@|~|\$lib|#)\/(.*)$/.exec(clean);
    if (alias) {
      // Try the nearest folder first, so aliases work inside a monorepo too.
      for (let dir = dirName(from); ; dir = dirName(dir)) {
        for (const root of ["src", "app", "lib", "src/lib", ""]) {
          const hit = resolveFile(join(dir, `${root}/${alias[1]}`), project);
          if (hit) return one(hit);
        }
        if (!dir) return [];
      }
    }
    const parts = clean.split("/");
    const name = clean.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]!;
    const folder = project.packages.get(name);
    if (folder === undefined) return [];
    const rest = clean.slice(name.length + 1);
    const tries = rest
      ? [rest, `src/${rest}`]
      : ["src/index", "index", "src/main", "lib/index", `src/${baseName(folder)}`];
    for (const t of tries) {
      const hit = resolveFile(join(folder, t), project);
      if (hit) return one(hit);
    }
    return [];
  }

  if (language === "python") {
    const dots = /^\.*/.exec(spec)![0].length;
    const parts = spec.slice(dots).split(".").filter(Boolean);
    const roots: string[] = [];
    if (dots) {
      let dir = dirName(from);
      for (let i = 1; i < dots; i++) dir = dirName(dir);
      roots.push(dir);
    } else {
      for (let dir = dirName(from); ; dir = dirName(dir)) {
        roots.push(dir, join(dir, "src"));
        if (!dir) break;
      }
    }
    const find = (root: string, segments: string[]) => {
      const base = join(root, segments.join("/"));
      return [`${base}.py`, join(base, "__init__.py")].find((p) => paths.has(p));
    };
    for (const root of roots) {
      // "from package import module" names files, so look for those first.
      const inner = ref.names
        .map((n) => find(root, [...parts, n]))
        .filter((p): p is string => !!p && p !== from);
      if (inner.length) return unique(inner);
      const hit = parts.length ? find(root, parts) : undefined;
      if (hit) return one(hit);
    }
    return [];
  }

  if (language === "go") {
    const root = project.goModule;
    if (!root || (spec !== root && !spec.startsWith(`${root}/`))) return [];
    const dir = spec.slice(root.length + 1);
    const inside = [...paths].filter((p) => p.endsWith(".go") && dirName(p) === dir);
    return one(inside.find((p) => baseName(p) === `${baseName(dir)}.go`) ?? inside[0]);
  }

  if (language === "rust") {
    const here = ["mod.rs", "lib.rs", "main.rs"].includes(baseName(from))
      ? dirName(from)
      : from.replace(/\.rs$/, "");
    const find = (dir: string, name: string) =>
      [join(dir, `${name}.rs`), join(dir, `${name}/mod.rs`)].find((p) => paths.has(p));
    if (spec.startsWith("mod ")) return one(find(here, spec.slice(4)));
    const parts = spec.split("::");
    let dir: string | undefined;
    if (parts[0] === "crate") dir = /^(.*?\bsrc)(\/|$)/.exec(from)?.[1];
    else if (parts[0] === "super") dir = dirName(here);
    else if (parts[0] === "self") dir = here;
    if (dir === undefined) return [];
    let hit: string | undefined;
    for (const part of parts.slice(1)) {
      const next = find(dir, part);
      if (!next) break;
      hit = next;
      dir = join(dir, part);
    }
    return one(hit);
  }

  if (language === "java") {
    const end = `/${spec.replace(/\./g, "/")}`;
    for (const ext of [".java", ".kt", ".scala"]) {
      const hit = [...paths].find((p) => `/${p}`.endsWith(end + ext));
      if (hit) return one(hit);
    }
  }
  return [];
}
