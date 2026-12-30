// Reads Python, Java, Go, Rust, C, C++ and PHP with a real grammar for each,
// and boils every function down to the same few kinds of statement. The code is
// parsed, never run. `tell.ts` turns the statements into plain words.

import type { SyntaxNode, Tree } from "@lezer/common";
import { parser as cpp } from "@lezer/cpp";
import { parser as go } from "@lezer/go";
import { parser as java } from "@lezer/java";
import { parser as php } from "@lezer/php";
import { parser as python } from "@lezer/python";
import { parser as rust } from "@lezer/rust";
import { commas, type Call } from "./phrases";

export type Family = "python" | "java" | "go" | "rust" | "c" | "php";

const PARSERS = { python, java, go, rust, c: cpp, php };
const FAMILIES: Record<string, Family> = {
  py: "python",
  java: "java",
  go: "go",
  rs: "rust",
  c: "c",
  h: "c",
  cc: "c",
  cpp: "c",
  hpp: "c",
  ino: "c",
  php: "php",
};
export const familyOf = (path: string): Family | undefined =>
  FAMILIES[path.slice(path.lastIndexOf(".") + 1).toLowerCase()];

export interface Value {
  text: string;
  call?: Call;
}
interface Span {
  from: number;
  to: number;
}
export type Statement = Span &
  (
    | { is: "if"; branches: { test?: string; first?: Statement[]; body: Statement[] }[] }
    | { is: "each"; item: string; list: string; body: Statement[] }
    | { is: "count"; name: string; test: string; body: Statement[] }
    | { is: "while"; test?: string; body: Statement[] }
    | { is: "choose"; on: string; waits?: boolean; cases: { when?: string; body: Statement[] }[] }
    | {
        is: "try";
        body: Statement[];
        fails: { what?: string; body: Statement[] }[];
        after: Statement[];
      }
    | { is: "with"; what: Value; body: Statement[] }
    | { is: "set"; name: string; value: Value }
    | { is: "change"; name: string; by: string; value: string }
    | { is: "return"; value?: Value }
    | { is: "fail"; value?: Value }
    | { is: "yield"; value: Value }
    | { is: "leave" | "skip" }
    | { is: "print"; value: string }
    | { is: "read"; names: string[] }
    | { is: "do"; value: Value; how?: "later" | "alongside" }
    | { is: "define"; name: string; body: Statement[] }
  );

export interface Field {
  name: string;
  type?: string;
}
export interface Piece extends Span {
  name: string;
  kind: "function" | "class" | "start" | "data";
  /** The class that a method belongs to. */
  owner?: string;
  /** What kind of class: `struct`, `enum`, `interface`, `trait` or `class`. */
  sort?: string;
  bases: string[];
  notes: string[];
  params: string[];
  fields: Field[];
  body: Statement[];
  /** For data: how many entries it has. */
  entries?: number;
}

const BLOCKS =
  /^(Body|Block|CompoundStatement|ConstructorBody|MatchBody|SwitchBlock|SelectBlock|MatchBlock|StatementGroup)$/;
const CALLS =
  /^(CallExpression|CallExpr|MethodInvocation|ObjectCreationExpression|NewExpression|MacroInvocation)$/;
const NOISE = /^(LineComment|BlockComment|Comment|[;:{}(),]|newline|indent|dedent)$/;

export function readTree(path: string, source: string): Piece[] {
  const family = familyOf(path);
  if (!family) return [];
  const tree: Tree = PARSERS[family].parse(source);
  return new Walker(family, source).pieces(tree.topNode);
}

/** The statements of loose code, such as one cell of a notebook. */
export const readLoose = (source: string): Statement[] =>
  new Walker("python", source).many(kids(python.parse(source).topNode));

function kids(node: SyntaxNode): SyntaxNode[] {
  const out: SyntaxNode[] = [];
  for (let n = node.firstChild; n; n = n.nextSibling) out.push(n);
  return out;
}

class Walker {
  private starts: number[] = [0];
  constructor(
    private family: Family,
    private source: string,
  ) {
    for (let i = source.indexOf("\n"); i >= 0; i = source.indexOf("\n", i + 1))
      this.starts.push(i + 1);
  }

  private text(n: SyntaxNode | null | undefined, end = n): string {
    return n && end ? this.source.slice(n.from, end.to) : "";
  }
  /** Lines count from 1. */
  private line(at: number) {
    let low = 0;
    let high = this.starts.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (this.starts[mid]! <= at) low = mid;
      else high = mid - 1;
    }
    return low + 1;
  }
  private span(n: SyntaxNode): Span {
    // A block in Python ends after the line break that closes it.
    const end = n.from + this.source.slice(n.from, n.to).trimEnd().length;
    return { from: this.line(n.from), to: this.line(Math.max(n.from, end)) };
  }

  /* ── Pieces ── */

  pieces(top: SyntaxNode): Piece[] {
    const out: Piece[] = [];
    const loose: SyntaxNode[] = [];
    this.collect(kids(top), out, loose, undefined);
    const body = this.many(loose);
    if (body.length)
      out.push({
        ...this.blank("startup", "start", loose[0]!),
        to: this.span(loose.at(-1)!).to,
        body,
      });
    return out;
  }

  private blank(name: string, kind: Piece["kind"], n: SyntaxNode): Piece {
    return { name, kind, ...this.span(n), bases: [], notes: [], params: [], fields: [], body: [] };
  }

  private collect(
    nodes: SyntaxNode[],
    out: Piece[],
    loose: SyntaxNode[],
    owner: string | undefined,
    notes: string[] = [],
    whole?: SyntaxNode,
  ) {
    for (const n of nodes) {
      const outer = whole ?? n;
      switch (n.name) {
        case "DecoratedStatement": {
          const marks = n.getChildren("Decorator").map((d) => this.text(d).trim());
          this.collect(
            kids(n).filter((k) => k.name !== "Decorator"),
            out,
            loose,
            owner,
            marks,
            n,
          );
          break;
        }
        case "AttributeItem": {
          const marks = n.getChildren("Attribute").map((d) => this.text(d).trim());
          // Rust keeps its tests beside the code.
          if (marks.some((m) => /\btest\b/.test(m))) break;
          this.collect(
            kids(n).filter((k) => k.name !== "Attribute"),
            out,
            loose,
            owner,
            marks,
            n,
          );
          break;
        }
        case "FunctionDefinition":
        case "FunctionDecl":
        case "MethodDecl":
        case "FunctionItem":
        case "MethodDeclaration":
        case "ConstructorDeclaration":
          this.fn(n, outer, out, owner, notes);
          break;
        case "ClassDefinition":
        case "ClassDeclaration":
        case "InterfaceDeclaration":
        case "TraitDeclaration":
        case "EnumDeclaration":
        case "RecordDeclaration":
        case "StructSpecifier":
        case "ClassSpecifier":
        case "UnionSpecifier":
        case "EnumSpecifier":
        case "StructItem":
        case "EnumItem":
        case "TraitItem":
          this.type(n, outer, out, notes);
          break;
        case "TypeDecl":
          for (const spec of n.getChildren("TypeSpec"))
            if (spec.getChild("StructType") ?? spec.getChild("InterfaceType"))
              this.type(spec, outer, out, notes);
          break;
        case "ImplItem": {
          const names = kids(n)
            .filter((k) => /^(TypeIdentifier|GenericType|ScopedTypeIdentifier)$/.test(k.name))
            .map((k) => this.text(k).replace(/<[\s\S]*$/, ""));
          const list = n.getChild("DeclarationList");
          if (list) this.collect(kids(list), out, loose, names.at(-1));
          break;
        }
        case "ModItem":
        case "NamespaceDefinition":
        case "LinkageSpecification":
        case "TemplateDeclaration":
        case "DeclarationList":
          if (!(n.name === "ModItem" && /\bmod\s+tests?\b/.test(this.text(n).slice(0, 40))))
            this.collect(kids(n), out, loose, owner);
          break;
        case "AssignStatement": {
          const name = this.text(n.firstChild);
          const value = n.lastChild!;
          if (/^[A-Z][A-Z0-9_]{2,}$/.test(name) && !owner) {
            const list = /^(Array|Dictionary|Set|Tuple)Expression$/.test(value.name);
            const items = commas(this.text(value).slice(1, -1));
            const data = this.blank(name, "data", n);
            if (list) data.entries = items.length;
            const first = kids(value).find((k) => k.name === "DictionaryExpression");
            if (first)
              data.fields = commas(this.text(first).slice(1, -1)).flatMap((k) => {
                const key = /^["'](\w+)["']\s*:/.exec(k)?.[1];
                return key ? [{ name: key }] : [];
              });
            out.push(data);
            // Settings read from outside are worth a step too.
            if (!list) loose.push(n);
          } else loose.push(n);
          break;
        }
        default:
          // Outside Python and PHP, nothing at the top of a file runs by itself.
          if ((this.family === "python" || this.family === "php") && !NOISE.test(n.name))
            loose.push(n);
      }
    }
  }

  private fn(
    n: SyntaxNode,
    outer: SyntaxNode,
    out: Piece[],
    owner: string | undefined,
    notes: string[],
  ) {
    const declared = this.deep(n, /^FunctionDeclarator$/);
    const nameNode =
      this.family === "c"
        ? declared?.firstChild
        : (n.getChild("VariableName") ??
          n.getChild("DefName") ??
          n.getChild("FieldName") ??
          n.getChild("BoundIdentifier") ??
          n.getChild("Definition") ??
          n.getChild("Name"));
    let name = this.text(nameNode);
    const block = kids(n).find((k) => BLOCKS.test(k.name));
    if (!name || !block) return;
    if (this.family === "go" && n.name === "MethodDecl")
      owner = /([A-Z_a-z]\w*)(?:\[[^\]]*\])?\s*\)$/.exec(this.text(n.getChild("Parameters")))?.[1];
    if (name.includes("::")) {
      owner = name.split("::").at(-2);
      name = name.split("::").at(-1)!;
    }
    // Two versions of one function that only exist for the type checker.
    if (notes.some((m) => /\boverload\b/.test(m))) return;
    const piece = this.blank(
      name,
      name === "main" && this.family !== "python" && !(owner && this.family !== "java")
        ? "start"
        : "function",
      outer,
    );
    piece.owner = owner;
    piece.notes = [...notes, ...this.marks(n)];
    piece.params = this.params(declared ?? n);
    piece.body = this.block(block, true);
    out.push(piece);
  }

  private marks(n: SyntaxNode) {
    const m = n.getChild("Modifiers");
    return m
      ? kids(m)
          .filter((k) => /Annotation$/.test(k.name))
          .map((k) => this.text(k))
      : [];
  }

  private params(n: SyntaxNode): string[] {
    const lists = kids(n).filter((k) =>
      /^(ParamList|FormalParameters|Parameters|ParameterList)$/.test(k.name),
    );
    // A Go method lists the value it belongs to first.
    const list = n.name === "MethodDecl" ? lists[1] : lists[0];
    if (!list) return [];
    if (this.family === "python") {
      const out: string[] = [];
      let fresh = true;
      for (const k of kids(list)) {
        if (k.name === ",") fresh = true;
        else if (fresh && k.name === "VariableName") {
          out.push(this.text(k));
          fresh = false;
        }
      }
      return out.filter((p) => p !== "self" && p !== "cls");
    }
    return kids(list)
      .filter((k) => /Parameter(Declaration)?$/.test(k.name) && k.name !== "SelfParameter")
      .flatMap((k) => {
        const names = kids(k).filter((x) =>
          /^(DefName|Definition|BoundIdentifier|Identifier|VariableName)$/.test(x.name),
        );
        const found =
          names.length > 0
            ? names
            : [this.deep(k, /^(Identifier|BoundIdentifier)$/)].filter((x): x is SyntaxNode => !!x);
        return found.map((x) => this.text(x).replace(/^\$/, ""));
      });
  }

  private type(n: SyntaxNode, outer: SyntaxNode, out: Piece[], notes: string[]) {
    const name = this.text(
      n.getChild("Definition") ??
        n.getChild("TypeIdentifier") ??
        n.getChild("DefName") ??
        n.getChild("VariableName") ??
        n.getChild("Name"),
    );
    if (!name) return;
    const piece = this.blank(name, "class", outer);
    piece.sort = /^(Interface|Trait)/.test(n.name)
      ? "interface"
      : /^Enum/.test(n.name)
        ? "enum"
        : /^(Struct|Record)|TypeSpec/.test(n.name)
          ? "struct"
          : "class";
    piece.notes = [...notes, ...this.marks(n)];
    piece.bases = kids(n)
      .filter((k) =>
        /^(ArgList|Superclass|SuperInterfaces|BaseClause|BaseClassClause|ClassInterfaceClause)$/.test(
          k.name,
        ),
      )
      .flatMap((k) =>
        commas(this.text(k).replace(/^\(|\)$|^(extends|implements|:)\s*/g, "")).map((b) =>
          b.replace(/^(public|private|protected)\s+/, ""),
        ),
      )
      .filter((b) => !b.includes("="));
    out.push(piece);
    const at = out.length;
    const holder =
      kids(n).find((k) => /Body|List$/.test(k.name) && k.name !== "ArgList") ??
      n.getChild("StructType")?.getChild("StructBody") ??
      n.getChild("InterfaceType")?.getChild("InterfaceBody");
    if (n.getChild("InterfaceType")) piece.sort = "interface";
    for (const c of n.getChild("RecordHeader")?.getChildren("RecordComponent") ?? [])
      piece.fields.push({
        name: this.text(c.getChild("Definition")),
        type: this.text(c.firstChild),
      });
    if (!holder) return;
    for (const k of kids(holder)) this.member(k, piece);
    // Methods are pieces of their own, named after the class.
    const loose: SyntaxNode[] = [];
    this.collect(
      kids(holder).filter((k) => !/^AssignStatement$/.test(k.name)),
      out,
      loose,
      name,
    );
    // Python often lists what an object holds only where it is set up.
    if (this.family === "python" && !piece.fields.length) {
      const setup = out.slice(at).find((p) => p.owner === name && p.name === "__init__");
      for (const s of setup?.body ?? [])
        if (s.is === "set" && /^self\.\w+$/.test(s.name))
          piece.fields.push({ name: s.name.slice(5) });
    }
  }

  private member(k: SyntaxNode, piece: Piece) {
    const add = (name: string, type?: string) => {
      if (name && !piece.fields.some((f) => f.name === name)) piece.fields.push({ name, type });
    };
    switch (k.name) {
      case "AssignStatement": {
        const name = this.text(k.getChild("VariableName"));
        if (/^(__\w+__|model_config|objects)$/.test(name)) {
          if (name === "__tablename__") piece.notes.push("table");
          return;
        }
        add(name, this.text(k.lastChild));
        return;
      }
      case "FieldDeclaration":
      case "FieldDecl":
      case "PropertyDeclaration": {
        if (/\bstatic\b/.test(this.text(k.getChild("Modifiers")))) return;
        const type = this.text(
          k.getChild("PrimitiveType") ?? k.getChild("TypeName") ?? k.getChild("GenericType"),
        );
        const names = [
          ...k.getChildren("FieldName"),
          ...k.getChildren("FieldIdentifier"),
          ...k.getChildren("VariableDeclarator").map((v) => v.firstChild!),
        ];
        const pointer = this.deep(k, /^FieldIdentifier$/);
        if (!names.length && pointer && !this.deep(k, /^FunctionDeclarator$/)) names.push(pointer);
        names.forEach((x) => add(this.text(x).replace(/^\$/, ""), type));
        return;
      }
      case "EnumConstant":
      case "EnumVariant":
      case "Enumerator":
        add(this.text(k.getChild("Definition") ?? k.firstChild));
        return;
      case "MethodElem":
        add(this.text(k.getChild("FieldName")));
        return;
      case "MethodDeclaration":
      case "FunctionItem":
        if (piece.sort === "interface")
          add(
            this.text(
              k.getChild("Definition") ?? k.getChild("BoundIdentifier") ?? k.getChild("Name"),
            ),
          );
    }
  }

  private deep(n: SyntaxNode, name: RegExp): SyntaxNode | undefined {
    for (const k of kids(n)) {
      if (name.test(k.name)) return k;
      if (BLOCKS.test(k.name) || k.name === "ParameterList") continue;
      const found = this.deep(k, name);
      if (found) return found;
    }
    return undefined;
  }

  /* ── Statements ── */

  many(nodes: SyntaxNode[]): Statement[] {
    return nodes.flatMap((n) => this.one(n));
  }

  /** The statements of a block. In Rust, the last value in a function is what it gives back. */
  private block(n: SyntaxNode | undefined, whole = false): Statement[] {
    if (!n) return [];
    if (!BLOCKS.test(n.name)) return this.one(n);
    const inside = kids(n);
    const out = this.many(inside);
    const last = inside.filter((k) => !NOISE.test(k.name)).at(-1);
    if (whole && this.family === "rust" && last && !/Statement$|^LetDeclaration$/.test(last.name)) {
      const said = out.at(-1);
      if (said?.is === "do")
        out[out.length - 1] = { is: "return", value: said.value, ...this.span(last) };
      else if (!said || !/Expression$/.test(last.name) || said.from < this.span(last).from)
        out.push({ is: "return", value: this.value(last), ...this.span(last) });
    }
    return out;
  }

  private value(n: SyntaxNode | null | undefined): Value {
    if (!n) return { text: "" };
    const text = this.text(n);
    let c: SyntaxNode | null = n;
    for (let i = 0; c && i < 6; i++) {
      if (
        /^(AwaitExpression|TryExpression|ParenthesizedExpression|ReferenceExpression|UnaryExp|CastExpression)$/.test(
          c.name,
        )
      )
        c =
          kids(c)
            .filter((k) => /[A-Z]/.test(k.name[0]!) && k.name !== "TypeName")
            .at(-1) ?? null;
      else if (CALLS.test(c.name)) {
        // `.unwrap()` and friends only say what to do if it fails.
        const target: SyntaxNode | null = c.firstChild;
        const inner: SyntaxNode | null | undefined = target?.firstChild;
        if (
          target?.name === "FieldExpression" &&
          inner &&
          /\.(unwrap|expect|clone|into|as_ref|unwrap_or_default|with_context|context|await)$/.test(
            this.text(target),
          )
        )
          c = inner;
        else break;
      } else break;
    }
    return { text, call: c && CALLS.test(c.name) ? this.call(c) : undefined };
  }

  private call(n: SyntaxNode): Call {
    const args = kids(n).find((k) =>
      /^(ArgList|Arguments|ArgumentList|ParenthesizedTokens|BracketedTokens|BracedTokens)$/.test(
        k.name,
      ),
    );
    const text = this.text(n).replace(/;\s*$/, "");
    if (!args) return { path: text, args: [], text };
    return {
      path: this.source
        .slice(n.from, args.from)
        .replace(/\s+/g, " ")
        .replace(/\s*(\.|->|::)\s*/g, "$1")
        .trim(),
      args: commas(this.source.slice(args.from + 1, args.to - 1)),
      text,
    };
  }

  private one(n: SyntaxNode): Statement[] {
    const at = this.span(n);
    const all = kids(n);
    const has = (name: string) => all.find((k) => k.name === name);
    const between = (from: string, to: SyntaxNode | undefined) => {
      const a = has(from);
      return a && to ? this.source.slice(a.to, to.from).trim() : "";
    };
    const body = all.find((k) => BLOCKS.test(k.name));
    switch (n.name) {
      case "Body":
      case "Block":
      case "CompoundStatement":
      case "StatementGroup":
      case "LabeledStatement":
      case "UnsafeBlock":
      case "SynchronizedStatement":
        return this.many(all.filter((k) => !/Parenthesized|LabelName|Label$/.test(k.name)));
      case "DecoratedStatement":
        return this.many(all.filter((k) => k.name !== "Decorator"));

      case "IfStatement":
      case "IfExpression":
        return [{ is: "if", branches: this.branches(n), ...at }];

      case "ForStatement":
      case "ForeachStatement":
      case "ForExpression":
      case "EnhancedForStatement":
      case "ForRangeLoop":
        return [{ ...this.loop(n, all, body), ...at } as Statement];

      case "WhileStatement":
      case "WhileExpression":
      case "LoopExpression":
      case "DoStatement": {
        const inner = body ?? all.at(-1)!;
        const test =
          n.name === "LoopExpression"
            ? undefined
            : n.name === "DoStatement"
              ? this.text(has("ParenthesizedExpression"))
              : between("while", inner);
        return [
          {
            is: "while",
            test: !test || /^\(?\s*(True|true|1)\s*\)?$/.test(test) ? undefined : test,
            body: this.block(inner),
            ...at,
          },
        ];
      }

      case "SwitchStatement":
      case "TypeSwitchStatement":
      case "SelectStatement":
      case "MatchStatement":
      case "MatchExpression":
      case "SwitchExpression":
        return [this.choice(n, all, body, at)];

      case "TryStatement":
      case "TryWithResourcesStatement":
        return [this.attempt(all, at)];

      case "WithStatement": {
        const what = all.find((k) => !["with", "async"].includes(k.name));
        return [{ is: "with", what: this.value(what), body: this.block(body), ...at }];
      }

      case "ReturnStatement":
      case "ReturnExpression":
        return [this.after("return", all, at)];
      case "RaiseStatement":
      case "ThrowStatement":
      case "ThrowExpression":
        return [this.after("fail", all, at)];
      case "YieldStatement":
      case "YieldExpression":
        return [{ is: "yield", value: this.rest(all), ...at }];
      case "GotoStatement":
        return [{ is: all[0]?.name === "continue" ? "skip" : "leave", ...at }];
      case "BreakStatement":
      case "BreakExpression":
        return [{ is: "leave", ...at }];
      case "ContinueStatement":
      case "ContinueExpression":
        return [{ is: "skip", ...at }];

      case "FunctionDefinition":
      case "FunctionItem": {
        const name = this.text(
          n.getChild("VariableName") ?? n.getChild("BoundIdentifier") ?? n.getChild("Name"),
        );
        return body && name ? [{ is: "define", name, body: this.block(body, true), ...at }] : [];
      }

      case "EchoStatement":
        return [{ is: "print", value: this.rest(all).text, ...at }];
      case "DeferStatement":
        return this.simple(all.at(-1), at, "later");
      case "GoStatement":
        return this.simple(all.at(-1), at, "alongside");
      case "ExpressionStatement":
      case "ExprStatement": {
        const inner = all.find((k) => !NOISE.test(k.name));
        if (!inner) return [];
        return this.one(inner).map((s) => ({ ...s, ...(s.from === at.from ? at : {}) }));
      }
      case "AwaitExpression":
      case "TryExpression":
      case "ParenthesizedExpression": {
        const inner = all.find((k) => /^[A-Z]/.test(k.name));
        return inner && !/^(VariableName|Identifier)$/.test(inner.name) ? this.one(inner) : [];
      }

      case "AssignStatement":
      case "UpdateStatement":
      case "Assignment":
      case "AssignmentExpression":
      case "UpdateExpression":
      case "IncDecStatement":
        return this.assignment(n, all, at);
      case "LocalVariableDeclaration":
      case "Declaration":
      case "VarDecl":
      case "ConstDecl":
      case "LetDeclaration":
        return this.declaration(n, all, at);

      default:
        if (CALLS.test(n.name)) return this.simple(n, at);
        if (n.name === "BinaryExpression" && /^(std::)?cin\b/.test(this.text(n)))
          return [
            {
              is: "read",
              names: this.text(n)
                .split(">>")
                .slice(1)
                .map((x) => x.trim()),
              ...at,
            },
          ];
        if (n.name === "BinaryExpression" && /\bcout\b/.test(this.text(n).slice(0, 12)))
          return [
            {
              is: "print",
              value: this.text(n)
                .replace(/^(std::)?cout\s*<<\s*/, "")
                .replace(/\s*<<\s*((std::)?endl|"\\n")\s*$/, ""),
              ...at,
            },
          ];
        return [];
    }
  }

  private simple(n: SyntaxNode | undefined, at: Span, how?: "later" | "alongside"): Statement[] {
    if (!n) return [];
    const value = this.value(n);
    if (!value.call) return [];
    const { path, args } = value.call;
    if (
      !how &&
      /^(print|println!?|eprintln!|print!|eprint!|fmt\.Print(ln|f)?|System\.(out|err)\.print(ln|f)?|print_r|var_dump)$/.test(
        path,
      )
    )
      return args.length ? [{ is: "print", value: args.join(", "), ...at }] : [];
    return [{ is: "do", value, how, ...at }];
  }

  private rest(all: SyntaxNode[]): Value {
    const parts = all.slice(1).filter((k) => k.name !== ";");
    if (!parts.length) return { text: "" };
    if (parts.length === 1) return this.value(parts[0]);
    const text = this.source.slice(parts[0]!.from, parts.at(-1)!.to);
    // `raise X from e`
    return { text, call: parts[1]?.name === "from" ? this.value(parts[0]).call : undefined };
  }
  private after(is: "return" | "fail", all: SyntaxNode[], at: Span): Statement {
    const value = this.rest(all);
    return { is, value: value.text ? value : undefined, ...at };
  }

  private branches(n: SyntaxNode): { test?: string; first?: Statement[]; body: Statement[] }[] {
    const out: { test?: string; first?: Statement[]; body: Statement[] }[] = [];
    let test: SyntaxNode[] = [];
    let open: "test" | "body" | "else" | undefined;
    for (const k of kids(n)) {
      if (/^(if|elif|elseif)$/.test(k.name)) {
        open = "test";
        test = [];
      } else if (k.name === "else") open = "else";
      else if (NOISE.test(k.name) && k.name !== ";") continue;
      else if (open === "else") {
        if (/^If/.test(k.name)) out.push(...this.branches(k));
        else out.push({ body: this.block(k) });
        open = undefined;
      } else if (open === "body" || BLOCKS.test(k.name)) {
        const semi = test.findIndex((t) => t.name === ";");
        const checks = test.slice(semi + 1);
        out.push({
          test: this.text(checks[0], checks.at(-1)),
          // Go can do something first and check it on the same line.
          first: semi > 0 ? this.many(test.slice(0, semi)) : undefined,
          body: this.block(k),
        });
        open = undefined;
      } else {
        test.push(k);
        if (
          /^(ParenthesizedExpression|ConditionClause)$/.test(k.name) &&
          /^(java|c|php)$/.test(this.family)
        )
          open = "body";
      }
    }
    return out;
  }

  private loop(n: SyntaxNode, all: SyntaxNode[], block: SyntaxNode | undefined) {
    const inner = block ?? all.at(-1)!;
    const body = this.block(inner);
    const spec = all.find(
      (k) => k.name === "ForSpec" || k.name === "ForClause" || k.name === "RangeClause",
    );
    const head = spec
      ? this.text(spec).replace(/^\(|\)$/g, "")
      : this.source
          .slice(all[0]!.to, inner.from)
          .trim()
          .replace(/^\(|\)$/g, "");
    if (this.family === "python" || this.family === "rust") {
      const m = /^([\s\S]+?)\s+in\s+([\s\S]+)$/.exec(head);
      return { is: "each", item: m?.[1] ?? "item", list: m?.[2]?.replace(/:$/, "") ?? head, body };
    }
    if (this.family === "go") {
      const m = /^(?:(.+?)\s*:?=\s*)?range\s+([\s\S]+)$/.exec(head);
      if (m)
        return { is: "each", item: (m[1] ?? "item").replace(/^_\s*,\s*/, ""), list: m[2]!, body };
      if (!head) return { is: "while", body };
      if (!head.includes(";")) return { is: "while", test: head, body };
    }
    if (n.name === "ForeachStatement") {
      const m = /^([\s\S]+?)\s+as\s+([\s\S]+)$/.exec(head);
      return {
        is: "each",
        item: m?.[2]?.replace(/^.*=>\s*/, "") ?? "item",
        list: m?.[1] ?? head,
        body,
      };
    }
    if (n.name === "EnhancedForStatement" || n.name === "ForRangeLoop") {
      const m = /^[\s\S]*?([\w[\], ]+?)\s*:\s*(?!:)([\s\S]+)$/.exec(head);
      return {
        is: "each",
        item: m?.[1]?.trim().split(/\s+/).at(-1) ?? "item",
        list: m?.[2] ?? head,
        body,
      };
    }
    const [start = "", test = ""] = head.split(";");
    const name = /(\$?\w+)\s*:?=/.exec(start)?.[1];
    if (!test.trim() && !name) return { is: "while", body };
    return name
      ? { is: "count", name, test: test.trim(), body }
      : { is: "while", test: test.trim(), body };
  }

  private choice(
    n: SyntaxNode,
    all: SyntaxNode[],
    block: SyntaxNode | undefined,
    at: Span,
  ): Statement {
    const on = block
      ? this.source
          .slice(all[0]!.to, block.from)
          .trim()
          .replace(/^\(([\s\S]*)\)$/, "$1")
      : "";
    const cases: { when?: string; body: Statement[] }[] = [];
    let labels: string[] = [];
    let other = false;
    let open = false;
    const label = (text: string) => {
      if (open) labels = [];
      if (open) other = false;
      open = false;
      const t = text
        .replace(/^case\b\s*/, "")
        .replace(/:$/, "")
        .trim();
      if (/^default\b|^_$/.test(t)) other = true;
      else labels.push(t);
    };
    const put = (body: Statement[]) => {
      const kept = body.filter((s) => s.is !== "leave");
      if (!open)
        cases.push({ when: other && !labels.length ? undefined : labels.join(", "), body: [] });
      open = true;
      cases.at(-1)!.body.push(...kept);
    };
    for (const k of block ? kids(block) : []) {
      if (k.name === "SwitchLabel" || k.name === "Case") label(this.text(k));
      else if (k.name === "CaseStatement" || k.name === "DefaultStatement") {
        const inside = kids(k);
        const from = inside.findIndex((x) => /Statement$|^Declaration$/.test(x.name));
        const head = from < 0 ? this.text(k) : this.source.slice(k.from, inside[from]!.from);
        label(head.trim());
        if (from >= 0) put(this.many(inside.slice(from)));
      } else if (k.name === "SwitchRule") {
        const inside = kids(k);
        label(this.text(k.getChild("SwitchLabel")));
        put(this.many(inside.slice(1)));
      } else if (k.name === "MatchClause") {
        const inner = kids(k).find((x) => x.name === "Body");
        label(this.source.slice(k.from, inner?.from ?? k.to));
        put(this.block(inner));
      } else if (k.name === "MatchArm") {
        const arrow = kids(k).find((x) => x.name === "=>");
        const result = arrow?.nextSibling ?? undefined;
        label(this.source.slice(k.from, arrow?.from ?? k.to).trim());
        const body = this.block(result, true);
        put(
          body.length || !result || BLOCKS.test(result.name)
            ? body
            : [{ is: "return", value: this.value(result), ...this.span(result) }],
        );
      } else if (!NOISE.test(k.name)) put(this.one(k));
    }
    return { is: "choose", on, waits: n.name === "SelectStatement", cases, ...at };
  }

  private attempt(all: SyntaxNode[], at: Span): Statement {
    const s = {
      is: "try" as const,
      body: [] as Statement[],
      fails: [] as { what?: string; body: Statement[] }[],
      after: [] as Statement[],
    };
    let mode = "try";
    let what: string | undefined;
    for (const k of all) {
      if (/^(try|except|finally|else|catch)$/.test(k.name)) {
        mode = k.name;
        what = undefined;
      } else if (k.name === "ResourceSpecification")
        for (const r of k.getChildren("Resource"))
          s.body.push({
            is: "set",
            name: this.text(r.getChild("Definition")),
            value: this.value(r.lastChild),
            ...this.span(r),
          });
      else if (k.name === "CatchClause")
        s.fails.push({
          what: this.text(this.deep(k, /^(CatchType|TypeIdentifier)$/)) || undefined,
          body: this.block(kids(k).find((x) => BLOCKS.test(x.name))),
        });
      else if (k.name === "FinallyClause")
        s.after = this.block(kids(k).find((x) => BLOCKS.test(x.name)));
      else if (BLOCKS.test(k.name)) {
        if (mode === "try" || mode === "else") s.body.push(...this.block(k));
        else if (mode === "finally") s.after = this.block(k);
        else s.fails.push({ what, body: this.block(k) });
      } else if ((mode === "except" || mode === "catch") && !what && !NOISE.test(k.name))
        what = this.text(k);
    }
    return { ...s, ...at };
  }

  private assignment(n: SyntaxNode, all: SyntaxNode[], at: Span): Statement[] {
    const isOp = (k: SyntaxNode) => /^(AssignOp|UpdateOp|IncDecOp|ArithOp|=)$/.test(k.name);
    const text = this.text(n).replace(/;\s*$/, "");
    const step = /^(\+\+|--)?\s*([\s\S]+?)\s*(\+\+|--)?$/.exec(text);
    if (step && (step[1] ?? step[3]))
      return [
        {
          is: "change",
          name: step[2]!,
          by: (step[1] ?? step[3])!.startsWith("+") ? "+" : "-",
          value: "1",
          ...at,
        },
      ];
    const op = all.findLast(isOp);
    const right = all.filter((k) => k.name !== ";").at(-1)!;
    const first = all[0]!;
    if (!op) {
      // C's grammar leaves the plain `=` out of the tree.
      return this.set(this.text(first), right, at);
    }
    const sign = this.text(op);
    const stop = all.find((k) => k.name === "TypeDef") ?? all.find(isOp)!;
    const name = this.source.slice(first.from, stop.from).trim();
    if (sign !== "=" && sign !== ":=")
      return [
        {
          is: "change",
          name,
          by: sign.replace(/=$/, ""),
          value: this.source.slice(op.to, right.to).trim(),
          ...at,
        },
      ];
    const start = op.nextSibling ?? right;
    return this.set(
      name,
      start.from === right.from ? right : undefined,
      at,
      this.source.slice(start.from, right.to),
    );
  }

  /** `let x = match …` and `x = if …` read better as the choice itself. */
  private set(name: string, right: SyntaxNode | undefined, at: Span, text = ""): Statement[] {
    if (
      right &&
      /^(MatchExpression|IfExpression|SwitchExpression|LoopExpression)$/.test(right.name)
    ) {
      const put = (list: Statement[]): Statement[] =>
        list.map((s, i) => {
          if (i < list.length - 1) return s;
          if (s.is === "if")
            return { ...s, branches: s.branches.map((b) => ({ ...b, body: put(b.body) })) };
          if (s.is === "choose")
            return { ...s, cases: s.cases.map((c) => ({ ...c, body: put(c.body) })) };
          if (s.is === "return" || s.is === "do")
            return { is: "set", name, value: s.value ?? { text: "" }, from: s.from, to: s.to };
          return s;
        });
      return this.one(right).map((s) => {
        if (s.is === "choose")
          return { ...s, cases: s.cases.map((c) => ({ ...c, body: put(c.body) })), ...at };
        if (s.is === "if")
          return { ...s, branches: s.branches.map((b) => ({ ...b, body: put(b.body) })), ...at };
        return s;
      });
    }
    return [{ is: "set", name, value: right ? this.value(right) : { text }, ...at }];
  }

  private declaration(n: SyntaxNode, all: SyntaxNode[], at: Span): Statement[] {
    if (n.name === "LetDeclaration") {
      const eq = all.find((k) => k.name === "=");
      const value = eq?.nextSibling;
      if (!eq || !value) return [];
      const name = this.source
        .slice(all[0]!.to, eq.from)
        .replace(/\bmut\b\s*/g, "")
        .replace(/:[^:=]*$/, "")
        .trim();
      return this.set(name, value, at);
    }
    if (n.name === "VarDecl" || n.name === "ConstDecl") {
      const specs = [...n.getChildren("VarSpec"), ...n.getChildren("ConstSpec")];
      return (specs.length ? specs : [n]).flatMap((s) => {
        const inside = kids(s);
        const eq = inside.find((k) => k.name === "=" || k.name === ":=");
        const names = s.getChildren("DefName").map((d) => this.text(d).trim());
        if (!eq?.nextSibling || !names.length) return [];
        const right = eq.nextSibling;
        const last = inside.at(-1)!;
        return this.set(
          names.join(", "),
          right.to === last.to ? right : undefined,
          at,
          this.source.slice(right.from, last.to),
        );
      });
    }
    return all
      .filter((k) => /^(VariableDeclarator|InitDeclarator)$/.test(k.name))
      .flatMap((d) => {
        const inside = kids(d);
        const last = inside.at(-1)!;
        if (inside.length < 2) return [];
        const name = this.text(inside[0]).replace(/^[*&\s]+/, "");
        // `vector<int> v(3)` makes `v` without an equals sign.
        if (last.name === "ArgumentList") return [];
        return this.set(name, last, at);
      });
  }
}
