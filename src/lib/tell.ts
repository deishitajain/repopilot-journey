// Turns the statements found by `tree.ts` into plain steps. Each step remembers
// its lines, so a reader can open it and see the code it came from.

import { clip, under } from "./parts";
import { complaint, facts, phrase, quoted, type Call } from "./phrases";
import type { Family, Piece, Statement, Value } from "./tree";
import { mark, purpose, test as condition, unmark } from "./words";

const MOST = 26;
const DEEPEST = 5;

const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const code = (text: string, max = 64) => `\`${clip(flat(text).replace(/`/g, "'"), max)}\``;
const lower = (text: string) => text[0]!.toLowerCase() + text.slice(1);
const and = (items: string[], max = 6) => {
  const shown = items.slice(0, max);
  if (items.length > max) return `${shown.join(", ")} and ${items.length - max} more`;
  return shown.length > 1
    ? `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`
    : (shown[0] ?? "");
};

/** A long list of arguments hides the point, so it is folded away. */
export const short = (call: Call, max = 46) => {
  const text = flat(call.text);
  return code(text.length > max ? `${call.path.replace(/^new /, "")}(…)` : text, max + 20);
};

export class Teller {
  constructor(
    private family: Family,
    /** Whether a name belongs to this project, so that the book of phrases shouldn't guess. */
    private own: (name: string) => boolean,
  ) {}

  /** Whether a text that is given back names a page, as in Spring. */
  private pages = false;
  private starting = false;

  tell(
    piece: Pick<Piece, "body"> & { kind?: string; notes?: string[]; pages?: boolean },
  ): string[] {
    this.starting = piece.kind === "start";
    this.pages = !!piece.pages && !!piece.notes?.some((n) => /^@\w*Mapping\b/.test(n));
    const steps = this.steps(piece.body, 0);
    // What it gives back comes last, and matters most.
    return steps.length > MOST ? [...steps.slice(0, MOST - 1), steps.at(-1)!] : steps;
  }

  private steps(list: Statement[], depth: number): string[] {
    const out: string[] = [];
    let kept: { names: string[]; from: number; to: number } | undefined;
    const flush = () => {
      if (kept)
        out.push(
          ...mark([`Keeps ${and(kept.names.map((n) => code(n)))} for later.`], kept.from, kept.to),
        );
      kept = undefined;
    };
    for (const s of list) {
      // `self.name = name`, over and over, is one thought.
      const own = s.is === "set" && /^(?:self|this|\$this)(?:\.|->)(\w+)$/.exec(flat(s.name))?.[1];
      if (own && s.is === "set" && /^\$?[\w.]+$/.test(s.value.text)) {
        kept ??= { names: [], from: s.from, to: s.to };
        kept.names.push(own);
        kept.to = s.to;
        continue;
      }
      flush();
      out.push(...mark(this.say(s, depth), s.from, s.to));
    }
    flush();
    return out.filter((s, i) => unmark(s) !== unmark(out[i - 1] ?? ""));
  }

  private isOwn(call: Call) {
    const m = /^(?:(?:self|this|cls|\$this)(?:\.|->)|Self::)?([\w$]+)$/.exec(call.path);
    return !!m && this.own(m[1]!);
  }
  private known(call: Call | undefined): string | undefined {
    return call && !this.isOwn(call) ? phrase(call, this.family) : undefined;
  }

  /* ── One statement ── */

  private say(s: Statement, depth: number): string[] {
    const inner = (list: Statement[]) => (depth < DEEPEST ? this.steps(list, depth + 1) : []);
    switch (s.is) {
      case "if":
        return this.choice(s, inner);
      case "each":
        return this.lead(
          `For each ${code(s.item, 30)} in ${this.list(s.list)}`,
          inner(s.body),
          s.body,
        );
      case "count":
        return this.lead(
          `Counts with ${code(s.name)}${s.test ? ` while ${this.test(s.test)}` : ""}`,
          inner(s.body),
          s.body,
        );
      case "while":
        return this.lead(
          s.test
            ? `Again and again while ${this.test(s.test)}`
            : "Again and again, until something stops it",
          inner(s.body),
          s.body,
        );
      case "choose": {
        const cases = s.cases.flatMap((c) =>
          this.lead(
            !c.when
              ? "Otherwise"
              : s.on || s.waits
                ? `When it is ${code(c.when)}`
                : `If ${this.test(c.when)}`,
            inner(c.body),
            c.body,
          ),
        );
        if (!cases.length) return [];
        return s.on
          ? [`Chooses what to do from ${code(s.on)}:`, ...cases.map((c) => `\t${c}`)]
          : [
              s.waits ? "Waits for whichever happens first:" : "Does the first of these that fits:",
              ...cases.map((c) => `\t${c}`),
            ];
      }
      case "try": {
        const out = this.steps(s.body, depth);
        for (const f of s.fails) {
          const steps = inner(f.body);
          out.push(
            ...(steps.length ? under("If that fails", steps) : ["If that fails, carries on."]),
          );
        }
        if (s.after.length) {
          const steps = inner(s.after);
          if (steps.length) out.push(...under("Either way", steps));
        }
        return out;
      }
      case "with": {
        const steps = inner(s.body);
        if (
          /^(app\.app_context|torch\.no_grad|tf\.device|st\.|warnings\.|suppress)/.test(s.what.text)
        )
          return steps;
        const said = this.known(s.what.call);
        return this.lead(said ? `${said}, then` : `With ${code(s.what.text)} open`, steps, s.body);
      }
      case "define": {
        const steps = inner(s.body);
        return steps.length ? under(`Has a helper of its own, ${code(s.name)}`, steps) : [];
      }
      case "set":
        return this.set(s.name, s.value);
      case "change": {
        if (s.value === "1" && (s.by === "+" || s.by === "-"))
          return [`${s.by === "+" ? "Adds one to" : "Takes one from"} ${code(s.name, 40)}.`];
        const verbs: Record<string, [string, string]> = {
          "+": ["Adds", "to"],
          ".": ["Adds", "to the end of"],
          "-": ["Takes", "away from"],
        };
        const verb = verbs[s.by];
        if (verb) return [`${verb[0]} ${code(s.value)} ${verb[1]} ${code(s.name, 40)}.`];
        if (s.by === "*") return [`Multiplies ${code(s.name, 40)} by ${code(s.value)}.`];
        if (s.by === "/") return [`Divides ${code(s.name, 40)} by ${code(s.value)}.`];
        return [`Changes ${code(s.name, 40)} with ${code(`${s.by} ${s.value}`)}.`];
      }
      case "return":
        return [this.back(s.value)];
      case "fail":
        return [`Stops with the error ${complaint(s.value?.text ?? "it was given")}.`];
      case "yield":
        return [`Hands over ${code(s.value.text)}, then carries on from here next time.`];
      case "leave":
        return ["Leaves the loop."];
      case "skip":
        return ["Moves on to the next one."];
      case "read":
        return [`Reads ${and(s.names.map((x) => code(x)))}, which the person types.`];
      case "print": {
        const q = quoted(s.value);
        if (q !== undefined && !q.trim()) return [];
        return [`Prints ${q && !/[{%]/.test(q) ? `“${clip(q, 70)}”` : code(s.value)}.`];
      }
      case "do":
        return this.run(s.value.call!, s.how);
    }
  }

  /** A line that leads to others. It is never left out in silence, or the next "Otherwise" would mean something else. */
  private lead(text: string, steps: string[], body: Statement[]): string[] {
    if (steps.length) return under(text, steps);
    return body.length ? [`${text}, does what the code shows there.`] : [];
  }

  private run(call: Call, how?: "later" | "alongside"): string[] {
    // In Rust, a value left at the end is what comes back.
    if (this.family === "rust" && /^(Some|Ok|Err)$/.test(call.path))
      return [this.back({ text: call.text })];
    const tail = (said: string) =>
      how === "later"
        ? [`Once all this is done, ${lower(said)}.`]
        : how === "alongside"
          ? [
              /^func\b/.test(call.path)
                ? "Starts a task that runs alongside the rest."
                : `Starts ${short(call)} alongside the rest.`,
            ]
          : [`${said}.`];
    if (/^func\b/.test(call.path)) return how ? tail("Runs a small function") : [];
    const said = this.known(call);
    if (said) return tail(said);
    if (
      /(^|[._])(log|logger|logging|current_app\.logger|console|Log)\.(debug|info|warn|warning|error|exception|critical|trace|log|e|d|i|w)$/i.test(
        call.path,
      )
    )
      return ["Writes a note in the log."];
    const add = /^(.+)(?:\.|->)(append|add|extend|insert|push|put|appendleft|push_back)$/.exec(
      call.path,
    );
    if (add && call.args.length && !this.isOwn(call)) {
      const target = add[1]!;
      if (add[2] === "put" && call.args.length === 2)
        return tail(
          `Files ${code(call.args[1]!, 40)} in ${code(target, 40)} under ${code(call.args[0]!, 40)}`,
        );
      return tail(`Adds ${code(call.args.at(-1)!, 56)} to ${code(target, 40)}`);
    }
    const drop = /^(.+)\.(remove|discard|pop|popleft|clear)$/.exec(call.path);
    if (drop)
      return tail(
        drop[2] === "clear"
          ? `Empties ${code(drop[1]!, 40)}`
          : `Takes ${call.args[0] ? code(call.args[0], 40) : "the last one"} out of ${code(drop[1]!, 40)}`,
      );
    return tail(`Runs ${short(call)}`);
  }

  private set(name: string, value: Value): string[] {
    const n = flat(name)
      .replace(/\s*,\s*(err|_)$/, "")
      .replace(/^_\s*,\s*/, "");
    const names = n.split(/\s*,\s*/).filter((x) => x !== "_");
    if (!names.length || n === "_") return value.call ? this.run(value.call) : [];
    // `_("Hello")` only marks a text for translation.
    const text = flat(value.text).replace(
      /^(?:_l?|gettext|gettext_lazy)\((["'][^"']*["'])\)$/,
      "$1",
    );
    if (text !== flat(value.text)) value = { text };
    const as = and(names.map((x) => code(x, 40)));
    // `err = f()` is about running it, not about the name.
    if (/^(err|e|ok|res)$/.test(n) && value.call && this.family === "go")
      return this.run(value.call);

    // Names for kinds of value help a checker, not a reader.
    if (
      this.family === "python" &&
      /^(t\.|typing\.|te\.)?(TypeVar|ParamSpec|NewType|Annotated|Union|Optional|Callable)\b/.test(
        text,
      )
    )
      return [];
    const said = this.known(value.call);
    if (said) {
      if (/^(Answers|Stops)/.test(said)) return [`${said}.`];
      return [said.includes(`\`${n}\``) ? `${said}.` : `${said}, as ${as}.`];
    }
    const sent =
      /^request\.(form|POST|args|GET|json|files|FILES|data|cookies)\[\s*["'](.+?)["']\s*\]$/.exec(
        text,
      ) ?? /^\$_(POST|GET|SESSION|COOKIE|FILES)\[\s*["'](.+?)["']\s*\]/.exec(text);
    if (sent)
      return [
        `Reads ${code(sent[2]!)} from ${FROM[sent[1]!.toLowerCase()]}${sent[2] === n.replace(/^\$/, "") ? "" : `, as ${as}`}.`,
      ];
    if (/^request\.(json|form|data)$/.test(text))
      return [`Reads the data that was sent, as ${as}.`];
    if (value.call && this.isOwn(value.call)) return [`Gets ${as} from ${short(value.call)}.`];
    const made = /^new ([\w.]+)/.exec(value.call?.path ?? "")?.[1];
    if (
      made ||
      (value.call && /^(\w+\.)*[A-Z]\w*[a-z]\w*$/.test(value.call.path) && this.family === "python")
    )
      return [`Makes a new ${code(made ?? value.call!.path)}, as ${as}.`];

    const remembered = /^(?:\$_SESSION|session)\[\s*["'](.+?)["']\s*\]$/.exec(n);
    if (remembered)
      return [`Remembers ${code(remembered[1]!)} for this visitor, as ${code(text)}.`];
    const entry = /^([\w.$>-]+)\[\s*(.+?)\s*\]$/.exec(n);
    if (entry && !/^:|\]\[/.test(entry[2]!))
      return [
        `Fills in ${code(quoted(entry[2]) ?? entry[2]!, 40)} of ${code(entry[1]!, 40)} with ${code(text)}.`,
      ];

    if (
      /^(\[\]|\{\}|\(\)|list\(\)|dict\(\)|set\(\)|""|''|array\(\)|nil|None|null|NULL)$/.test(text)
    )
      return [
        `Starts ${as} ${/^(nil|none|null)$/i.test(text) ? "with nothing in it" : /^["']/.test(text) ? "as empty text" : "empty"}.`,
      ];
    if (/^-?[\d_.]+[fFuUlL]*$/.test(text)) return [`Sets ${as} to ${text}.`];
    if (/^(true|false)$/i.test(text)) return [`Sets ${as} to ${text.toLowerCase()}.`];

    const either = this.either(text);
    if (either)
      return [
        `Sets ${as} to ${code(either.yes, 44)} if ${this.test(either.when)}, and to ${code(either.no, 44)} otherwise.`,
      ];
    const each = /^[[{(]\s*(.+?)\s+for\s+(.+?)\s+in\s+(.+?)(?:\s+if\s+(.+))?\s*[\]})]$/.exec(text);
    if (each && !/\bfor\b/.test(each[3]!))
      return [
        each[1] === each[2]
          ? `Keeps each ${code(each[2]!)} in ${code(each[3]!, 40)}${each[4] ? ` where ${this.test(each[4])}` : ""}, as ${as}.`
          : `Goes through ${code(each[3]!, 40)}${each[4] ? ` where ${this.test(each[4])}` : ""} and collects ${code(each[1]!, 50)}, as ${as}.`,
      ];
    const outside = /[.[>]/.test(n);
    const plain = quoted(text);
    if (plain && !/[{%$]/.test(plain)) return [`Sets ${as} to “${clip(plain, 60)}”.`];
    if (value.call) {
      const does = purpose(value.call.path);
      if (does && !outside) return [`${does.slice(0, -1)} with ${short(value.call)}, as ${as}.`];
      return [
        `${outside ? "Sets" : "Works out"} ${as} ${outside ? "to the result of" : "with"} ${short(value.call)}.`,
      ];
    }
    return [`${outside ? "Sets" : "Works out"} ${as} ${outside ? "to" : "as"} ${code(text, 84)}.`];
  }

  /** `a if test else b`, or `test ? a : b`. */
  private either(text: string) {
    if (/^[[{("'`]/.test(text) || this.family === "rust") return undefined;
    if (this.family === "python") {
      const m = /^(.+?)\s+if\s+(.+?)\s+else\s+(.+)$/.exec(text);
      return m && { yes: m[1]!, when: m[2]!, no: m[3]! };
    }
    const m = /^(?!.*\?.*\?)(.+?)\s*\?\s*(.+?)\s*:\s*(.+)$/.exec(text);
    return m && { yes: m[2]!, when: m[1]!, no: m[3]! };
  }

  private back(value: Value | undefined): string {
    if (!value) return "Stops there.";
    let text = flat(value.text);
    // A C program reports 0 when all went well.
    if (this.starting && text === "0") return "Finishes without a problem.";
    if (this.family === "go") {
      if (/(^|,\s*)err$/.test(text)) return "Stops there and passes the problem on.";
      const failed = /(?:^|,\s*)((?:fmt\.Errorf|errors\.New)\([\s\S]*\))$/.exec(text);
      if (failed) return `Stops with the error ${complaint(failed[1]!)}.`;
      text = text.replace(/,\s*nil$/, "");
      if (text === "nil") return "Finishes without a problem.";
    }
    if (this.family === "rust") {
      if (/^Ok\(\(\)\)$/.test(text)) return "Finishes without a problem.";
      if (/^Err\(/.test(text)) return `Stops with the error ${complaint(text)}.`;
      const inside = /^(?:Ok|Some)\((.*)\)$/s.exec(text);
      if (inside) return `Gives back ${code(inside[1]!)}.`;
    }
    const said = text === flat(value.text) ? this.known(value.call) : undefined;
    if (said)
      return /^(Answers|Sends the visitor|Stops|Shows|Lets|Prints)/.test(said)
        ? `${said}.`
        : `${said} and gives it back.`;
    if (/^(None|null|nil|undefined|NULL)$/.test(text)) return "Gives back nothing.";
    if (/^(true|false)$/i.test(text)) return `Answers ${/^t/i.test(text) ? "yes" : "no"}.`;
    // A web app can answer with a plain text or a pair of data and status.
    const pair = /^(\{[\s\S]*\}|["'][\s\S]*["'])\s*,\s*(\d{3})$/.exec(text);
    if (pair) return `Answers with ${facts(pair[1]) ?? code(pair[1]!)} and the status ${pair[2]}.`;
    if (this.pages) {
      const to = /^"redirect:([^"]*)"?/.exec(text)?.[1];
      if (to !== undefined) return `Sends the visitor to ${code(to || "another page")}.`;
      if (/^"[^"]*"$|^[A-Z][A-Z_]+$/.test(text))
        return `Answers with the page ${code(quoted(text) ?? text)}.`;
    }
    if (value.call && this.isOwn(value.call))
      return `Gives back the result of ${short(value.call)}.`;
    const either = this.either(text);
    if (either)
      return `Gives back ${code(either.yes, 44)} if ${this.test(either.when)}, and ${code(either.no, 44)} otherwise.`;
    const q = quoted(text);
    const named = facts(text);
    if (named) return `Gives back ${named}.`;
    return `Gives back ${q ? `“${clip(q, 60)}”` : code(text)}.`;
  }

  private choice(
    s: Extract<Statement, { is: "if" }>,
    inner: (list: Statement[]) => string[],
  ): string[] {
    const out: string[] = [];
    let skipped = false;
    // These imports are only for a tool that checks the code, and never run.
    if (/\bTYPE_CHECKING$/.test(s.branches[0]?.test ?? "")) return [];
    s.branches.forEach((b, i) => {
      const last = b.body.at(-1);
      // Go checks for a problem after nearly every line.
      if (i === 0 && b.test && /^err\s*!=\s*nil$/.test(b.test)) {
        const steps = inner(b.body);
        if (b.first) out.push(...b.first.flatMap((f) => mark(this.say(f, 1), f.from, f.to)));
        if (steps.length) out.push(...under("If that fails", steps));
        return;
      }
      if (/__name__/.test(b.test ?? "")) {
        out.push(...inner(b.body));
        return;
      }
      const has = /^(\w+)\s*,\s*ok$/.exec(b.first?.[0]?.is === "set" ? b.first[0].name : "");
      let when = b.test ? `If ${this.test(b.test)}` : "Otherwise";
      if (has && b.first?.[0]?.is === "set" && /^!?ok$/.test(b.test ?? "")) {
        const from = /^(.+)\[(.+)\]$/.exec(b.first[0].value.text);
        if (from)
          when = `If ${code(from[1]!, 40)} ${b.test === "ok" ? "has" : "doesn’t have"} an entry for ${code(from[2]!, 40)}`;
      } else if (b.first) out.push(...b.first.flatMap((f) => mark(this.say(f, 1), f.from, f.to)));
      if (i > 0 && b.test) when = skipped ? when : `Otherwise, ${lower(when)}`;
      if (i > 0 && !b.test && skipped) return;
      const steps = inner(b.body);
      if (!steps.length && !b.body.length) {
        skipped = i === 0;
        return;
      }
      out.push(...this.lead(when, steps, last ? b.body : []));
    });
    return out;
  }

  private list(text: string): string {
    const t = flat(text);
    const count = /^range\(([^,()]+)\)$/.exec(t)?.[1];
    if (count) return `the numbers from 0 up to ${code(count)}`;
    const span = /^range\(([^,()]+),\s*([^,()]+)\)$/.exec(t);
    if (span) return `the numbers from ${code(span[1]!)} up to ${code(span[2]!)}`;
    return code(t);
  }

  private test(raw: string): string {
    const text = flat(raw).replace(/^\((.*)\)$/, (all, inside: string) =>
      /^[^()]*(\([^()]*\)[^()]*)*$/.test(inside) ? inside : all,
    );
    for (const [pattern, says] of TESTS) if (pattern.test(text)) return says;
    if (this.family === "rust") {
      const m = /^let\s+(\w+)\(?.*?\)?\s*=\s*([\s\S]+)$/.exec(text);
      if (m)
        return m[1] === "Some"
          ? `there is a value in ${code(m[2]!)}`
          : m[1] === "Ok"
            ? `${code(m[2]!)} works`
            : `${code(m[2]!)} is ${code(/^let\s+(.+?)\s*=/.exec(text)![1]!)}`;
    }
    if (this.family === "php") {
      const m = /^(!?)\s*(isset|empty)\(\s*(.+?)\s*\)$/.exec(text);
      if (m) {
        const there = (m[2] === "isset") === !m[1];
        const sent = /^\$_(POST|GET|SESSION|COOKIE)\[\s*["'](.+?)["']\s*\]$/.exec(m[3]!);
        return sent
          ? `${code(sent[2]!)} ${there ? "is" : "isn’t"} in ${FROM[sent[1]!.toLowerCase()]}`
          : `${code(m[3]!)} ${there ? "has a value" : "is empty"}`;
      }
    }
    const not = /^(!|not )\s*/.exec(text);
    const bare = not ? text.slice(not[0].length) : text;
    const m = /^([\w.$:>-]+)\((.*)\)$/s.exec(bare);
    if (m && !/\)\s*(&&|\|\||and |or )/.test(bare)) {
      const said = this.known({ path: m[1]!, args: m[2] ? m[2].split(/,\s*/) : [], text: bare });
      const check = /^Checks (whether|that) (.+)$/.exec(said ?? "")?.[2];
      if (check) return not ? `it isn’t true that ${check}` : check;
    }
    // A bare name in a typed language can only be yes or no.
    if (/^(go|java|rust|c)$/.test(this.family) && /^!?[\w.]+$/.test(text))
      return `${code(text.replace(/^!/, ""))} is ${text.startsWith("!") ? "false" : "true"}`;
    return condition(text);
  }
}

const FROM: Record<string, string> = {
  form: "the form that was sent",
  post: "the form that was sent",
  args: "the web address",
  get: "the web address",
  json: "the data that was sent",
  data: "the data that was sent",
  files: "the files that were sent",
  session: "what is remembered about the visitor",
  cookie: "the visitor's cookies",
  cookies: "the visitor's cookies",
};

const TESTS: [RegExp, string][] = [
  [/^(current_user|request\.user)\.is_authenticated(\(\))?$/, "the visitor is signed in"],
  [/^not (current_user|request\.user)\.is_authenticated(\(\))?$/, "the visitor isn’t signed in"],
  [/^request\.method\s*==\s*["']POST["']$/, "a form was sent"],
  [/^request\.method\s*==\s*["']GET["']$/, "the page was only opened"],
  [/^\$_SERVER\[["']REQUEST_METHOD["']\]\s*={2,3}\s*["']POST["']$/, "a form was sent"],
  [/^r\.Method\s*==\s*(http\.MethodPost|"POST")$/, "data was sent"],
  [/^r\.Method\s*!=\s*(http\.MethodPost|"POST")$/, "no data was sent"],
  [/^err\s*!=\s*nil$/, "that failed"],
  [/^err\s*==\s*nil$/, "that worked"],
];

/* ── Classes ── */

const isTable = (p: Piece) =>
  p.notes.some((n) => n === "table" || /^@(Entity|Table|Document)\b/.test(n)) ||
  (p.bases.some(
    (b) => /(^|\.)(Model|Base|DeclarativeBase|Document)$/.test(b) && !/BaseModel$/.test(b),
  ) &&
    p.fields.length > 0);
export { isTable };

/** What a class is for, judged from what it is built on and what it holds. */
export function classSteps(p: Piece): string[] {
  const names = p.fields.map((f) => code(f.name, 30));
  const holds = names.length ? and(names, 9) : "";
  const bases = p.bases.join(" ");
  const notes = p.notes.join(" ");
  if (isTable(p)) return [`A table in the database.${holds ? ` Each row has ${holds}.` : ""}`];
  if (p.sort === "enum" || /\bEnum\b/.test(bases))
    return holds ? [`A fixed list of choices: ${holds}.`] : [];
  if (/(Flask)?Form\b/.test(bases)) return holds ? [`A form on a page. It asks for ${holds}.`] : [];
  if (/\bnn\.Module\b|\bModule\b/.test(bases) && holds)
    return [`A neural network, built from ${holds}.`];
  if (/Serializer|Schema\b/.test(bases) && holds)
    return [`Decides which facts are sent out: ${holds}.`];
  if (/(Exception|Error)\b/.test(bases)) return ["A kind of error of the project's own."];
  if (
    /Repository|JpaRepository|CrudRepository/.test(`${bases} ${p.name}`) &&
    p.sort === "interface"
  )
    return [
      `Asks the database questions.${holds ? ` It can answer ${holds}.` : " Spring writes the code for it."}`,
    ];
  if (/@(Rest)?Controller\b/.test(notes))
    return ["Answers web addresses. Each method below handles one."];
  if (/@Service\b/.test(notes))
    return [`Does the main work for other classes.${holds ? ` It relies on ${holds}.` : ""}`];
  if (/@Configuration\b/.test(notes)) return ["Settings for the framework, written as code."];
  if (p.sort === "interface")
    return holds ? [`A promise: anything of this kind can do ${holds}.`] : [];
  return holds ? [`Each one holds ${holds}.`] : [];
}
