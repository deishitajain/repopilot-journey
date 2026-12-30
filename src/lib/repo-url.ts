// Strict validation/normalisation for user-supplied repository URLs.
// Treat the input as fully untrusted: it is rendered in the UI and will later be
// forwarded to an analysis webhook, so it must be constrained to an allow-list
// of hosts and a safe owner/repo shape (SSRF + injection hardening).

const ALLOWED_HOSTS = new Set(["github.com", "www.github.com"]);
const SEGMENT = /^[A-Za-z0-9._-]{1,100}$/;

/** The repository behind "Try an example" on the home page. */
export const EXAMPLE_REPO_URL = "https://github.com/pallets/click";

export const DEFAULT_REPO_URL = "https://github.com/facebook/react";

export type RepoUrlResult = { ok: true; url: string; slug: string } | { ok: false; error: string };

/** Validates and normalises a public GitHub repository URL. */
export function parseRepoUrl(input: string): RepoUrlResult {
  const raw = (input ?? "").trim();
  if (!raw) return { ok: false, error: "Enter a public GitHub repository URL." };
  if (raw.length > 300) return { ok: false, error: "That URL is too long." };
  if (/[\s<>"'`\\]/.test(raw)) return { ok: false, error: "That URL contains invalid characters." };

  const candidate = /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(raw) ? raw : `https://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: "That doesn't look like a valid URL." };
  }

  if (parsed.protocol !== "https:")
    return { ok: false, error: "Only https:// URLs are supported." };
  if (parsed.username || parsed.password)
    return { ok: false, error: "Credentials in URLs are not allowed." };
  if (parsed.port) return { ok: false, error: "Custom ports are not allowed." };
  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
    return { ok: false, error: "Only public github.com repositories are supported." };
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return { ok: false, error: "Use the form github.com/owner/repository." };

  const owner = parts[0]!;
  const repo = parts[1]!.replace(/\.git$/i, "");
  if (
    !SEGMENT.test(owner) ||
    !SEGMENT.test(repo) ||
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".."
  ) {
    return { ok: false, error: "Use the form github.com/owner/repository." };
  }

  const slug = `${owner}/${repo}`;
  return { ok: true, url: `https://github.com/${slug}`, slug };
}

/** Returns a safe URL, falling back to the demo repository. Never throws. */
export function safeRepoUrl(input: string | undefined | null): string {
  const result = parseRepoUrl(input ?? "");
  return result.ok ? result.url : DEFAULT_REPO_URL;
}
