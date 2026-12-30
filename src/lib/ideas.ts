// Coding ideas in plain words. Each is explained once, on the first stop that
// uses it, next to a line from the project itself.

import { languageName, languageOf, type Language } from "./languages";
import type { Idea, Term } from "./types";

type Entry = [languages: string, name: string, pattern: RegExp, plain: string];

// Order matters: the most basic ideas come first, because a stop only shows a few.
const IDEAS: Entry[] = [
  // Web pages
  [
    "html",
    "Tag",
    /^\s*<(div|section|main|header|button|p|h1)\b/,
    "A page is built from tags. Each one opens, holds something, and closes again. Tags inside tags make the layout.",
  ],
  [
    "html",
    "id",
    /\sid="[\w-]+"/,
    "A name for one spot on the page. The code uses it to find that spot and put something there.",
  ],
  [
    "html",
    "class",
    /\sclass="[^"]+"/,
    "A label that gives a tag its look. The same class can be used on many tags.",
  ],
  [
    "html",
    "onclick",
    /\son(click|change|input|submit)="/,
    "Says which function to run when someone clicks or types there.",
  ],
  [
    "html",
    "script tag",
    /<script\b/,
    "Brings JavaScript into the page. This is the part that makes the page do things.",
  ],
  // JavaScript and TypeScript
  [
    "js",
    "Function",
    /\bfunction\s+\w+\s*\(/,
    "A named set of instructions. Nothing happens until something else calls it by name, with brackets after it.",
  ],
  [
    "js",
    "Variable",
    /^\s*(export\s+)?(let|const|var)\s+\w+\s*(:[^=]+)?=/,
    "A name for a value, so it can be used later. `let` values can change and `const` names always point to the same thing.",
  ],
  [
    "js",
    "Object",
    /[=(:[,]\s*\{\s*("?\w+"?\s*:|$)|^\s*\{\s*"?\w+"?\s*:/,
    "Facts about one thing kept together, each with a name. `person.age` reads the fact called `age`.",
  ],
  [
    "js",
    "Array",
    /=\s*\[/,
    "A list in order, written in square brackets. Counting starts at 0, so `list[0]` is the first item.",
  ],
  [
    "js",
    "Condition",
    /^\s*(\}\s*else\s+)?if\s*\(/,
    "Checks whether something is true, and only then runs the lines inside. `else` covers every other case.",
  ],
  [
    "js",
    "Arrow function",
    /=>/,
    "A short way to write a small function, often passed straight to another one. Read `x => x * 2` as “take x, give back x times 2”.",
  ],
  [
    "js",
    "map",
    /\.map\s*\(/,
    "Goes through a list and makes a new list, with one result for each item.",
  ],
  [
    "js",
    "filter",
    /\.filter\s*\(/,
    "Goes through a list and keeps only the items that pass a test.",
  ],
  [
    "js",
    "find",
    /\.find\s*\(/,
    "Goes through a list and gives back the first item that passes a test.",
  ],
  [
    "js",
    "reduce",
    /\.reduce\s*\(/,
    "Goes through a list and boils it down to one value, such as a total.",
  ],
  [
    "js",
    "Loop",
    /\b(for|while)\s*\(|\.forEach\s*\(/,
    "Repeats the same lines, usually once for each item in a list.",
  ],
  [
    "js",
    "Text with gaps",
    /`[^`]*\$\{/,
    "Text in backticks can have gaps, written `${ }`. The value inside is filled in when the line runs.",
  ],
  [
    "js",
    "Short choice",
    /[^?]\?\s*[^.?:][^:?]*\s:\s/,
    "`test ? a : b` picks `a` if the test is true and `b` if not. It is an `if` squeezed into one line.",
  ],
  [
    "js",
    "Finding part of the page",
    /getElementById|querySelector/,
    "Looks up one spot on the page, so the code can read it or change it.",
  ],
  [
    "js",
    "innerHTML",
    /\.innerHTML\b/,
    "Replaces everything inside one part of the page. This is how the code draws new content.",
  ],
  [
    "js",
    "Fallback value",
    /\|\|\s*[\w'"[{]|\?\?/,
    "`a || b` uses `b` when `a` is empty. It stops missing values from breaking things.",
  ],
  [
    "js",
    "async and await",
    /\bawait\b/,
    "Some work takes time, such as asking a website for data. `await` waits for the answer before moving on, without freezing the page.",
  ],
  ["js", "fetch", /\bfetch\s*\(/, "Asks another address on the internet for data."],
  [
    "js",
    "JSON",
    /JSON\.(parse|stringify)/,
    "A way to write data as plain text, so it can be saved or sent. `parse` turns text into data and `stringify` does the reverse.",
  ],
  [
    "js",
    "localStorage",
    /localStorage/,
    "A small store in the visitor's own browser. What is saved there is still there after the page is closed.",
  ],
  [
    "js",
    "try and catch",
    /\btry\s*\{/,
    "Tries something that might fail. If it does, the lines under `catch` run instead of everything stopping.",
  ],
  [
    "js",
    "Canvas",
    /getContext\s*\(/,
    "A blank area that code can draw on, line by line, like a sheet of paper.",
  ],
  [
    "js",
    "Set",
    /new Set\b/,
    "A collection that never holds the same thing twice. Often used to remove repeats from a list.",
  ],
  [
    "js",
    "Spread",
    /\.\.\.\w/,
    "Three dots unpack a list or object, usually to make a copy with something added.",
  ],
  [
    "js",
    "Unpacking",
    /\b(const|let|var)\s*[{[]\s*\w+.*[}\]]\s*=/,
    "Takes several values out of an object or list at once and gives each its own name.",
  ],
  [
    "js",
    "Rounding and maths",
    /\bMath\.\w+/,
    "`Math` is a built-in set of sums, such as rounding a number or finding the largest.",
  ],
  [
    "js",
    "Timer",
    /\bset(Timeout|Interval)\s*\(/,
    "Runs a function later, after the given number of thousandths of a second.",
  ],
  [
    "js",
    "import and export",
    /^\s*(import|export)\b|\brequire\s*\(|module\.exports/,
    "Code is split over files. A file shares things with `export`, and another brings them in with `import` or `require`.",
  ],
  [
    "js",
    "Component",
    /^\s*(export\s+)?(default\s+)?function\s+[A-Z]\w*|const\s+[A-Z][a-z]\w*\s*=.*=>/,
    "A reusable piece of the screen, written as a function. It is used like a tag, such as `<Card />`.",
  ],
  [
    "jsx",
    "JSX",
    /<[A-Za-z][\w.]*(\s[\w-]+=[{"][^>]*)?\/?>/,
    "Something that looks like HTML inside JavaScript. It describes what should be on the screen.",
  ],
  [
    "js",
    "useState",
    /\buseState\b/,
    "Remembers a value for a component. When the value changes, that part of the screen is drawn again.",
  ],
  [
    "js",
    "useEffect",
    /\buseEffect\b/,
    "Runs code after the screen is drawn, such as loading data.",
  ],
  [
    "js",
    "Class",
    /^\s*(export\s+)?class\s+\w+/,
    "A template for making things that share the same facts and abilities.",
  ],
  [
    "js",
    "this",
    /\bthis\.\w+/,
    "The thing the function belongs to. `this.name` is that thing's own `name`.",
  ],
  [
    "ts",
    "Types",
    /^\s*(export\s+)?(interface|type)\s+\w+|\w\)?:\s*(string|number|boolean)\b/,
    "Notes on what kind of value is allowed, such as text or a number. They catch mistakes before the program runs.",
  ],
  // Python
  [
    "python",
    "Function",
    /^\s*def\s+\w+/,
    "A named set of instructions. Nothing happens until something else calls it by name, with brackets after it.",
  ],
  [
    "python",
    "Indentation",
    /:\s*$/,
    "The spaces at the start of a line matter. Lines pushed in under a `:` belong to that line.",
  ],
  [
    "python",
    "import",
    /^\s*(import|from)\s+\w+/,
    "Brings in code that someone else wrote, or that is in another file.",
  ],
  [
    "python",
    "Condition",
    /^\s*(el)?if\s+/,
    "Checks whether something is true, and only then runs the lines under it. `else` covers every other case.",
  ],
  [
    "python",
    "Loop",
    /^\s*(for|while)\s+/,
    "Repeats the same lines, usually once for each item in a list.",
  ],
  [
    "python",
    "return",
    /^\s*return\s+\S/,
    "Hands a result back to whoever called the function, and ends the function.",
  ],
  [
    "python",
    "List",
    /=\s*\[/,
    "Things in order, written in square brackets. Counting starts at 0.",
  ],
  [
    "python",
    "Dictionary",
    /=\s*\{|\w\["\w+"\]|\w\['\w+'\]/,
    "Values you look up by name, like words in a dictionary.",
  ],
  [
    "python",
    "DataFrame",
    /\bDataFrame\b|\bread_csv\b/,
    "A table with named columns, like a sheet in Excel. It comes from pandas.",
  ],
  [
    "python",
    "Text with gaps",
    /\bf["']/,
    "An `f` before the quotes means the parts in `{ }` are filled in with values.",
  ],
  [
    "python",
    "List in one line",
    /\[[^[\]]+\bfor\b[^[\]]+\bin\b/,
    "Builds a list in one line: what to keep, then where it comes from.",
  ],
  [
    "python",
    "with",
    /^\s*(async\s+)?with\s+/,
    "Opens something, such as a file, and makes sure it is closed afterwards.",
  ],
  [
    "python",
    "try and except",
    /^\s*try:/,
    "Tries something that might fail. If it does, the lines under `except` run instead of everything stopping.",
  ],
  [
    "python",
    "Class",
    /^\s*class\s+\w+/,
    "A template for making things that share the same facts and abilities.",
  ],
  [
    "python",
    "self",
    /\bself\.\w+/,
    "The thing the function belongs to. `self.name` is that thing's own `name`.",
  ],
  [
    "python",
    "Decorator",
    /^\s*@\w+/,
    "A line starting with `@` adds behaviour to the function right below it.",
  ],
  [
    "python",
    "Start line",
    /__name__\s*==/,
    "Means “only run this when the file is started directly”, not when another file imports it.",
  ],
  [
    "python",
    "Type hints",
    /def\s+\w+\(.*:\s*\w+.*\)|->\s*\w+/,
    "Notes on what kind of value is expected. Python itself doesn't enforce them.",
  ],
  [
    "python",
    "yield",
    /\byield\b/,
    "Hands over one result, pauses, and carries on from there when the next one is asked for.",
  ],
  [
    "python",
    "lambda",
    /\blambda\b/,
    "A tiny function without a name, written in the middle of a line.",
  ],
  // Go
  [
    "go",
    "Function",
    /^func\s+\w+/,
    "A named set of instructions. Nothing happens until something else calls it by name.",
  ],
  [
    "go",
    "Struct",
    /^type\s+\w+\s+struct/,
    "Several facts about one thing, kept together under one name.",
  ],
  [
    "go",
    "Method",
    /^func\s+\(\w+\s+\*?\w+\)/,
    "A function that belongs to a type. The brackets before its name say which one.",
  ],
  ["go", "Making a variable", /:=/, "`:=` makes a new name and gives it a value in one go."],
  [
    "go",
    "Checking for errors",
    /if\s+err\s*!=\s*nil/,
    "Go functions hand back an error next to their result. The code checks it straight away. `nil` means nothing went wrong.",
  ],
  [
    "go",
    "Pointer",
    /[\s(]\*[A-Z]\w+|&[A-Z]\w+/,
    "The address of a value instead of a copy, so changes are seen everywhere.",
  ],
  ["go", "Slice", /\[\]\w+/, "A list that can grow. `[]string` is a list of texts."],
  ["go", "range", /\brange\b/, "Goes through a list one item at a time."],
  [
    "go",
    "Interface",
    /^type\s+\w+\s+interface/,
    "A list of abilities. Anything that has them all can be used there.",
  ],
  ["go", "defer", /\bdefer\b/, "Puts something off until the function ends, usually tidying up."],
  ["go", "Goroutine", /\bgo\s+\w+/, "Starts work that runs side by side with the rest."],
  // Rust
  [
    "rust",
    "Function",
    /\bfn\s+\w+/,
    "A named set of instructions. Nothing happens until something else calls it by name.",
  ],
  [
    "rust",
    "let and mut",
    /\blet\s+(mut\s+)?\w+/,
    "`let` gives a value a name. It can't change unless it says `mut`.",
  ],
  [
    "rust",
    "Struct",
    /\bstruct\s+\w+/,
    "Several facts about one thing, kept together under one name.",
  ],
  ["rust", "Enum", /\benum\s+\w+/, "A value that is exactly one of a fixed set of choices."],
  [
    "rust",
    "match",
    /\bmatch\s+/,
    "Looks at a value and picks the line that fits. Every possible case must be covered.",
  ],
  [
    "rust",
    "Borrowing",
    /&(mut\s+)?\w+/,
    "`&` lends a value instead of giving it away, so the original can still be used.",
  ],
  [
    "rust",
    "Question mark",
    /\?;/,
    "If the step failed, stop here and pass the error to whoever called this.",
  ],
  [
    "rust",
    "Some and None",
    /\b(Some|None|Option)\b/,
    "A value that might be missing. `Some(x)` holds it and `None` means there isn't one.",
  ],
  ["rust", "impl", /^\s*impl\b/, "Adds functions to a type."],
  [
    "rust",
    "Macro",
    /\b\w+!\s*[([{]/,
    "A name with `!` writes code for you, such as `println!` for printing.",
  ],
  // Java and its relatives
  [
    "java",
    "Class",
    /\bclass\s+\w+/,
    "A template for making things that share the same facts and abilities. In Java all code lives in one.",
  ],
  [
    "java",
    "Method",
    /^\s*(public|private|protected|static|fun)\s.*\(/,
    "A named set of instructions that belongs to a class.",
  ],
  [
    "java",
    "public and private",
    /^\s*(public|private)\b/,
    "Says who may use it. `private` parts are only for the class itself.",
  ],
  ["java", "new", /\bnew\s+[A-Z]\w*/, "Makes a real thing from a class."],
  [
    "java",
    "Types",
    /^\s*(final\s+)?(int|String|double|boolean|List|Map)\b[^(]*[=;]/,
    "Every name says what kind of value it holds, such as a whole number or text.",
  ],
  [
    "java",
    "Annotation",
    /^\s*@\w+/,
    "A note starting with `@`. Tools and frameworks read it and act on it.",
  ],
  [
    "java",
    "try and catch",
    /\btry\s*[({]/,
    "Tries something that might fail. If it does, the lines under `catch` run instead.",
  ],
  // C and C++
  ["c", "include", /^\s*#include/, "Brings in code from a library or another file."],
  [
    "c",
    "Function",
    /^[\w:<>*&\s]+\s\**\w+\s*\([^;]*\)\s*\{?$/,
    "A named set of instructions. The word before its name says what kind of value it gives back.",
  ],
  [
    "c",
    "Pointer",
    /\w+\s*\*\s*\w+\s*[=;,)]|->/,
    "Holds the address of something in memory, not the thing itself. `->` follows the address to a fact inside.",
  ],
  ["c", "Struct", /\bstruct\s+\w+/, "Several facts about one thing, kept together under one name."],
  [
    "c",
    "Loop",
    /\b(for|while)\s*\(/,
    "Repeats the same lines. The brackets say where to start and when to stop.",
  ],
];

const AT_ONCE = 5;

const groups = (path: string, page: boolean): string[] => {
  const language: Language | undefined = languageOf(path);
  const name = languageName(path);
  if (language === "html") return page ? ["html"] : ["js"];
  if (language === "js")
    return ["js", ...(name === "TypeScript" ? ["ts"] : []), ...(/x$/.test(path) ? ["jsx"] : [])];
  if (name === "C" || name === "C++") return ["c"];
  if (name === "Java") return ["java"];
  return language ? [language] : [];
};

/** Hands out each idea once, on the first piece of code that uses it. */
export function teacher() {
  const taught = new Set<string>();
  return (path: string, lines: string[], from: number, page = false): Idea[] => {
    const known = groups(path, page);
    const out: Idea[] = [];
    // Notes in the code would give false examples, so blank them first.
    const bare = lines
      .join("\n")
      .replace(/("""|''')[\s\S]*?\1|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (m) =>
        m.replace(/[^\n]/g, " "),
      )
      .split("\n");
    const usable = bare.map(
      (l) =>
        l.length < 400 &&
        !/^\s*(\/\/|#(?!include|\[))/.test(l) &&
        !(known.includes("js") && /^\s*import\b.*\{\s*$/.test(l)) &&
        // Lines of a page inside a script are text, not code.
        (!known.includes("js") || known.includes("jsx") || !/^\s*[<$]/.test(l)),
    );
    for (const [language, name, pattern, plain] of IDEAS) {
      if (out.length >= AT_ONCE) break;
      if (!known.includes(language) || taught.has(name)) continue;
      const matches = lines.flatMap((l, i) => (usable[i] && pattern.test(bare[i]!) ? [i] : []));
      // A short line shows the idea best.
      const i = matches
        .slice(0, 40)
        .sort(
          (a, b) =>
            Math.max(24, lines[a]!.trim().length) - Math.max(24, lines[b]!.trim().length) || a - b,
        )[0];
      if (i === undefined) continue;
      taught.add(name);
      out.push({ name, plain, example: lines[i]!.trim().slice(0, 140), line: from + i });
    }
    return out;
  };
}

const LANGUAGES: Record<string, string> = {
  HTML: "Describes what is on a web page: headings, buttons, boxes.",
  CSS: "Describes how the page looks: colours, sizes, spacing.",
  JavaScript: "Makes a web page do things: react to clicks, work things out, change what is shown.",
  TypeScript:
    "JavaScript with notes about what kind of value goes where, which catches mistakes early.",
  Python:
    "A general language that reads almost like English. Popular for data, automation and servers.",
  "Jupyter Notebook": "A document that mixes notes with pieces of Python you run one at a time.",
  Go: "A small, fast language, often used for servers and command-line tools.",
  Rust: "A fast language that is strict about memory, so many crashes can't happen.",
  Java: "A long-lived language where everything is a class. Common in large companies and Android apps.",
  Kotlin: "A shorter, more modern relative of Java. The main language for Android apps.",
  C: "A small, old language close to the machine. Used where speed and control matter.",
  "C++": "C with classes and much more. Used for games, engines and fast programs.",
  "C#": "Microsoft's main language, used for Windows apps, servers and Unity games.",
  PHP: "A language for making web pages on a server.",
  Ruby: "A friendly language, best known for the Rails web framework.",
  Swift: "Apple's language for iPhone and Mac apps.",
  Dart: "The language behind Flutter apps.",
  Shell: "Commands you could type in a terminal, saved in a file.",
  SQL: "Asks a database questions.",
  Vue: "Files that hold one piece of a screen: its markup, its look and its behaviour.",
  Svelte: "Files that hold one piece of a screen: its markup, its look and its behaviour.",
};

/** The languages a project uses, most used first, in plain words. */
export function languagesOf(files: Map<string, string>): Term[] {
  const sizes = new Map<string, number>();
  const add = (name: string, n: number) => sizes.set(name, (sizes.get(name) ?? 0) + n);
  for (const [path, text] of files) {
    const name = languageName(path);
    if (!name) continue;
    if (name !== "HTML") {
      add(name, text.length);
      continue;
    }
    const inside = (tag: string) =>
      [...text.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "gi"))].reduce(
        (n, m) => n + m[1]!.length,
        0,
      );
    const [scripts, styles] = [inside("script"), inside("style")];
    add("HTML", text.length - scripts - styles);
    if (scripts > 60) add("JavaScript", scripts);
    if (styles > 60) add("CSS", styles);
  }
  const total = [...sizes.values()].reduce((n, s) => n + s, 0);
  return [...sizes]
    .filter(([name, n]) => LANGUAGES[name] && n > total * 0.01)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([term]) => ({ term, definition: LANGUAGES[term]! }));
}
