// Turns small bits of code into words: conditions, and the names of functions.

import { clip } from "./parts";

/** Remembers which lines a step came from, out of sight, until the guide is put together. */
export const mark = (steps: string[], from: number, to: number): string[] =>
  steps.map((s) => (s.includes("\u0001") ? s : `${s}\u0001${from}-${to}`));
export const unmark = (step: string) => step.split("\u0001")[0]!;

const code = (text: string, max = 70) => `\`${clip(text.replace(/`/g, "'"), max)}\``;
const NAME = /^[\w$][\w$.]*(?:\[[\w$'".]+\])?$/;
const LITERAL = /^(-?[\d_.]+|'[^']*'|"[^"]*"|true|false|null|undefined|None|True|False|nil|NULL)$/;

const thing = (text: string) =>
  /^(-?[\d_.]+|true|false|True|False)$/.test(text)
    ? text
    : /^(null|undefined|None|nil|NULL)$/.test(text)
      ? "nothing"
      : code(text);

/** Splits at an operator, but not inside brackets or quotes. */
function split(text: string, operator: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = "";
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quote) {
      if (c === quote && text[i - 1] !== "\\") quote = "";
      continue;
    }
    if (/["'`]/.test(c)) quote = c;
    else if (/[([{]/.test(c)) depth++;
    else if (/[)\]}]/.test(c)) depth--;
    else if (!depth) {
      operator.lastIndex = i;
      const m = operator.exec(text);
      if (m) {
        out.push(text.slice(from, i).trim());
        i += m[0].length - 1;
        from = i + 1;
      }
    }
  }
  return [...out, text.slice(from).trim()];
}
const unwrap = (text: string): string =>
  text.startsWith("(") && closes(text) ? unwrap(text.slice(1, -1).trim()) : text;
const closes = (text: string) => {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")" && --depth === 0) return i === text.length - 1;
  }
  return false;
};

/** `selected.length < 2` becomes "`selected` has fewer than 2 items". Falls back to the code itself. */
export function test(raw: string): string {
  const text = unwrap(raw.replace(/\s+/g, " ").trim());
  return say(text) ?? code(text, 80);
}

function say(raw: string): string | undefined {
  const text = unwrap(raw);
  if (text.length > 240) return undefined;
  for (const [operator, word] of [
    [/\s*\|\|\s*|\s+or\s+/y, " or "],
    [/\s*&&\s*|\s+and\s+/y, " and "],
  ] as const) {
    const parts = split(text, operator);
    if (parts.length < 2) continue;
    // `!name || !email || !password`
    const empty = parts.map((p) => /^(?:!|not )\s*([\w$.]+)$/.exec(p)?.[1]);
    if (word === " or " && empty.every(Boolean) && parts.length < 8)
      return `${empty
        .map((n) => code(n!))
        .join(", ")
        .replace(/, ([^,]*)$/, " or $1")} is empty`;
    if (parts.length > 3) return undefined;
    const said = parts.map(say);
    // "a and b or c" could be read two ways, so leave mixtures as code.
    return said.every((s): s is string => !!s && !/ (and|or) /.test(s.replace(/`[^`]*`/g, "")))
      ? said.join(word)
      : undefined;
  }
  return atom(text);
}

const COMPARE: Record<string, string> = {
  "<": "is less than",
  "<=": "is at most",
  ">": "is more than",
  ">=": "is at least",
};

function atom(raw: string): string | undefined {
  const text = raw.replace(/^(!?)\s*\(?await ([^()]+\(.*?\))\)?$/, "$1$2");
  let m: RegExpExecArray | null;
  if ((m = /^typeof ([\w$.]+) (!|=)==? ["'](\w+)["']$/.exec(text)))
    return `${code(m[1]!)} is ${m[2] === "!" ? "not " : ""}${m[3] === "undefined" ? "missing" : `a ${m[3]}`}`;
  if ((m = /^(!|not )?(?:Array\.isArray)\(([\w$.]+)\)$/.exec(text)))
    return `${code(m[2]!)} is ${m[1] ? "not " : ""}a list`;
  if ((m = /^(!|not )?(?:Number\.)?isNaN\(([\w$.]+)\)$/.exec(text)))
    return `${code(m[2]!)} is ${m[1] ? "" : "not "}a number`;
  if (
    (m = /^(!|not )?(?:bcrypt(?:js)?\.compare(?:Sync)?|password_verify|check_password_hash)\(/.exec(
      text,
    ))
  )
    return `the password is ${m[1] ? "wrong" : "right"}`;
  if ((m = /^isinstance\(([\w.]+), ([\w.]+)\)$/.exec(text)))
    return `${code(m[1]!)} is a ${code(m[2]!)}`;
  if (
    (m =
      /^(!|not )?([\w$.]+)\.(includes|has|contains|startsWith|startswith|endsWith|endswith)\(([^()]+)\)$/.exec(
        text,
      ))
  ) {
    const verb = /^s/.test(m[3]!) ? "start with" : /^e/.test(m[3]!) ? "end with" : "contain";
    return `${code(m[2]!)} ${m[1] ? `doesn’t ${verb}` : verb.replace(/^\w+/, "$&s")} ${thing(m[4]!)}`;
  }
  const parts = split(
    text,
    /\s*(?:[=!]==?|<=|>=|(?<![<=-])[<>](?![<>]))\s*|\s+(?:is not|is|not in|in)\s+/y,
  );
  if (parts.length === 2 && parts[0] && parts[1]) {
    const [left, right] = parts as [string, string];
    const op = text.slice(text.indexOf(left) + left.length, text.lastIndexOf(right)).trim();
    const size = /^(?:len\(([\w$.]+)\)|([\w$.]+?)\??\.(?:length|size|size\(\)|len\(\)))$/.exec(
      left,
    );
    if (size && /^\d+$/.test(right)) {
      const list = code(size[1] ?? size[2]!);
      const n = Number(right);
      const items = (k: number) => `${k} ${k === 1 ? "item" : "items"}`;
      if ((/^=/.test(op) && n === 0) || (op === "<" && n === 1)) return `${list} is empty`;
      if ((op === ">" && n === 0) || (/^!/.test(op) && n === 0)) return `${list} isn’t empty`;
      const how = { "<": "fewer than", "<=": "at most", ">": "more than", ">=": "at least" }[op];
      return how
        ? `${list} has ${how} ${items(n)}`
        : `${list} ${/^!/.test(op) ? "doesn’t have" : "has"} exactly ${items(n)}`;
    }
    if (left.length > 48 || right.length > 48) return undefined;
    const l = LITERAL.test(left) ? thing(left) : code(left);
    if (op === "in" || op === "not in")
      return `${l} is ${op === "in" ? "" : "not "}in ${code(right)}`;
    if (COMPARE[op]) return `${l} ${COMPARE[op]} ${thing(right)}`;
    const other = thing(right);
    if (other === "nothing") return `${l} ${/^!|not/.test(op) ? "exists" : "is missing"}`;
    return `${l} is ${/^!|not/.test(op) ? "not " : ""}${other}`;
  }
  const not = /^(!|not )\s*/.exec(text);
  const rest = unwrap(not ? text.slice(not[0].length) : text);
  if (NAME.test(rest))
    return /(^|\.)(is|has|can|should|show|was)[A-Z_]/.test(rest)
      ? `${code(rest)} is ${not ? "false" : "true"}`
      : not
        ? `${code(rest)} is empty or false`
        : `${code(rest)} has a value`;
  if (/^[\w$.]+\([^()]*\)$/.test(rest) && rest.length < 60)
    return `${code(rest)} answers ${not ? "no" : "yes"}`;
  return undefined;
}

/* ── Names ──────────────────────────────────────────────────────────── */

const VERBS: [RegExp, string][] = [
  [/^(render|draw|paint|plot)$/, "Draws"],
  [/^(show|display)$/, "Shows"],
  [/^(calc|calculate|compute)$/, "Works out"],
  [/^(get|fetch|find|lookup|retrieve|query)$/, "Gets"],
  [/^(load|read)$/, "Loads"],
  [/^(set)$/, "Sets"],
  [/^(update|refresh)$/, "Updates"],
  [/^(change|edit|modify)$/, "Changes"],
  [/^(save|store|write|persist)$/, "Saves"],
  [/^(toggle)$/, "Switches"],
  [/^(open)$/, "Opens"],
  [/^(close)$/, "Closes"],
  [/^(hide)$/, "Hides"],
  [/^(select|choose|pick)$/, "Selects"],
  [/^(create|make|build|generate|new)$/, "Makes"],
  [/^(delete|remove|clear|drop)$/, "Removes"],
  [/^(reset)$/, "Resets"],
  [/^(add|insert|push|append)$/, "Adds"],
  [/^(init|initialize|setup|start|launch)$/, "Starts"],
  [/^(stop|end)$/, "Stops"],
  [/^(copy)$/, "Copies"],
  [/^(download)$/, "Downloads"],
  [/^(export)$/, "Exports"],
  [/^(print)$/, "Prints"],
  [/^(parse)$/, "Reads and splits up"],
  [/^(format)$/, "Tidies up how it shows"],
  [/^(validate|check|verify|ensure)$/, "Checks"],
  [/^(convert|transform)$/, "Converts"],
  [/^(sort)$/, "Sorts"],
  [/^(filter)$/, "Filters"],
  [/^(send|post)$/, "Sends"],
  [/^(submit)$/, "Submits"],
  [/^(swap)$/, "Swaps"],
  [/^(run|execute)$/, "Runs"],
  [/^(train)$/, "Trains"],
  [/^(predict)$/, "Predicts"],
  [/^(test)$/, "Tests"],
  [/^(merge|join|combine)$/, "Joins"],
  [/^(split)$/, "Splits"],
  [/^(count)$/, "Counts"],
  [/^(connect)$/, "Connects"],
  [/^(play)$/, "Plays"],
  [/^(move)$/, "Moves"],
];

/** `loadLiveRates` says what it does: "Loads the live rates." Undefined when the name doesn't start with a verb. */
export function purpose(name: string): string | undefined {
  // The code behind an address is called after it, such as `GET /users`.
  if (/[\s/]/.test(name)) return undefined;
  const words = name
    .slice(name.lastIndexOf(".") + 1)
    .replace(/^_+|_+$/g, "")
    .replace(/_/g, " ")
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
    .split(" ")
    .map((w) => (/^[A-Z][a-z]/.test(w) || w.length === 1 ? w.toLowerCase() : w));
  const [verb, ...rest] = words;
  if (!verb || !rest.length) return undefined;
  if (/^(get|fetch|load|read)$/.test(verb) && /^(me|current user)$/i.test(rest.join(" ")))
    return "Gets whoever is signed in.";
  if (verb === "go" && rest[0] === "to") return `Goes to the ${rest.slice(1).join(" ")}.`;
  const said = VERBS.find(([pattern]) => pattern.test(verb.toLowerCase()))?.[1];
  if (!said) return undefined;
  const article = /^(the|a|an|all|by|to|from|in|on|with|for|is|if|as|and|new)$/.test(rest[0]!)
    ? ""
    : "the ";
  if (/^Connects/.test(said) && !/^(to|with)$/.test(rest[0]!))
    return `Connects to the ${rest.join(" ").replace(/^(db|database)$/i, "database")}.`;
  return `${said} ${article}${rest.join(" ")}.`;
}
