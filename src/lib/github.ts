// Reads a public repository from the visitor's browser. No key or server is
// needed: two GitHub API calls list the files, and the files themselves come
// from raw.githubusercontent.com, which has no hourly limit.

import { analyze, findEntries, ignoreReason, rank } from "./analyze";
import {
  baseName,
  canFollow,
  dirName,
  importsOf,
  languageOf,
  resolveImport,
  type Project,
} from "./languages";
import { readJson } from "./json";
import type { FileCounts, RepoPilotAnalysis } from "./types";
import { parseRepoUrl } from "./repo-url";

const MAX_FILES = 70;
const MAX_BYTES = 200_000;
const MAX_MANIFESTS = 40;

export interface RepoMeta {
  owner: { login: string };
  name: string;
  default_branch: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  license: { spdx_id: string | null } | null;
}
export interface TreeFile {
  path: string;
  type: string;
  size?: number;
}

export type Stage = "find" | "list" | "manifests" | "read" | "map";
export type Report = (stage: Stage, counts: Partial<FileCounts>) => void;

async function api<T>(path: string, signal: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`https://api.github.com/${path}`, {
      headers: { Accept: "application/vnd.github+json" },
      credentials: "omit",
      signal,
    });
  } catch {
    throw new Error("GitHub could not be reached. Check your connection and try again.");
  }
  if (response.status === 404)
    throw new Error(
      "No public repository was found at that address. Private repositories can't be read.",
    );
  if (response.status === 409) throw new Error("This repository is empty.");
  if (response.status === 403 || response.status === 429) {
    const reset = Number(response.headers.get("x-ratelimit-reset"));
    const minutes = reset ? Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60_000)) : 60;
    throw new Error(
      `GitHub's hourly limit for your network has been reached. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    );
  }
  if (!response.ok) throw new Error("GitHub returned an error. Try again in a moment.");
  return (await response.json()) as T;
}

export async function analyzeRepository(
  input: string,
  report: Report,
  signal: AbortSignal,
): Promise<RepoPilotAnalysis> {
  const parsed = parseRepoUrl(input);
  if (!parsed.ok) throw new Error(parsed.error);

  report("find", {});
  const meta = await api<RepoMeta>(`repos/${parsed.slug}`, signal);
  const slug = `${meta.owner.login}/${meta.name}`;

  report("list", {});
  const branch = meta.default_branch;
  const tree = await api<{ tree: TreeFile[]; truncated: boolean }>(
    `repos/${slug}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    signal,
  );
  const files = tree.tree.filter((f) => f.type === "blob");
  if (!files.length) throw new Error("This repository has no files.");
  const kept = files.filter((f) => !ignoreReason(f.path));
  const source = kept.filter((f) => languageOf(f.path));
  report("manifests", {
    total: files.length,
    ignored: files.length - kept.length,
    source: source.length,
  });

  const size = new Map(files.map((f) => [f.path, f.size ?? 0]));
  const contents = new Map<string, string>();
  const failed = new Set<string>();
  async function read(paths: string[]) {
    const queue = paths.filter(
      (p) => !contents.has(p) && !failed.has(p) && (size.get(p) ?? 0) <= MAX_BYTES,
    );
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
          try {
            const url = `https://raw.githubusercontent.com/${slug}/${encodeURIComponent(branch)}/${path.split("/").map(encodeURIComponent).join("/")}`;
            const response = await fetch(url, { credentials: "omit", signal });
            if (!response.ok) throw new Error(String(response.status));
            contents.set(path, await response.text());
          } catch {
            if (signal.aborted) throw new Error("The analysis was stopped.");
            failed.add(path);
          }
        }
      }),
    );
  }

  // The README and the files that describe each package.
  const depth = (p: string) => p.split("/").length;
  const readme = files
    .filter((f) => /^readme(\.(md|rst|txt|markdown|adoc))?$/i.test(baseName(f.path)))
    .sort((a, b) => depth(a.path) - depth(b.path))[0]?.path;
  const manifests = kept
    .filter((f) =>
      /^(package\.json|pyproject\.toml|setup\.cfg|setup\.py|requirements\.txt|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|composer\.json|Gemfile)$/.test(
        baseName(f.path),
      ),
    )
    .map((f) => f.path)
    .sort((a, b) => depth(a) - depth(b))
    .slice(0, MAX_MANIFESTS);
  await read([...(readme ? [readme] : []), ...manifests]);

  const project: Project = { paths: new Set(kept.map((f) => f.path)), packages: new Map() };
  for (const path of manifests) {
    const text = contents.get(path);
    if (!text) continue;
    if (baseName(path) === "package.json") {
      const name = readJson(text)?.["name"];
      if (typeof name === "string") project.packages.set(name, dirName(path));
    } else if (path === "go.mod") {
      project.goModule = /^module\s+(\S+)/m.exec(text)?.[1];
    }
  }

  // Start at the entry points and follow imports outwards, a layer at a time.
  const entries = findEntries(
    source.map((f) => f.path),
    contents,
    project,
  );
  const ranked = source
    .map((f) => f.path)
    .sort((a, b) => rank(b) - rank(a) || (size.get(b) ?? 0) - (size.get(a) ?? 0));
  let layer = entries.map((e) => e.path);
  const wanted = new Set<string>();
  while (wanted.size < MAX_FILES) {
    const room = MAX_FILES - wanted.size;
    layer = layer.filter((p) => !wanted.has(p)).slice(0, room);
    // When the imports run out, continue with the most promising unread file.
    if (!layer.length) layer = ranked.filter((p) => !wanted.has(p)).slice(0, Math.min(6, room));
    if (!layer.length) break;
    layer.forEach((p) => wanted.add(p));
    await read(layer);
    report("read", { read: contents.size });
    const next = new Set<string>();
    for (const path of layer)
      if (canFollow(path))
        for (const ref of importsOf(path, contents.get(path) ?? ""))
          resolveImport(path, ref, project).forEach((p) => next.add(p));
    layer = [...next].sort((a, b) => rank(b) - rank(a));
  }

  report("map", { read: contents.size });
  const analysis = analyze({
    meta,
    files,
    contents,
    project,
    entries,
    readme,
    manifests,
    truncated: tree.truncated,
    failed: failed.size,
  });
  report("map", analysis.counts);
  return analysis;
}
