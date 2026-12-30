import type { Named } from "./types";

/** The names that fit best come first, then those whose explanation has the word. */
export function lookUp(names: Named[], text: string): Named[] {
  const word = text.trim().toLowerCase().replace(/\(.*$/, "");
  if (!word) return names;
  const fit = (n: Named) => {
    const name = n.name.toLowerCase();
    const last = name.slice(name.lastIndexOf(".") + 1);
    if (name === word || last === word) return 5;
    if (last.startsWith(word)) return 4;
    if (name.includes(word)) return 3;
    if (n.says.toLowerCase().includes(word)) return 2;
    return n.path.toLowerCase().includes(word) ? 1 : 0;
  };
  return names
    .map((n) => ({ n, at: fit(n) }))
    .filter((x) => x.at)
    .sort((a, b) => b.at - a.at)
    .map((x) => x.n);
}
