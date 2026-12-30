// Finds the web addresses that a server answers, and the code behind each one.
// Flask, FastAPI, Django, Express, Spring, Go and Axum each write this their own way.

import { dirName, importsOf, languageOf, resolveImport, type Project } from "./languages";
import type { Part, Program } from "./parts";
import { commas, quoted } from "./phrases";

export interface Address {
  file: string;
  method: string;
  path: string;
  /** The piece of code that answers. */
  runs: string;
}

const METHODS = /^(get|post|put|delete|patch|all|head|options)$/i;

const tidy = (path: string) => `/${path}`.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1");

/** What a visitor did, in words. */
export function wordsFor(method: string, path: string): string {
  const m = method.toUpperCase();
  if (m === "GET+POST") return `Someone opens ${path}, or sends its form`;
  if (m === "POST") return `Someone sends data to ${path}`;
  if (m === "PUT" || m === "PATCH") return `Someone changes ${path}`;
  if (m === "DELETE") return `Someone deletes ${path}`;
  return `Someone opens ${path}`;
}

export function findAddresses(contents: Map<string, string>, program: Program): Address[] {
  const project: Project = { paths: new Set(contents.keys()), packages: new Map() };
  const parts = [...program.parts.values()];
  const found: Address[] = [...program.addresses];

  /** The file that a name in this file comes from. */
  const cameFrom = (file: string, name: string): string | undefined => {
    const text = contents.get(file) ?? "";
    const real = new RegExp(`\\b(\\w+)\\s+as\\s+${name}\\b`).exec(text)?.[1] ?? name;
    for (const ref of importsOf(file, text))
      if (
        ref.names.includes(name) ||
        ref.names.includes(real) ||
        ref.spec.split(/[./]/).pop() === name
      ) {
        const hits = resolveImport(file, ref, project);
        const hit =
          hits.find((h) => h.split("/").some((p) => p.replace(/\.\w+$/, "") === real)) ?? hits[0];
        if (hit) return hit;
      }
    return undefined;
  };
  /** The piece that `users.list` or `listUsers` refers to. */
  const behind = (file: string, handler: string): Part | undefined => {
    const words = handler.split(/\.|::/);
    const name = words.pop()!;
    const from = cameFrom(file, words[0] ?? name) ?? (words.length ? undefined : file);
    const named = parts.filter((p) => p.name.split(".").pop() === name && p.kind !== "data");
    return (
      named.find((p) => p.file === from) ??
      named.find((p) => p.file === file) ??
      (named.length === 1 ? named[0] : undefined)
    );
  };

  /* Groups of addresses are often hung under a longer one somewhere else. */
  const under = new Map<string, { by: string; path: string }>();
  const hang = (by: string, name: string, path: string) => {
    const target = cameFrom(by, name.split(".")[0]!);
    if (target && target !== by && !under.has(target)) under.set(target, { by, path });
  };
  for (const [file, text] of contents) {
    const language = languageOf(file);
    if (language === "js")
      for (const m of text.matchAll(
        /\.use\(\s*(?:(["'`])(\/[^"'`]*)\1\s*,)?\s*([^;]*?)\)\s*(?:;|\n|$|(?=\.))/g,
      )) {
        const path = m[2] ?? "";
        const last = commas(m[3]!).at(-1) ?? "";
        const spec = /require\(\s*["']([^"']+)["']/.exec(last)?.[1];
        if (spec) {
          const [target] = resolveImport(file, { spec, names: [] }, project);
          if (target && !under.has(target)) under.set(target, { by: file, path });
        } else if (/^[\w$.]+$/.test(last)) hang(file, last, path);
      }
    if (language === "python")
      for (const m of text.matchAll(/\.(?:register_blueprint|include_router)\(([^)]*)\)/g)) {
        const args = commas(m[1]!);
        const path = args
          .map((a) => /^(?:url_)?prefix\s*=\s*(.+)$/.exec(a)?.[1])
          .map(quoted)
          .find(Boolean);
        if (args[0]) hang(file, args[0], path ?? "");
      }
  }
  const prefix = (file: string, depth = 0): string => {
    let at = under.get(file);
    if (!at && languageOf(file) === "python")
      // `routes.py` hangs its addresses on a group made by the folder's own file.
      at = importsOf(file, contents.get(file) ?? "")
        .flatMap((ref) => resolveImport(file, ref, project))
        .filter((t) => dirName(t) === dirName(file))
        .map((t) => under.get(t))
        .find(Boolean);
    return at && depth < 4 ? prefix(at.by, depth + 1) + at.path : "";
  };

  for (const p of parts) {
    if (p.kind !== "function") continue;
    for (const note of p.notes ?? []) {
      const m =
        /^@?(?:#\[)?(?:[\w.]+\.)?(route|get|post|put|delete|patch|api_route|(?:Get|Post|Put|Delete|Patch|Request)Mapping)\s*(?:\(([\s\S]*)\))?\]?$/.exec(
          note,
        );
      if (!m) continue;
      const args = commas(m[2] ?? "");
      const path =
        args
          .map((a) =>
            quoted(
              a.replace(/^(?:value|path)\s*=\s*/, "").replace(/^\{\s*(["'][^"']*["']).*$/, "$1"),
            ),
          )
          .find((a) => a !== undefined) ?? "";
      const listed = /methods\s*=\s*\[([^\]]*)\]/.exec(note)?.[1]?.toUpperCase() ?? "";
      const method = /Mapping$/.test(m[1]!)
        ? m[1] === "RequestMapping"
          ? (/RequestMethod\.(\w+)/.exec(note)?.[1] ?? "GET")
          : m[1]!.replace("Mapping", "")
        : METHODS.test(m[1]!)
          ? m[1]!
          : listed.includes("GET") && listed.includes("POST")
            ? "GET+POST"
            : (/\w+/.exec(listed)?.[0] ?? "GET");
      const owner = program.parts.get(`${p.file}#${p.name.split(".")[0]}`);
      const above =
        owner && owner !== p
          ? (owner.notes ?? [])
              .map(
                (n) =>
                  /^@RequestMapping\(\s*(?:value\s*=\s*|path\s*=\s*)?\{?\s*("[^"]*")/.exec(n)?.[1],
              )
              .map(quoted)
              .find(Boolean)
          : undefined;
      // `APIRouter(prefix="/items")`
      const group = quoted(
        /APIRouter\([^)]*\bprefix\s*=\s*(["'][^"']*["'])/.exec(contents.get(p.file) ?? "")?.[1],
      );
      found.push({
        file: p.file,
        method,
        path: `${above ?? ""}/${group ?? ""}/${path}`,
        runs: p.id,
      });
    }
  }

  for (const [file, text] of contents) {
    const language = languageOf(file);
    const add = (method: string, path: string, handler: string) => {
      const part = behind(file, handler);
      if (part && !found.some((f) => f.runs === part.id && f.path === path && f.method === method))
        found.push({ file, method, path, runs: part.id });
    };
    if (language === "js") {
      for (const m of text.matchAll(
        /\b\w*(?:app|router|routes|server|api)\w*\s*\.(get|post|put|delete|patch)\(\s*(["'`])(\/?[^"'`\n]*)\2\s*,([^;]*?)\)\s*(?:;|\n|$)/gi,
      )) {
        const last = commas(m[4]!).at(-1) ?? "";
        if (/^[\w$.]+$/.test(last)) add(m[1]!, m[3]!, last);
      }
      for (const m of text.matchAll(
        /\.route\(\s*(["'`])(\/?[^"'`]*)\1\s*\)((?:\s*\.(?:get|post|put|delete|patch)\([^)]*\))+)/g,
      ))
        for (const h of m[3]!.matchAll(/\.(\w+)\(([^)]*)\)/g)) {
          const last = commas(h[2]!).at(-1) ?? "";
          if (/^[\w$.]+$/.test(last)) add(h[1]!, m[2]!, last);
        }
    } else if (language === "go") {
      for (const m of text.matchAll(
        /\.HandleFunc\(\s*"(?:([A-Z]+)\s+)?([^"]+)"\s*,\s*([\w.]+)\s*\)(?:\.Methods\("(\w+)")?/g,
      ))
        add(m[1] ?? m[4] ?? "GET", m[2]!, m[3]!);
      for (const m of text.matchAll(
        /\.(GET|POST|PUT|DELETE|PATCH|Get|Post|Put|Delete|Patch)\(\s*"(\/[^"]*)"\s*,([^\n]*)\)/g,
      )) {
        const last = commas(m[3]!).at(-1) ?? "";
        if (/^[\w.]+$/.test(last)) add(m[1]!, m[2]!, last);
      }
    } else if (language === "python" && /urls\.py$/.test(file)) {
      for (const m of text.matchAll(
        /\b(?:re_)?path\(\s*r?(["'])([^"']*)\1\s*,\s*([\w.]+?)(\.as_view\([^)]*\))?\s*[,)]/g,
      )) {
        const part = behind(file, m[3]!);
        if (!part) continue;
        const methods = m[4]
          ? parts.filter(
              (p) => p.file === part.file && new RegExp(`^${part.name}\\.(get|post)$`).test(p.name),
            )
          : [part];
        for (const p of methods)
          found.push({
            file,
            method: p.name.endsWith(".post") ? "POST" : "GET",
            path: m[2]!,
            runs: p.id,
          });
      }
    } else if (language === "rust")
      for (const m of text.matchAll(
        /\.route\(\s*"([^"]+)"\s*,\s*((?:\.?(?:get|post|put|delete|patch)\([\w:]+\))+)/g,
      ))
        for (const h of m[2]!.matchAll(/(\w+)\(([\w:]+)\)/g)) add(h[1]!, m[1]!, h[2]!);
  }

  const seen = new Set<string>();
  return found
    .map((f) => ({ ...f, path: tidy(`${prefix(f.file)}/${f.path}`) }))
    .filter((f) => {
      const key = `${f.method.toUpperCase()} ${f.path}`;
      return program.parts.has(f.runs) && !seen.has(key) && !!seen.add(key);
    });
}
