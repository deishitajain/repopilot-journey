// What well-known library calls do, in plain words. `db.session.commit()` means
// nothing to a beginner. "Saves the changes to the database" does.
//
// Each phrase starts with a verb and has no full stop, so it can be used three
// ways: on its own, with "as `name`" after it, or as what a function gives back.

import { clip } from "./parts";

export interface Call {
  /** The names before the brackets, such as `db.session.commit`. */
  path: string;
  /** The text between the brackets, split at the commas. */
  args: string[];
  /** The whole call. */
  text: string;
}

type Family = "js" | "python" | "java" | "go" | "rust" | "c" | "php";
type Say = string | ((c: Call, m: RegExpExecArray) => string | undefined);
type Phrase = [family: Family | "any", path: RegExp, says: Say];

const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const code = (text: string | undefined, max = 48) =>
  text ? `\`${clip(flat(text).replace(/`/g, "'"), max)}\`` : "it";

/** Splits at commas that aren't inside brackets or quotes. */
export function commas(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = "";
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (/["'`]/.test(c)) quote = c;
    else if (/[([{]/.test(c)) depth++;
    else if (/[)\]}]/.test(c)) depth--;
    else if (c === "," && !depth) {
      out.push(text.slice(from, i).trim());
      from = i + 1;
    }
  }
  return [...out, text.slice(from).trim()].filter(Boolean);
}

/** The words inside a quoted text, if that is all it is. */
export const quoted = (text: string | undefined): string | undefined => {
  const m = /^(?:[rRfFbBuU]{0,2}|_l?\(|gettext\()(["'`])((?:\\.|(?!\1)[^\\])*)\1\)?$/s.exec(
    text?.trim() ?? "",
  );
  return m ? flat(m[2]!.replace(/\\n/g, " ")) : undefined;
};
/** Quoted text as a person would write it, or the code when it is worked out as it runs. */
/** `{ id: user.id, name: user.name }` is easier to take in as `id` and `name`. */
export const facts = (text: string | undefined) => {
  const names = /^\s*\{[\s\S]*\}\s*$/.test(text ?? "") ? keys(text) : [];
  if (names.length < 2) return undefined;
  const shown = names.slice(0, names.length > 6 ? 5 : 6).map((k) => code(k));
  return and(names.length > 6 ? [...shown, `${names.length - 5} more`] : shown);
};
const words = (text: string | undefined, max = 60) => {
  const named = facts(text);
  if (named) return named;
  const q = quoted(text);
  return q && !/\$\{|\{\w/.test(q) ? `“${clip(q, max)}”` : code(text, max);
};
const place = (text: string | undefined) => {
  const q = quoted(text);
  return q ? `\`${clip(q, 48)}\`` : code(text);
};

/** The keys of `{ email, name: x }`, or of the `where` inside it. */
function keys(text: string | undefined): string[] {
  const inside = /\bwhere\s*:\s*(\{[\s\S]*)/.exec(text ?? "")?.[1] ?? text ?? "";
  const m = /^\{([\s\S]*?)\}*$/.exec(inside.trim());
  if (!m) return [];
  return commas(m[1]!)
    .map((k) => /^["']?([\w$]+)["']?\s*(?::|$)/.exec(k)?.[1])
    .filter((k, i, all): k is string => !!k && k !== "$or" && k !== "OR" && all.indexOf(k) === i);
}
const and = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : (items[0] ?? "");
const by = (text: string | undefined) => {
  const found = keys(text).slice(0, 3);
  return found.length ? ` by ${and(found.map((k) => code(k)))}` : "";
};
/** `username=x` arguments, as in Django and SQLAlchemy. */
const having = (args: string[]) => {
  const named = args.map((a) => /^(\w+)\s*=(?!=)/.exec(a)?.[1]).filter((k): k is string => !!k);
  if (named.length) return ` by ${and(named.slice(0, 3).map((n) => code(n.replace(/__/g, "."))))}`;
  return args[0] ? ` where ${code(args[0], 70)}` : "";
};
const within = (text: string, name: string) => {
  const at = text.search(new RegExp(`\\.${name}\\s*\\(`));
  if (at < 0) return undefined;
  const from = text.indexOf("(", at) + 1;
  let depth = 1;
  let i = from;
  for (; i < text.length && depth; i++)
    depth += /[([{]/.test(text[i]!) ? 1 : /[)\]}]/.test(text[i]!) ? -1 : 0;
  return commas(text.slice(from, i - 1));
};

/** A database question written as a chain, in SQLAlchemy or Django. */
function pythonQuery({ text, path, args }: Call): string | undefined {
  const table =
    /\bselect\(\s*([A-Z]\w*)/.exec(text)?.[1] ??
    /\b([A-Z]\w*)\.(?:query|objects)\b/.exec(text)?.[1] ??
    /\bquery\(\s*([A-Z]\w*)/.exec(text)?.[1];
  if (!table) return undefined;
  if (/\.objects\.create$/.test(path)) return `Adds a new ${code(table)} to the database`;
  if (/\.(count|exists)$/.test(path))
    return path.endsWith("count")
      ? `Counts the ${code(table)} entries in the database`
      : `Checks whether the database has such a ${code(table)}`;
  if (/\.delete$/.test(path)) return `Deletes ${code(table)} entries from the database`;
  const where = within(text, "filter_by") ?? within(text, "where") ?? within(text, "filter");
  const one = /\.(get|first|one|one_or_none|scalar|scalar_one\w*|get_or_404|first_or_404)$/.test(
    path,
  );
  const last = one && !where && !/first|scalar|one/.test(path) ? having(args) : "";
  return `Looks up ${one ? "one" : "the"} ${code(table)}${one ? "" : " entries"} in the database${where ? having(where) : last}`;
}

const PHRASES: Phrase[] = [
  /* ── JavaScript on a server ── */
  [
    "js",
    /^Object\.create$/,
    ({ args }) =>
      args[0] === "null" ? "Makes an empty object" : `Makes a copy built on ${code(args[0])}`,
  ],
  ["js", /^(express|fastify|new Hono|new Koa)$/i, "Makes the web server"],
  ["js", /^express\.Router$|^Router$/, "Makes a group of web addresses"],
  [
    "js",
    /\.listen$/,
    (c) =>
      `Starts listening for visitors${c.args[0] && !/^\(|=>/.test(c.args[0]) ? ` on port ${code(c.args[0])}` : ""}`,
  ],
  [
    "js",
    /^(app|server|router|\w*[rR]outer)\.use$/,
    ({ args }) => {
      const first = quoted(args[0]);
      const what = args.at(-1) ?? "";
      if (first && args.length > 1) {
        const file = /^require\(\s*["'`](?:.*\/)?([\w.-]+)["'`]\s*\)/.exec(what)?.[1];
        return `Sends every address under \`${first}\` to ${file ? `the code in \`${file}\`` : code(what)}`;
      }
      if (/cors/.test(what)) return "Lets pages from other websites ask this server for data";
      if (/json\(|urlencoded/.test(what)) return "Unpacks the data that visitors send";
      if (/static/.test(what)) return "Hands out plain files, such as images and pages";
      if (/session/i.test(what)) return "Remembers each visitor between requests";
      if (/helmet/.test(what)) return "Adds safety settings to every answer";
      if (/morgan|logger/i.test(what)) return "Notes every request in the log";
      return `Runs ${code(what)} on every request first`;
    },
  ],
  ["js", /^(res|response)(\.\w+\(.*\))*\.json$/s, (c) => answer(c)],
  ["js", /^(res|response)(\.\w+\(.*\))*\.(send|end)$/s, (c) => answer(c)],
  ["js", /^(res|response)(\.\w+\(.*\))*\.sendStatus$/s, (c) => `Answers with ${status(c.args[0])}`],
  [
    "js",
    /^(res|response)(\.\w+\(.*\))*\.status$/s,
    (c) => `Sets the answer to ${status(c.args[0])}`,
  ],
  [
    "js",
    /^(res|response)(\.\w+\(.*\))*\.redirect$/s,
    (c) => `Sends the visitor to ${place(c.args.at(-1))}`,
  ],
  ["js", /^(res|response)\.render$/, (c) => `Answers with the page ${place(c.args[0])}`],
  ["js", /^(res|response)\.sendFile$/, (c) => `Answers with the file ${place(c.args[0])}`],
  [
    "js",
    /^(res|response)\.cookie$/,
    (c) => `Leaves a cookie called ${place(c.args[0])} in the visitor's browser`,
  ],
  ["js", /^(NextResponse|Response)\.json$/, (c) => answer(c)],
  [
    "js",
    /^next$/,
    (c) =>
      c.args.length
        ? `Passes the problem ${code(c.args[0])} on to the error handler`
        : "Lets the request carry on to the next function",
  ],
  /* Databases from JavaScript */
  ["js", /^mongoose\.connect$/, "Connects to the MongoDB database"],
  ["js", /^(mongoose\.)?model$/, (c) => `Makes the ${words(c.args[0])} collection in the database`],
  [
    "js",
    /^(new )?(mongoose\.)?Schema$/,
    (c) => `Describes what each entry holds${fields(c.args[0])}`,
  ],
  [
    "js",
    /^(?:this\.)?(?:prisma|db)\.(\w+)\.(findUnique|findFirst|findMany|create|createMany|update|updateMany|upsert|delete|deleteMany|count|aggregate)(OrThrow)?$/,
    (c, m) => stored(m[2]!, code(m[1]!), c.args[0]),
  ],
  [
    "js",
    /^([A-Z][a-z]\w*)\.(find|findOne|findById|findAll|findByPk|findUnique|create|insertMany|bulkCreate|findByIdAndUpdate|findOneAndUpdate|updateOne|updateMany|findByIdAndDelete|findOneAndDelete|findByIdAndRemove|deleteOne|deleteMany|destroy|countDocuments|count|aggregate)$/,
    (c, m) =>
      /^(Math|Array|Object|Promise|JSON|String|Number|Date|React)$/.test(m[1]!)
        ? undefined
        : stored(m[2]!, code(m[1]!), c.args[0], c.args[0]),
  ],
  ["js", /\.\$transaction$/, "Makes several database changes together, or none if one fails"],
  [
    "js",
    /^bcrypt(js)?\.hash(Sync)?$/,
    (c) => `Scrambles ${code(c.args[0])} so it can't be read back`,
  ],
  ["js", /^bcrypt(js)?\.genSalt(Sync)?$/, "Makes a random extra for scrambling a password"],
  [
    "js",
    /^bcrypt(js)?\.compare(Sync)?$/,
    (c) => `Checks whether ${code(c.args[0])} matches the scrambled password`,
  ],
  [
    "js",
    /^(jwt|jsonwebtoken)\.sign$|^new SignJWT$/,
    "Makes a signed token that proves who the visitor is",
  ],
  ["js", /^(jwt|jsonwebtoken)\.verify$|^jwtVerify$/, "Checks that the visitor's token is real"],
  [
    "js",
    /^(dotenv\.config|config)$/,
    (c) =>
      c.path === "config" && c.args.length
        ? undefined
        : "Loads the private settings from the `.env` file",
  ],
  [
    "js",
    /^path\.(join|resolve)$/,
    (c) => `Puts together a file path from ${and(c.args.slice(0, 4).map((a) => code(a, 24)))}`,
  ],
  [
    "js",
    /^fs(\.promises)?\.(readFile|readFileSync|createReadStream)$/,
    (c) => `Reads the file ${place(c.args[0])}`,
  ],
  [
    "js",
    /^fs(\.promises)?\.(writeFile|writeFileSync|createWriteStream)$/,
    (c) => `Writes the file ${place(c.args[0])}`,
  ],
  [
    "js",
    /^fs(\.promises)?\.(existsSync|access|stat|statSync)$/,
    (c) => `Checks on the file ${place(c.args[0])}`,
  ],
  ["js", /^fs(\.promises)?\.(mkdir|mkdirSync)$/, (c) => `Makes the folder ${place(c.args[0])}`],
  [
    "js",
    /^fs(\.promises)?\.(unlink|unlinkSync|rm|rmSync)$/,
    (c) => `Deletes the file ${place(c.args[0])}`,
  ],
  ["js", /^process\.exit$/, "Stops the whole program"],
  [
    "js",
    /^io\.emit$|^socket\.broadcast\.emit$/,
    (c) => `Sends the message ${words(c.args[0])} to everyone connected`,
  ],
  ["js", /^socket\.emit$/, (c) => `Sends the message ${words(c.args[0])}`],
  /* JavaScript in a browser */
  [
    "js",
    /^(ReactDOM\.)?createRoot$/,
    (c) =>
      `Takes over ${/getElementById/.test(c.args[0] ?? "") ? `the spot called ${place(/\(([^)]*)\)/.exec(c.args[0]!)?.[1])} on` : "a spot on"} the page`,
  ],
  [
    "js",
    /(^ReactDOM|createRoot\(.*\)|^root)\.render$/s,
    (c) => `Draws ${tag(c.args[0]) ?? "the app"} on the page`,
  ],
  ["js", /^useNavigate$/, "Gets the function that moves the visitor to another page"],
  ["js", /^useDispatch$/, "Gets the function that sends changes to the shared store"],
  ["js", /^use(\w*)Selector$/, (c) => `Reads ${source(c.args[0])} from the shared store`],
  ["js", /^useParams$/, "Reads the changing parts of the page's address"],
  ["js", /^useSearchParams$/, "Reads the part of the address after the `?`"],
  ["js", /^useLocation$|^usePathname$/, "Reads which page the visitor is on"],
  ["js", /^useRouter$/, "Gets the tool for moving between pages"],
  ["js", /^useContext$/, (c) => `Reads the values shared through ${code(c.args[0])}`],
  ["js", /^(React\.)?createContext$/, "Makes a place to share values between components"],
  ["js", /^(React\.)?useRef$/, "Keeps hold of something without redrawing when it changes"],
  ["js", /^(React\.)?useMemo$/, "Works something out once and remembers the answer"],
  ["js", /^(React\.)?useCallback$/, "Keeps one copy of a small function between redraws"],
  ["js", /^useQuery$/, "Fetches data and keeps track of whether it has arrived"],
  ["js", /^useForm$/, "Sets up a form, with its values and its checks"],
  [
    "js",
    /^navigate$|^(router|history|navigate)\.(push|replace)$|^redirect$/,
    (c) => (c.args[0] ? `Moves the visitor to ${place(c.args[0])}` : undefined),
  ],
  [
    "js",
    /^dispatch$/,
    (c) => (c.args[0] ? `Sends the change ${code(c.args[0])} to the shared store` : undefined),
  ],
  ["js", /^configureStore$|^createStore$/, "Makes the shared store that every screen reads from"],
  ["js", /^createSlice$/, (c) => `Sets up one part of the shared store${named(c.args[0])}`],
  [
    "js",
    /^createAsyncThunk$/,
    (c) => `Sets up the action ${words(c.args[0])}, which takes a moment to finish`,
  ],
  [
    "js",
    /^(\w*[tT]hunk\w*)\.rejectWithValue$/,
    (c) => `Reports that it failed, with ${code(c.args[0])}`,
  ],
  ["js", /^toast(\.\w+)?$/, (c) => `Shows a small message: ${words(c.args[0])}`],
  ["js", /^alert$/, (c) => `Shows a pop-up: ${words(c.args[0])}`],
  ["js", /^confirm$/, (c) => `Asks the visitor to confirm: ${words(c.args[0])}`],
  ["js", /^prompt$/, (c) => `Asks the visitor to type something: ${words(c.args[0])}`],
  ["js", /^(\w+\.)?preventDefault$/, "Stops the browser from doing its usual thing"],
  ["js", /^JSON\.parse$/, (c) => `Turns the text ${code(c.args[0], 60)} back into data`],
  ["js", /^JSON\.stringify$/, (c) => `Turns ${code(c.args[0])} into text`],
  ["js", /^Promise\.all$/, "Waits for several things to finish"],
  ["js", /^new Date$/, (c) => (c.args.length ? undefined : "Notes the time now")],
  ["js", /^Date\.now$/, "Notes the time now"],
  ["js", /^new IntersectionObserver$/, "Watches for parts of the page coming into view"],
  ["js", /^requestAnimationFrame$/, "Draws again on the next frame"],
  ["js", /^initializeApp$/, "Connects to Firebase"],
  ["js", /^createClient$/, "Connects to the outside service"],
  ["js", /^(getDocs?|onSnapshot)$/, "Reads entries from the Firebase database"],
  ["js", /^(addDoc|setDoc)$/, "Saves an entry in the Firebase database"],
  ["js", /^(updateDoc)$/, "Changes an entry in the Firebase database"],
  ["js", /^(deleteDoc)$/, "Deletes an entry from the Firebase database"],
  [
    "js",
    /^(signInWith\w+|createUserWith\w+)$/,
    (c) =>
      c.path.startsWith("create") ? "Makes an account for the visitor" : "Signs the visitor in",
  ],
  ["js", /^signOut$/, "Signs the visitor out"],
  ["js", /^new Chart$/, "Draws a chart"],

  /* ── Python on a server ── */
  ["python", /^Flask$/, "Makes the web app"],
  ["python", /^FastAPI$/, "Makes the web service"],
  [
    "python",
    /^(Blueprint|APIRouter)$/,
    (c) =>
      `Makes a group of web addresses${quoted(c.args[0]) ? ` called ${words(c.args[0])}` : ""}`,
  ],
  ["python", /\.register_blueprint$/, (c) => under(c, "url_prefix")],
  ["python", /\.include_router$/, (c) => under(c, "prefix")],
  [
    "python",
    /\.add_middleware$/,
    (c) =>
      /CORS/.test(c.args[0] ?? "")
        ? "Lets pages from other websites ask this server for data"
        : `Runs ${code(c.args[0])} on every request`,
  ],
  ["python", /^(\w+)\.init_app$/, (c, m) => `Connects ${code(m[1]!)} to the web app`],
  [
    "python",
    /\.config\.from_(object|pyfile|envvar)$/,
    (c) => `Loads the settings from ${place(c.args[0])}`,
  ],
  ["python", /^SQLAlchemy$/, "Sets up the database tool"],
  ["python", /^Migrate$/, "Sets up the tool that changes the database's layout safely"],
  ["python", /^LoginManager$/, "Sets up the tool that keeps visitors signed in"],
  ["python", /^Mail$/, "Sets up the tool that sends email"],
  ["python", /^Moment$/, "Sets up the tool that shows dates in the visitor's own time"],
  ["python", /^Babel$/, "Sets up the tool that translates the site"],
  ["python", /^CORS$/, "Lets pages from other websites ask this server for data"],
  ["python", /^Bcrypt$/, "Sets up the tool that scrambles passwords"],
  ["python", /^JWTManager$/, "Sets up the tool that checks sign-in tokens"],
  [
    "python",
    /^render_template$/,
    (c) => `Answers with the page ${place(c.args[0])}${filled(c.args.slice(1))}`,
  ],
  [
    "python",
    /^render$/,
    (c) => (c.args[0] === "request" ? `Answers with the page ${place(c.args[1])}` : undefined),
  ],
  ["python", /^render_template_string$/, "Answers with a page written in the code"],
  [
    "python",
    /^jsonify$|^JsonResponse$|^JSONResponse$/,
    (c) => (c.args[0] ? `Answers with the data ${code(c.args[0], 60)}` : "Answers with data"),
  ],
  [
    "python",
    /^redirect$|^HttpResponseRedirect$|^RedirectResponse$/,
    (c) => {
      const to = /^url_for\((.*)\)$/s.exec(c.args[0] ?? "")?.[1];
      return `Sends the visitor to ${to ? `the page run by ${place(commas(to)[0])}` : place(c.args[0])}`;
    },
  ],
  ["python", /^url_for$/, (c) => `Works out the address of ${place(c.args[0])}`],
  ["python", /^HttpResponse$/, (c) => `Answers with ${words(c.args[0])}`],
  ["python", /^flash$/, (c) => `Shows the visitor the message ${words(c.args[0])}`],
  ["python", /^abort$/, (c) => `Stops and answers with ${status(c.args[0])}`],
  ["python", /^request\.(args|GET)\.get$/, (c) => `Reads ${place(c.args[0])} from the web address`],
  [
    "python",
    /^request\.(form|POST)\.get$/,
    (c) => `Reads ${place(c.args[0])} from the form that was sent`,
  ],
  ["python", /^request\.get_json$/, "Reads the data that was sent"],
  ["python", /\.validate_on_submit$/, "Checks that the form was sent and filled in properly"],
  ["python", /^\w*form\w*\.is_valid$/i, "Checks that the form was filled in properly"],
  ["python", /^\w*form\w*\.save$/i, "Saves what was typed in the form"],
  ["python", /^\w*(form|Form)$/, "Makes the form"],
  ["python", /^login_user$/, (c) => `Signs in ${code(c.args[0])}`],
  ["python", /^logout_user$/, "Signs the visitor out"],
  ["python", /^login$/, (c) => (c.args[0] === "request" ? "Signs the visitor in" : undefined)],
  ["python", /^logout$/, "Signs the visitor out"],
  ["python", /^authenticate$/, "Checks the visitor's name and password"],
  [
    "python",
    /generate_password_hash$/,
    (c) => `Scrambles ${code(c.args[0])} so it can't be read back`,
  ],
  ["python", /check_password_hash$/, "Checks whether the password matches the scrambled one"],
  ["python", /^jwt\.encode$/, "Makes a signed token that proves who the visitor is"],
  ["python", /^jwt\.decode$/, "Checks that the token is real and reads what is in it"],
  [
    "python",
    /^get_object_or_404$|\.(get|first|one)_or_404$/,
    (c) => {
      const table =
        c.path === "get_object_or_404"
          ? c.args[0]
          : (/\b([A-Z]\w*)/.exec(c.text)?.[1] ?? c.args[0]);
      return `Looks up one ${code(table)} in the database, or answers “not found”`;
    },
  ],
  [
    "python",
    /(\.session|^session|^db)\.add(_all)?$/,
    (c) => `Gets ${code(c.args[0])} ready to be saved`,
  ],
  [
    "python",
    /(\.session|^session|^db|^conn\w*|^\w*connection)\.commit$/,
    "Saves the changes to the database",
  ],
  [
    "python",
    /(\.session|^session|^db|^conn\w*)\.rollback$/,
    "Undoes the changes that weren't saved",
  ],
  [
    "python",
    /(\.session|^session|^db)\.flush$/,
    "Sends the changes to the database without finishing",
  ],
  ["python", /(\.session|^session|^db)\.delete$/, (c) => `Marks ${code(c.args[0])} to be deleted`],
  [
    "python",
    /(\.session|^session|^db)\.refresh$/,
    (c) => `Reads ${code(c.args[0])} again from the database`,
  ],
  ["python", /\bcreate_all$/, "Makes the database tables if they don't exist"],
  [
    "python",
    /\bobjects\b|\bquery\b|(session|db)\.(scalar|scalars|execute|get|query)|\.(first|all|one|scalar\w*)$/,
    pythonQuery,
  ],
  [
    "python",
    /^select$|\.(select_from|where|order_by|limit|offset|options|join)$/,
    (c) => {
      const table = /\bselect\(\s*(?:func\.count\(\)\)\.select_from\(\s*)?([A-Z]\w*)/.exec(
        c.text,
      )?.[1];
      if (!table) return undefined;
      const where = within(c.text, "where") ?? within(c.text, "filter");
      const counts = /func\.count/.test(c.text);
      return `Writes a question for the database, ${counts ? "how many" : "which"} ${code(table)} entries there are${where ? having(where) : ""}`;
    },
  ],
  [
    "python",
    /(^|\.)(session|db)\.(exec|execute|scalars)\(.*\)\.(all|one|first|one_or_none)$/,
    (c) =>
      c.path.endsWith("all")
        ? "Collects what the database found"
        : "Collects the one result the database found",
  ],
  [
    "python",
    /(^|\.)(session|db)\.get$/,
    (c) =>
      /^[A-Z]/.test(c.args[0] ?? "")
        ? `Looks up one ${code(c.args[0])} in the database by its id, ${code(c.args[1])}`
        : undefined,
  ],
  ["python", /\.paginate$/, "Reads one page of results from the database"],
  [
    "python",
    /^(sqlite3|psycopg2|mysql\.connector|pymysql)\.connect$/,
    (c) => `Opens the database ${/sqlite/.test(c.path) ? place(c.args[0]) : ""}`.trim(),
  ],
  ["python", /^(\w*cur\w*|\w*conn\w*|db)\.execute$/, (c) => sql(c.args[0])],
  ["python", /^\w*cur\w*\.fetchall$/, "Collects every row that was found"],
  ["python", /^\w*cur\w*\.fetchone$/, "Collects the first row that was found"],
  ["python", /\.cursor$/, "Gets a pointer for sending questions to the database"],
  ["python", /^super\(\)\.__init__$|^super\(.*\)\.__init__$/, "Does the usual setting up first"],
  /* Python scripts */
  [
    "python",
    /^requests\.(get|post|put|delete|patch)$/,
    (c, m) =>
      `${m[1] === "get" ? "Asks" : "Sends data to"} ${place(c.args[0])}${m[1] === "get" ? " for data" : ""}`,
  ],
  [
    "python",
    /^open$/,
    (c) =>
      `Opens the file ${place(c.args[0])}${/["'][wa]/.test(c.args[1] ?? "") ? " for writing" : ""}`,
  ],
  [
    "python",
    /^input$/,
    (c) =>
      c.args[0]
        ? `Asks the person to type something: ${words(c.args[0])}`
        : "Waits for the person to type something",
  ],
  [
    "python",
    /^int$|^float$/,
    (c) =>
      /^input\(/.test(c.args[0] ?? "")
        ? `Asks the person for a number: ${words(/^input\((.*)\)$/s.exec(c.args[0]!)?.[1])}`
        : `Turns ${code(c.args[0])} into a number`,
  ],
  [
    "python",
    /^(json|yaml|pickle|joblib)\.(load|safe_load)$/,
    (c) => `Loads the saved data from ${code(c.args[0])}`,
  ],
  ["python", /^(json|yaml|pickle|joblib)\.dump$/, (c) => `Saves ${code(c.args[0])} in a file`],
  ["python", /^json\.loads$/, (c) => `Turns the text ${code(c.args[0])} back into data`],
  ["python", /^json\.dumps$/, (c) => `Turns ${code(c.args[0])} into text`],
  ["python", /^os\.(environ\.get|getenv)$/, (c) => `Reads the private setting ${place(c.args[0])}`],
  ["python", /^load_dotenv$/, "Loads the private settings from the `.env` file"],
  [
    "python",
    /^os\.path\.join$/,
    (c) => `Puts together a file path from ${and(c.args.slice(0, 4).map((a) => code(a, 24)))}`,
  ],
  [
    "python",
    /^os\.path\.(exists|isfile|isdir)$/,
    (c) => `Checks whether ${code(c.args[0])} exists`,
  ],
  ["python", /^os\.(makedirs|mkdir)$/, (c) => `Makes the folder ${place(c.args[0])}`],
  ["python", /^os\.(remove|unlink)$/, (c) => `Deletes the file ${place(c.args[0])}`],
  ["python", /^os\.system$|^subprocess\.\w+$/, (c) => `Runs the command ${words(c.args[0], 70)}`],
  ["python", /^os\.listdir$/, (c) => `Lists what is in the folder ${place(c.args[0])}`],
  ["python", /^sys\.exit$|^exit$|^quit$/, "Stops the program"],
  [
    "python",
    /^time\.sleep$/,
    (c) =>
      `Waits ${/^[\d.]+$/.test(c.args[0] ?? "") ? `${c.args[0]} second${c.args[0] === "1" ? "" : "s"}` : `for ${code(c.args[0])} seconds`}`,
  ],
  ["python", /^(datetime\.)?(datetime\.)?(now|utcnow|today)$|^time\.time$/, "Notes the time now"],
  ["python", /^random\.(choice|sample|choices)$/, (c) => `Picks at random from ${code(c.args[0])}`],
  [
    "python",
    /^random\.(randint|randrange|uniform|random)$/,
    (c) =>
      c.args.length > 1
        ? `Picks a random number from ${code(c.args[0])} to ${code(c.args[1])}`
        : "Picks a random number",
  ],
  ["python", /^random\.shuffle$/, (c) => `Shuffles ${code(c.args[0])}`],
  ["python", /^(argparse\.)?ArgumentParser$/, "Gets ready to read options from the command line"],
  [
    "python",
    /\.add_argument$/,
    (c) => `Accepts the option ${place(c.args.find((a) => /--/.test(a)) ?? c.args[0])}`,
  ],
  ["python", /\.parse_args$/, "Reads the options that were typed"],
  ["python", /^logging\.basicConfig$/, "Sets up the log"],
  ["python", /^(logging\.)?getLogger$/, "Gets the log to write notes in"],
  ["python", /^threading\.Thread$|^Thread$/, "Gets a task ready to run alongside the rest"],
  ["python", /^asyncio\.run$/, (c) => `Starts ${code(c.args[0])}`],
  /* Data and machine learning */
  ["python", /^pd\.read_(\w+)$/, (c) => `Loads the table in ${place(c.args[0])}`],
  ["python", /^pd\.DataFrame$/, "Makes a table"],
  ["python", /^pd\.concat$|^pd\.merge$|\.merge$/, "Joins tables together"],
  ["python", /\.to_(csv|excel|json|parquet)$/, (c) => `Saves the table as ${place(c.args[0])}`],
  [
    "python",
    /\.groupby(\(.*\))?(\[.*\])?(\.\w+)?$/s,
    (c) => `Groups the rows by ${code(/groupby\(([^)]*)\)?/.exec(c.text)?.[1])}`,
  ],
  ["python", /\.dropna$/, "Removes rows with gaps in them"],
  ["python", /\.fillna$/, (c) => `Fills the gaps with ${code(c.args[0])}`],
  ["python", /\.drop_duplicates$/, "Removes repeated rows"],
  ["python", /\.drop$/, (c) => `Leaves out ${code(c.args[0])}`],
  [
    "python",
    /\.sort_values$/,
    (c) => `Sorts the rows by ${code(c.args[0]?.replace(/^by\s*=\s*/, ""))}`,
  ],
  [
    "python",
    /\.(head|tail)$/,
    (c, m) => `Shows the ${m[1] === "head" ? "first" : "last"} few rows`,
  ],
  ["python", /\.describe$/, "Sums up each column: average, lowest, highest"],
  [
    "python",
    /\.rolling\(.*\)\.mean$/s,
    (c) => `Works out a moving average over ${code(/rolling\(([^,)]*)/.exec(c.text)?.[1])} rows`,
  ],
  ["python", /\.pct_change$/, "Works out how much each value changed from the one before"],
  ["python", /\.shift$/, (c) => `Moves the values along by ${code(c.args[0] ?? "1")}`],
  ["python", /^np\.(array|asarray)$/, "Makes a list of numbers that is quick to work with"],
  [
    "python",
    /^np\.(zeros|ones)$/,
    (c) =>
      `Makes a grid of ${c.path.endsWith("zeros") ? "zeros" : "ones"}, sized ${code(c.args[0])}`,
  ],
  [
    "python",
    /^np\.random\.seed$|^random\.seed$|^torch\.manual_seed$|^tf\.random\.set_seed$/,
    "Fixes the randomness, so every run gives the same result",
  ],
  ["python", /^train_test_split$/, "Splits the data: most to learn from, the rest to test with"],
  ["python", /\.fit_transform$/, (c) => `Learns the scale of ${code(c.args[0])} and applies it`],
  ["python", /\.fit$/, (c) => `Trains the model on ${code(c.args[0])}`],
  ["python", /\.transform$/, (c) => `Applies the same changes to ${code(c.args[0])}`],
  ["python", /\.predict(_proba)?$/, (c) => `Asks the model for its answers on ${code(c.args[0])}`],
  ["python", /\.(evaluate|score)$/, "Measures how well the model does"],
  [
    "python",
    /^(StandardScaler|MinMaxScaler)$/,
    "Gets a tool that puts all numbers on the same scale",
  ],
  ["python", /^accuracy_score$/, "Works out what share of answers were right"],
  [
    "python",
    /^(confusion_matrix|classification_report)$/,
    "Counts which answers were right and which were mixed up",
  ],
  ["python", /^mean_\w+_error$|^r2_score$/, "Measures how far off the answers were"],
  [
    "python",
    /^(LinearRegression|LogisticRegression|DecisionTree\w+|RandomForest\w+|KNeighbors\w+|SVC|KMeans|XGB\w+|GradientBoosting\w+)$/,
    (c) =>
      `Makes an untrained ${c.path
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .toLowerCase()
        .replace("svc", "support vector")} model`,
  ],
  [
    "python",
    /^(tf\.)?(keras\.)?(models\.)?Sequential$|^nn\.Sequential$/,
    "Makes a neural network from layers",
  ],
  ["python", /^re(gex)?\.compile$/, "Prepares a pattern to look for in text"],
  ["python", /\.compile$/, "Says how the network should learn"],
  ["python", /\.backward$/, "Works out how each part of the model should change"],
  ["python", /^optimizer\.step$/, "Makes those changes to the model"],
  ["python", /^optimizer\.zero_grad$/, "Clears the changes from the last round"],
  ["python", /^cv2\.imread$|^Image\.open$/, (c) => `Opens the picture ${place(c.args[0])}`],
  ["python", /^cv2\.imwrite$/, (c) => `Saves the picture as ${place(c.args[0])}`],
  ["python", /^cv2\.VideoCapture$/, "Opens the camera or a video"],
  ["python", /^plt\.(figure|subplots)$/, "Starts a new chart"],
  [
    "python",
    /^(plt|ax\w*|sns|df|fig|px|data)\.(plot|scatter|bar|barh|hist|heatmap|boxplot|lineplot|barplot|countplot|imshow|pie|line|scatterplot|histplot|pairplot)$/,
    (c, m) => {
      const kinds: Record<string, string> = {
        scatter: "dots",
        scatterplot: "dots",
        bar: "bars",
        barh: "bars",
        barplot: "bars",
        countplot: "bars",
        hist: "a histogram",
        histplot: "a histogram",
        heatmap: "a heat map",
        boxplot: "a box plot",
        imshow: "a picture",
        pie: "a pie chart",
        pairplot: "a grid of charts",
      };
      return `Draws ${kinds[m[2]!] ?? "a line"}${c.args[0] && !/=/.test(c.args[0]) ? ` from ${code(c.args[0])}` : ""}`;
    },
  ],
  ["python", /^plt\.title$/, (c) => `Titles the chart ${words(c.args[0])}`],
  ["python", /^plt\.show$/, "Shows the chart"],
  ["python", /^plt\.savefig$|^fig\.savefig$/, (c) => `Saves the chart as ${place(c.args[0])}`],
  [
    "python",
    /^st\.(title|header|subheader|write|markdown|text)$/,
    (c) => `Writes ${words(c.args[0])} on the page`,
  ],
  [
    "python",
    /^st\.(sidebar\.)?(selectbox|radio|multiselect)$/,
    (c) => `Asks the visitor to choose: ${words(c.args[0])}`,
  ],
  [
    "python",
    /^st\.(sidebar\.)?(text_input|number_input|text_area|slider|file_uploader)$/,
    (c) => `Asks the visitor for ${words(c.args[0])}`,
  ],
  ["python", /^pygame\.init$/, "Gets the game tools ready"],
  ["python", /^pygame\.display\.set_mode$/, "Opens the game window"],
  ["python", /^pygame\.display\.(flip|update)$/, "Shows the new frame"],
  ["python", /^pygame\.event\.get$/, "Collects key presses and clicks"],
  ["python", /^pygame\.draw\.(\w+)$/, (c, m) => `Draws a ${m[1]}`],
  ["python", /\.blit$/, (c) => `Draws ${code(c.args[0])} on the screen`],
  ["python", /^(tk\.)?Tk$/, "Opens a window"],
  ["python", /^\w+\.mainloop$/, "Keeps the window open and waits for clicks"],
  ["python", /\.(pack|grid|place)$/, "Puts it in the window"],

  /* ── Java and Spring ── */
  [
    "java",
    /^SpringApplication\.run$/,
    "Starts the Spring application, which finds and connects the other classes",
  ],
  [
    "java",
    /^\w*[rR]epo(?:sitory)?\w*\.save(All|AndFlush)?$|^this\.\w*[rR]epo\w*\.save$/,
    (c) => `Saves ${code(c.args[0])} in the database`,
  ],
  [
    "java",
    /^(?:this\.)?(\w*?)(?:[rR]epo(?:sitory)?|s|Dao)\.(find|get)(\w*)$/,
    (c, m) => lookup(c, m[1]!, m[3]!),
  ],
  [
    "java",
    /^(?:this\.)?(\w*?)[rR]epo(?:sitory)?\.exists(\w*)$/,
    (c, m) =>
      `Checks whether the database already has ${article(m[1]!)}${c.args[0] ? ` with ${code(c.args[0])}` : ""}`,
  ],
  [
    "java",
    /^(?:this\.)?(\w*?)[rR]epo(?:sitory)?\.delete(\w*)$/,
    (c, m) => `Deletes ${article(m[1]!)} from the database`,
  ],
  [
    "java",
    /^(?:this\.)?\w+\.save(All)?$/,
    (c) => (c.args.length === 1 ? `Saves ${code(c.args[0])} in the database` : undefined),
  ],
  [
    "java",
    /^(\w*[eE]ntityManager|em|session)\.(persist|merge|save)$/,
    (c) => `Saves ${code(c.args[0])} in the database`,
  ],
  [
    "java",
    /^model\.addAttribute$|^mav\.addObject$/,
    (c) =>
      c.args[1]
        ? `Hands ${code(c.args[1])} to the page, called ${place(c.args[0])}`
        : `Hands ${code(c.args[0])} to the page`,
  ],
  ["java", /\.hasErrors$/, "Checks whether the form has mistakes"],
  ["java", /\.rejectValue$/, (c) => `Marks ${place(c.args[0])} as filled in wrongly`],
  [
    "java",
    /\.addFlashAttribute$/,
    (c) => `Shows the visitor the message ${words(c.args[1] ?? c.args[0])} on the next page`,
  ],
  ["java", /^new ModelAndView$/, (c) => `Gets the page ${place(c.args[0])} ready`],
  [
    "java",
    /^ResponseEntity\.ok(\(.*)?$/s,
    (c) => (c.args[0] ? `Answers with ${code(c.args[0])}` : "Answers that it worked"),
  ],
  [
    "java",
    /^ResponseEntity\.(badRequest|notFound|noContent|status|created)\b/,
    (c, m) =>
      ({
        badRequest: "Answers that the request was wrong",
        notFound: "Answers “not found”",
        noContent: "Answers that it worked, with nothing to show",
        created: "Answers that it was made",
        status: `Answers with ${status(/status\(([^)]*)\)/.exec(c.text)?.[1])}`,
      })[m[1]!],
  ],
  [
    "java",
    /^new ResponseEntity(<.*>)?$/,
    (c) =>
      c.args.length > 1
        ? `Answers with ${code(c.args[0])} and ${status(c.args.at(-1))}`
        : `Answers with ${status(c.args[0])}`,
  ],
  ["java", /[eE]ncoder\.encode$/, (c) => `Scrambles ${code(c.args[0])} so it can't be read back`],
  ["java", /[eE]ncoder\.matches$/, "Checks whether the password matches the scrambled one"],
  ["java", /[aA]uthenticationManager\.authenticate$/, "Checks the visitor's name and password"],
  ["java", /^new Scanner$/, "Gets ready to read what the person types"],
  [
    "java",
    /\.next(Line|Int|Double|Boolean)?$/,
    (c, m) =>
      /^(sc|scan|scanner|in|input|keyboard|reader)\b/i.test(c.path)
        ? `Reads ${m[1] === "Int" || m[1] === "Double" ? "a number" : "what"} the person types`
        : undefined,
  ],
  ["java", /^new (ArrayList|LinkedList)(<.*>)?$/, "Makes an empty list"],
  [
    "java",
    /^new (HashMap|LinkedHashMap|TreeMap|ConcurrentHashMap)(<.*>)?$/,
    "Makes an empty lookup table",
  ],
  [
    "java",
    /^new (HashSet|TreeSet|LinkedHashSet)(<.*>)?$/,
    "Makes an empty set, which can't hold the same thing twice",
  ],
  ["java", /^DriverManager\.getConnection$/, "Connects to the database"],
  [
    "java",
    /\.(prepareStatement|executeQuery|executeUpdate)$/,
    (c) =>
      c.args[0]
        ? sql(c.args[0])
        : c.path.endsWith("Query")
          ? "Asks the database"
          : c.path.endsWith("Update")
            ? "Makes the change in the database"
            : undefined,
  ],
  ["java", /^Thread\.sleep$/, (c) => `Waits ${code(c.args[0])} milliseconds`],
  ["java", /^System\.exit$/, "Stops the program"],

  /* ── Go ── */
  [
    "go",
    /^http\.HandleFunc$|\.HandleFunc$|\.Handle$/,
    (c) => `Answers ${place(c.args[0])} with ${code(c.args[1])}`,
  ],
  [
    "go",
    /^\w+\.(GET|POST|PUT|DELETE|PATCH|Get|Post|Put|Delete|Patch)$/,
    (c) =>
      quoted(c.args[0])?.startsWith("/")
        ? `Answers ${place(c.args[0])} with ${code(c.args.at(-1))}`
        : undefined,
  ],
  [
    "go",
    /^http\.ListenAndServe(TLS)?$|^\w+\.(Run|Listen)$/,
    (c) =>
      /^http/.test(c.path) || /^":/.test(c.args[0] ?? "")
        ? `Starts listening for visitors on ${place(c.args[0])}`
        : undefined,
  ],
  [
    "go",
    /^http\.NewServeMux$|^mux\.NewRouter$|^gin\.(Default|New)$|^echo\.New$|^fiber\.New$|^chi\.NewRouter$/,
    "Makes the web server's list of addresses",
  ],
  ["go", /^http\.Error$/, (c) => `Answers with ${status(c.args[2])}`],
  ["go", /^w\.WriteHeader$/, (c) => `Sets the answer to ${status(c.args[0])}`],
  ["go", /^c\.(JSON|IndentedJSON|String|HTML)$/, (c) => `Answers with ${code(c.args.at(-1))}`],
  ["go", /^c\.(ShouldBindJSON|BindJSON|BodyParser|Bind)$/, "Reads the data that was sent"],
  ["go", /^json\.NewEncoder\(.*\)\.Encode$/s, (c) => `Sends ${code(c.args[0])} as data`],
  [
    "go",
    /^json\.NewDecoder\(.*\)\.Decode$/s,
    (c) => `Reads the data that was sent into ${code(c.args[0]?.replace(/^&/, ""))}`,
  ],
  ["go", /^json\.(Marshal|MarshalIndent)$/, (c) => `Turns ${code(c.args[0])} into text`],
  [
    "go",
    /^json\.Unmarshal$/,
    (c) => `Turns the text ${code(c.args[0])} into ${code(c.args[1]?.replace(/^&/, ""))}`,
  ],
  ["go", /^os\.(ReadFile|Open)$|^ioutil\.ReadFile$/, (c) => `Opens the file ${place(c.args[0])}`],
  [
    "go",
    /^os\.(WriteFile|Create)$|^ioutil\.WriteFile$/,
    (c) => `Writes the file ${place(c.args[0])}`,
  ],
  ["go", /^os\.Getenv$/, (c) => `Reads the private setting ${place(c.args[0])}`],
  ["go", /^os\.Exit$/, "Stops the program"],
  ["go", /^log\.(Fatal\w*)$/, "Writes the problem in the log and stops the program"],
  ["go", /^panic$/, (c) => `Stops everything with the error ${words(c.args[0])}`],
  ["go", /^flag\.Parse$/, "Reads the options that were typed"],
  [
    "go",
    /^flag\.(String|Int|Bool|Duration)(Var)?$/,
    (c) => `Accepts the option ${place(c.args.find((a) => quoted(a)))}`,
  ],
  [
    "go",
    /^make$/,
    (c) =>
      /^map/.test(c.args[0] ?? "")
        ? "Makes an empty lookup table"
        : /^chan/.test(c.args[0] ?? "")
          ? "Makes a channel for passing messages between tasks"
          : "Makes an empty list",
  ],
  [
    "go",
    /^append$/,
    (c) =>
      c.args[1] ? `Adds ${code(c.args.slice(1).join(", "))} to ${code(c.args[0])}` : undefined,
  ],
  ["go", /^copy$/, (c) => `Copies ${code(c.args[1])} into ${code(c.args[0])}`],
  ["go", /^sql\.Open$/, "Opens the database"],
  [
    "go",
    /^\w*(db|DB|tx)\.(Query|QueryRow|Exec)(Context)?$/,
    (c) => sql(c.args.find((a) => quoted(a))),
  ],
  ["go", /\.Scan$/, "Copies the values that were found into variables"],
  ["go", /^\w*(wg|WaitGroup)\.Wait$/, "Waits for all the tasks to finish"],
  ["go", /^\w*(mu|mutex|lock)\w*\.R?Lock$/i, "Makes other tasks wait their turn"],
  ["go", /^\w*(mu|mutex|lock)\w*\.R?Unlock$/i, "Lets other tasks carry on"],
  ["go", /\.Close$/, (c) => `Closes ${code(c.path.replace(/\.Close$/, ""))}`],
  ["go", /^time\.Now$/, "Notes the time now"],
  ["go", /^time\.Sleep$/, (c) => `Waits for ${code(c.args[0])}`],
  ["go", /^fmt\.Fprint(f|ln)?$/, (c) => `Writes ${words(c.args[1])} to ${code(c.args[0])}`],
  ["go", /^fmt\.Errorf$|^errors\.New$/, (c) => `Makes the error ${words(c.args[0])}`],
  ["go", /^fmt\.Sprintf$/, (c) => `Fills in the text ${words(c.args[0])}`],

  /* ── Rust ── */
  [
    "rust",
    /^(Vec::new|vec!|Vec::with_capacity)$/,
    (c) => (c.args.length && c.path === "vec!" ? undefined : "Makes an empty list"),
  ],
  ["rust", /^(HashMap|BTreeMap)::new$/, "Makes an empty lookup table"],
  ["rust", /^String::new$/, "Starts with empty text"],
  ["rust", /^(std::)?(env::)?args$/, "Reads what was typed on the command line"],
  ["rust", /^\w+::parse$/, "Reads the options that were typed"],
  [
    "rust",
    /^(std::)?(fs::)?read_to_string$|^File::open$/,
    (c) => `Opens the file ${place(c.args[0])}`,
  ],
  ["rust", /^(std::)?fs::write$|^File::create$/, (c) => `Writes the file ${place(c.args[0])}`],
  ["rust", /\.write_all$/, (c) => `Writes ${words(c.args[0]?.replace(/^b(?=")/, ""), 40)} out`],
  ["rust", /\.flush$/, "Makes sure everything has been written out"],
  ["rust", /^write(ln)?!$/, (c) => `Writes ${words(c.args[1])} to ${code(c.args[0])}`],
  ["rust", /^(anyhow|bail)!$|^panic!$/, (c) => `Stops with the error ${words(c.args[0])}`],
  ["rust", /^format!$/, (c) => `Fills in the text ${words(c.args[0])}`],
  [
    "rust",
    /\.push(_str)?$/,
    (c) => `Adds ${code(c.args[0])} to ${code(c.path.replace(/\.push(_str)?$/, ""))}`,
  ],
  ["rust", /^thread::spawn$|^tokio::spawn$/, "Starts a task that runs alongside the rest"],
  ["rust", /^(std::)?process::exit$/, "Stops the program"],

  /* ── C and C++ ── */
  [
    "c",
    /^printf$|^puts$|^fprintf$/,
    (c) => `Prints ${words(c.args.find((a) => quoted(a)) ?? c.args[0])}`,
  ],
  ["c", /^scanf$|^fgets$|^getline$/, "Reads what the person types"],
  ["c", /^(malloc|calloc)$/, "Sets aside some memory"],
  ["c", /^free$/, (c) => `Gives back the memory that ${code(c.args[0])} used`],
  ["c", /^fopen$/, (c) => `Opens the file ${place(c.args[0])}`],
  ["c", /^fclose$/, "Closes the file"],
  [
    "c",
    /\.push_back$|\.emplace_back$/,
    (c) =>
      `Adds ${code(c.args.join(", "))} to ${code(c.path.replace(/(\.|->)(push|emplace)_back$/, ""))}`,
  ],
  ["c", /^(std::)?sort$/, (c) => `Sorts ${code(c.args[0]?.replace(/\.begin\(\)$/, ""))}`],
  ["c", /^exit$/, "Stops the program"],
  [
    "c",
    /^pinMode$/,
    (c) =>
      `Sets pin ${code(c.args[0])} as ${/OUT/.test(c.args[1] ?? "") ? "an output" : "an input"}`,
  ],
  [
    "c",
    /^digitalWrite$/,
    (c) => `Turns pin ${code(c.args[0])} ${/HIGH|1/.test(c.args[1] ?? "") ? "on" : "off"}`,
  ],
  ["c", /^(digital|analog)Read$/, (c) => `Reads pin ${code(c.args[0])}`],
  ["c", /^delay$/, (c) => `Waits ${code(c.args[0])} milliseconds`],
  ["c", /^Serial\.print(ln)?$/, (c) => `Sends ${words(c.args[0])} to the computer`],

  [
    "js",
    /^document\.(getElementById|querySelector)$/,
    (c) => `Finds ${place(c.args[0])} on the page`,
  ],
  [
    "js",
    /^document\.(querySelectorAll|getElementsBy\w+)$/,
    (c) => `Finds every ${place(c.args[0])} on the page`,
  ],
  [
    "js",
    /^document\.createElement$/,
    (c) => `Makes a new \`${quoted(c.args[0]) ?? "part"}\` for the page`,
  ],
  [
    "js",
    /\.(appendChild|append|prepend)$/,
    (c) => (c.args[0] ? `Puts ${code(c.args[0])} on the page` : undefined),
  ],
  ["js", /^(parseInt|parseFloat|Number)$/, (c) => `Turns ${code(c.args[0])} into a number`],
  [
    "js",
    /\.toFixed$/,
    (c) => `Rounds ${code(c.path.replace(/\.toFixed$/, ""))} to ${c.args[0] ?? "0"} decimal places`,
  ],
  [
    "js",
    /^Object\.(keys|values|entries)$/,
    (c, m) =>
      `Lists the ${m[1] === "keys" ? "names" : m[1] === "values" ? "values" : "names and values"} in ${code(c.args[0])}`,
  ],
  [
    "go",
    /^strconv\.(Atoi|Parse(Int|Float|Uint))$/,
    (c) => `Turns the text ${code(c.args[0])} into a number`,
  ],
  ["go", /^strconv\.(Itoa|Format\w+)$/, (c) => `Turns the number ${code(c.args[0])} into text`],
  [
    "go",
    /^strings\.(ToLower|ToUpper)$/,
    (c, m) => `Puts ${code(c.args[0])} in ${m[1] === "ToLower" ? "small letters" : "capitals"}`,
  ],
  ["go", /^strings\.(TrimSpace)$/, (c) => `Cuts the spaces off the ends of ${code(c.args[0])}`],
  ["go", /^strings\.(Split\w*)$/, (c) => `Splits ${code(c.args[0])} at every ${words(c.args[1])}`],
  ["go", /^strings\.Join$/, (c) => `Joins ${code(c.args[0])} into one text`],
  [
    "java",
    /^(Integer|Long|Double|Float)\.(parse\w+|valueOf)$/,
    (c) => `Turns ${code(c.args[0])} into a number`,
  ],
  ["python", /^str$/, (c) => `Turns ${code(c.args[0])} into text`],
  ["python", /^sorted$/, (c) => `Sorts ${code(c.args[0])}`],
  [
    "python",
    /^(sum|max|min)$/,
    (c, m) =>
      `Finds the ${{ sum: "total", max: "largest", min: "smallest" }[m[1]!]} of ${code(c.args[0])}`,
  ],
  ["python", /^len$/, (c) => `Counts what is in ${code(c.args[0])}`],
  ["python", /^["'].*["']\.join$/, (c) => `Joins ${code(c.args[0])} into one text`],
  [
    "any",
    /^([\w.$[\]'"]+)\.(toLowerCase|toUpperCase|lower|upper)$/,
    (_, m) => `Puts ${code(m[1])} in ${/ower/.test(m[2]!) ? "small letters" : "capitals"}`,
  ],
  [
    "any",
    /^([\w.$[\]'"]+)\.(trim|strip)$/,
    (_, m) => `Cuts the spaces off the ends of ${code(m[1])}`,
  ],
  [
    "any",
    /^([\w.$[\]'"]+)\.split$/,
    (c, m) => `Splits ${code(m[1])}${c.args[0] ? ` at every ${words(c.args[0])}` : " into words"}`,
  ],
  [
    "any",
    /^([\w.$[\]'"]+)\.replace(All)?$/,
    (c, m) =>
      c.args.length > 1
        ? `Swaps ${words(c.args[0], 24)} for ${quoted(c.args[1]) === "" ? "nothing" : words(c.args[1], 24)} in ${code(m[1])}`
        : undefined,
  ],

  /* ── PHP ── */
  ["php", /^new (PDO|mysqli)$|^mysqli_connect$/, "Connects to the database"],
  ["php", /^mysqli_query$/, (c) => sql(c.args[1])],
  ["php", /->(prepare|query)$/, (c) => sql(c.args[0])],
  ["php", /->execute$/, "Sends that to the database"],
  [
    "php",
    /->(fetchAll|fetch|fetch_assoc|get_result)$|^mysqli_fetch_\w+$/,
    "Collects what the database found",
  ],
  ["php", /^session_start$/, "Remembers this visitor between pages"],
  ["php", /^session_destroy$/, "Forgets this visitor"],
  [
    "php",
    /^header$/,
    (c) =>
      /^Location:/i.test(quoted(c.args[0]) ?? "")
        ? `Sends the visitor to \`${quoted(c.args[0])!.slice(9).trim()}\``
        : undefined,
  ],
  ["php", /^password_hash$/, (c) => `Scrambles ${code(c.args[0])} so it can't be read back`],
  ["php", /^password_verify$/, "Checks whether the password matches the scrambled one"],
  ["php", /^htmlspecialchars$/, (c) => `Makes ${code(c.args[0])} safe to show on a page`],
  ["php", /^view$/, (c) => `Answers with the page ${place(c.args[0])}`],
  [
    "php",
    /^(\w+)::(find|findOrFail|all|where|create)\b/,
    (c, m) =>
      stored(
        { find: "findOne", findOrFail: "findOne", all: "find", where: "find", create: "create" }[
          m[2]!
        ]!,
        code(m[1]!),
        undefined,
      ),
  ],
  ["php", /^(include|require)(_once)?$/, (c) => `Brings in ${place(c.args[0])}`],
  ["php", /^(die|exit)$/, "Stops the page there"],
];

const STATUS: Record<string, string> = {
  200: "“all fine” (200)",
  201: "“made it” (201)",
  204: "“done, nothing to show” (204)",
  301: "“moved for good” (301)",
  302: "“look over there” (302)",
  400: "“that request is wrong” (400)",
  401: "“sign in first” (401)",
  403: "“you can't do that” (403)",
  404: "“not found” (404)",
  409: "“that clashes with something” (409)",
  422: "“the data has mistakes” (422)",
  429: "“too many requests” (429)",
  500: "“something broke here” (500)",
};
const CODES: [RegExp, number][] = [
  [/BAD_?REQUEST/i, 400],
  [/UNAUTHORI[SZ]ED/i, 401],
  [/FORBIDDEN/i, 403],
  [/NOT_?FOUND/i, 404],
  [/CONFLICT/i, 409],
  [/UNPROCESSABLE/i, 422],
  [/INTERNAL_?SERVER/i, 500],
  [/CREATED/i, 201],
  [/NO_?CONTENT/i, 204],
  [/OK$/, 200],
];
export const status = (text: string | undefined): string => {
  const n = /^\d{3}$/.exec(text?.trim() ?? "")?.[0] ?? CODES.find(([p]) => p.test(text ?? ""))?.[1];
  return n ? (STATUS[n] ?? `status ${n}`) : `the status ${code(text)}`;
};

function answer(c: Call) {
  const set = /\.status\(\s*(\d{3})/.exec(c.path)?.[1];
  const said =
    quoted(c.args[0]) ??
    quoted(/\b(?:message|error|msg)\s*:\s*([^,}]+)/.exec(c.args[0] ?? "")?.[1]);
  const what = said
    ? `“${clip(said, 60)}”`
    : c.args[0]
      ? (facts(c.args[0]) ?? code(c.args[0], 56))
      : "nothing";
  return `Answers with ${what}${set && set !== "200" ? ` and ${status(set)}` : ""}`;
}
function fields(text: string | undefined) {
  const found = keys(text);
  return found.length ? `: ${and(found.slice(0, 6).map((k) => code(k)))}` : "";
}
const named = (text: string | undefined) => {
  const name = /\bname\s*:\s*(["'][^"']+["'])/.exec(text ?? "")?.[1];
  return name ? ` called ${words(name)}` : "";
};
const tag = (text: string | undefined) => {
  const all = [...(text ?? "").matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]!);
  const own = all.filter(
    (t) => !/^(React|StrictMode|Provider|BrowserRouter|Router|Suspense)$/.test(t),
  );
  return own.length ? `\`${own[0]}\`` : undefined;
};
const source = (text: string | undefined) => {
  const m = /\.\s*(\w+)\s*\)?$/.exec(text ?? "");
  return m ? code(m[1]!) : "a value";
};
function under(c: Call, key: string) {
  const prefix = c.args
    .map((a) => new RegExp(`^${key}\\s*=\\s*(.+)$`).exec(a)?.[1])
    .find((a) => quoted(a));
  return `Adds the addresses in ${code(c.args[0])}${prefix ? `, all under \`${quoted(prefix)}\`` : ""}`;
}
const filled = (args: string[]) => {
  const names = args
    .map((a) => /^(\w+)\s*=/.exec(a)?.[1])
    .filter((n): n is string => !!n && n !== "title");
  return names.length ? `, filled in with ${and(names.slice(0, 4).map((n) => code(n)))}` : "";
};
const article = (name: string) => {
  const noun = name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return noun ? `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}` : "an entry";
};
function lookup(c: Call, thing: string, how: string) {
  if (!/repo|dao/i.test(c.path) && !/^(By|All)/.test(how)) return undefined;
  const key = /By([A-Z]\w*)/
    .exec(how)?.[1]
    ?.replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  const noun = thing.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  if (/^All/.test(how) && !key) return `Looks up every ${noun || "entry"} in the database`;
  return `Looks up ${article(thing)} in the database${key ? ` by ${key}` : ""}`;
}
function stored(verb: string, table: string, arg: string | undefined, plain?: string): string {
  const how = by(arg);
  if (/^(count|aggregate)/.test(verb)) return `Counts or adds up ${table} entries in the database`;
  if (/^(create|insert|bulk)/.test(verb)) return `Adds a new ${table} to the database`;
  if (/Delete|Remove|^delete|^destroy/.test(verb))
    return `Deletes ${/Many/.test(verb) ? "the matching" : "one"} ${table} from the database${how}`;
  if (/pdate|upsert/.test(verb)) return `Changes ${table} in the database${how}`;
  if (/^(find|findAll|findMany)$/.test(verb))
    return `Looks up the ${table} entries in the database${how}`;
  return `Looks up one ${table} in the database${/ById|ByPk/.test(verb) ? ` by its id${plain && /^[\w.]+$/.test(plain) ? `, ${code(plain)}` : ""}` : how}`;
}
/** A database question in SQL, in words. */
function sql(text: string | undefined): string | undefined {
  const q = quoted(text) ?? text?.replace(/^\s*[rf]?("""|''')|("""|''')\s*$/g, "").trim() ?? "";
  const table = (pattern: RegExp) => pattern.exec(q)?.[1]?.replace(/[`"]/g, "");
  let t: string | undefined;
  if (/^\(?\s*select/i.test(q)) {
    t = table(/\bfrom\s+([\w."`]+)/i);
    const where = /\bwhere\s+([\w.]+)\s*(=|like|in|>|<)/i.exec(q)?.[1];
    return `Looks up rows${t ? ` in the table \`${t}\`` : ""}${where ? ` by \`${where}\`` : ""}`;
  }
  if ((t = table(/^insert\s+(?:or\s+\w+\s+)?into\s+([\w."`]+)/i)))
    return `Adds a row to the table \`${t}\``;
  if ((t = table(/^update\s+([\w."`]+)/i))) return `Changes rows in the table \`${t}\``;
  if ((t = table(/^delete\s+from\s+([\w."`]+)/i))) return `Deletes rows from the table \`${t}\``;
  if ((t = table(/^create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."`]+)/i)))
    return `Makes the table \`${t}\``;
  return q ? `Asks the database ${code(q, 60)}` : undefined;
}

/** What a call to a well-known library does. Undefined when it isn't in the book. */
export function phrase(call: Call, family: Family): string | undefined {
  const path = call.path.replace(/\?\./g, ".");
  for (const [language, pattern, says] of PHRASES) {
    if (language !== family && language !== "any") continue;
    const m = pattern.exec(path);
    if (!m) continue;
    const said = typeof says === "function" ? says({ ...call, path }, m) : says;
    if (said) return said;
  }
  return undefined;
}

/** The message inside an error, such as “can't be blank”. */
export function complaint(text: string): string {
  const said = [...text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)]
    .map((m) => flat(m[2]!))
    .filter((t) => / /.test(t) && /[a-z]/i.test(t))
    .sort((a, b) => b.length - a.length)[0];
  const n = /\b([45]\d\d)\b/.exec(text)?.[1] ?? CODES.find(([p]) => p.test(text))?.[1];
  if (said) return `“${clip(said.replace(/%[sdvqw]|\$?\{[^}]*\}/g, "…"), 80)}”`;
  if (n && STATUS[n]) return STATUS[n]!;
  return code(text.replace(/^new\s+/, ""), 60);
}
