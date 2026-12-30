// Two tests of a guide. Were these the right files to choose, and does it help
// to read them in this order?

import type { ChoiceCheck, OrderCheck } from "./types";

type Links = Map<string, Set<string>>;

const connected = (order: string[], links: Links) =>
  order.map((file, i) => order.slice(0, i).some((earlier) => links.get(file)!.has(earlier)));

/**
 * Compares the chosen order with alphabetical order and with chance, for the
 * same files.
 *
 * Chance has an exact answer. In a random order, a file with d connections is
 * the first of its group of d + 1 with probability 1 / (d + 1), and otherwise
 * something connected came earlier. So the expected number is the sum of
 * d / (d + 1) over all files.
 */
export function checkOrder(
  order: string[],
  importsOf: (file: string) => string[],
): OrderCheck | undefined {
  if (order.length < 3) return undefined;
  const links: Links = new Map(order.map((f) => [f, new Set<string>()]));
  for (const file of order)
    for (const target of importsOf(file))
      if (target !== file && links.has(target)) {
        links.get(file)!.add(target);
        links.get(target)!.add(file);
      }
  const alphabetical = [...order].sort((a, b) => a.localeCompare(b, "en"));
  return {
    route: order.map((file, i) => ({ file, connected: connected(order, links)[i]! })),
    alphabetical: alphabetical.map((file, i) => ({
      file,
      connected: connected(alphabetical, links)[i]!,
    })),
    chance: [...links.values()].reduce((n, l) => n + l.size / (l.size + 1), 0),
  };
}

/**
 * Asks how much of the project's wiring the chosen files explain: the share of
 * all imports that start or end at one of them. Compared with the same number
 * of files taken alphabetically, and with chance.
 *
 * Picking k of n files at random misses both ends of an import with
 * probability (n - k)(n - k - 1) / n(n - 1).
 */
export function checkChoice(
  chosen: string[],
  all: string[],
  importsOf: (file: string) => string[],
): ChoiceCheck | undefined {
  const n = all.length;
  const k = chosen.length;
  const known = new Set(all);
  const links = all.flatMap((f) =>
    importsOf(f)
      .filter((t) => known.has(t) && t !== f)
      .map((t) => [f, t] as const),
  );
  // With only a few files to choose from, any choice looks good.
  if (links.length < 5 || n < k * 1.5) return undefined;
  const share = (files: string[]) => {
    const set = new Set(files);
    return links.filter(([a, b]) => set.has(a) || set.has(b)).length / links.length;
  };
  return {
    chosen: share(chosen),
    alphabetical: share([...all].sort((a, b) => a.localeCompare(b, "en")).slice(0, k)),
    chance: 1 - ((n - k) * (n - k - 1)) / (n * (n - 1)),
  };
}
