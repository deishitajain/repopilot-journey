import { vi } from "vitest";
import { analyzeRepository } from "@/lib/github";
import type { RepoPilotAnalysis, TraceStep } from "@/lib/types";

/** Makes a guide to a small project held in memory, with GitHub played by `fetch`. */
export async function guideTo(files: Record<string, string>): Promise<RepoPilotAnalysis> {
  vi.stubGlobal("fetch", async (address: string | URL | Request) => {
    const url = decodeURIComponent(String(address));
    const reply = (body: unknown) =>
      new Response(typeof body === "string" ? body : JSON.stringify(body));
    if (url.includes("/git/trees/"))
      return reply({
        truncated: false,
        tree: Object.entries(files).map(([path, text]) => ({
          path,
          type: "blob",
          size: text.length,
        })),
      });
    const raw = /githubusercontent\.com\/[^/]+\/[^/]+\/main\/(.+)$/.exec(url)?.[1];
    if (raw) return raw in files ? reply(files[raw]) : new Response("", { status: 404 });
    return reply({
      owner: { login: "someone" },
      name: "project",
      default_branch: "main",
      description: null,
      stargazers_count: 0,
      language: null,
      license: null,
    });
  });
  try {
    return await analyzeRepository(
      "https://github.com/someone/project",
      () => {},
      new AbortController().signal,
    );
  } finally {
    vi.unstubAllGlobals();
  }
}

/** Steps as indented lines, which are easy to compare. */
export const lines = (steps: TraceStep[], depth = 0): string[] =>
  steps.flatMap((s) => ["  ".repeat(depth) + s.text, ...lines(s.steps, depth + 1)]);
