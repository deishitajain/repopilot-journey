# RepoPilot

RepoPilot explains code to people who didn't write it, including people who don't write much code at all. Give it a public GitHub repository. It picks the file to start with, says in plain words what the code there does, and follows the connections from it.

Try it: https://repopilot-gold.vercel.app

For example, this is what it says about creating an account in a small web app:

> 1. Reads `name`, `email` and `password` from what the visitor sent.
> 2. If `name`, `email` or `password` is empty, stops with the error “Please add all fields”.
> 3. Looks up one `User` in the database by `email`.
> 4. If there is one, stops with the error “User already exists”.
> 5. Scrambles `password` so it can't be read back.
> 6. Adds a new `User` to the database.

## What it does

- Finds where the code begins, then follows imports outwards.
- Picks one file to begin with and says why, along with the languages and libraries it uses, in plain words.
- Follows the connections from there for up to ten stops. Nobody has to page through every file.
- Teaches each coding idea once, next to a line of the project that uses it.
- Shows code a few lines at a time, beside the step that it carries out.
- Looks inside files and writes out what each function does, step by step, in plain English.
- Follows what happens after a click, or when someone opens a web address, from the first function through to the database.
- Knows how common tools are used, such as Express, React, Mongoose, Flask, FastAPI, Django, SQLAlchemy, pandas and Spring, and says what those calls do.
- Looks up any name in the code, or a word such as "password", and says what it is.
- When a project is only a few large files, plans a route through its functions, data and screens instead.
- Shows how each stop scored, so you can disagree with it.
- Asks how long you have and shows how far you would get.
- Compares its choice of files, and their order, with alphabetical order and with chance.
- Draws a map of how the files connect, with the route on it.
- Gives each guide a link you can share: `/guide?repo=owner/name`.
- Asks checkpoint questions, and remembers your progress in the browser.
- Exports the guide as Markdown or PDF, or copies it for Notion.

Everything above comes from fixed rules that run in the browser, so the same code always gives the same guide. There is no account and no database.

There is one optional extra. If the site has a Gemini key, each stop also has a button, "Explain it simply", which sends that piece of code to Google's Gemini and shows the answer. Without a key the button isn't there.

## How the comparison works

**Choice.** Of all the imports found, what share start or end at a chosen file? If `k` of `n` files are picked at random, an import is missed when neither of its two files is picked, so the expected share is `1 - ((n-k)(n-k-1)) / (n(n-1))`.

**Order.** How many files arrive after another file they connect to? In a shuffled order, a file with `d` connections comes first among itself and those `d` files with probability `1 / (d+1)`, so the expected count is the sum of `d / (d+1)`.

On the repositories tried, the choice of files made a large difference and the order a small one. Both tests measure what RepoPilot aims for, so they favour it. They don't show that people learn faster.

## Limits

- Public GitHub repositories only.
- GitHub allows 60 list requests an hour for each network. A guide uses two.
- The explanations say what the code does, not why the author wrote it that way.
- JavaScript, TypeScript, Python, Java, Go, Rust, C, C++ and PHP are read with a real grammar. Other languages are read by their layout, so they are explained less well.
- Imports are followed in HTML, JavaScript, TypeScript, Python, Go, Rust and Java. Other languages are ordered by file name and size.
- At most 70 source files are read, so large projects are only partly covered.

## Run it

```sh
npm install
npm run dev
```

It needs Node 22 or newer. Open the address it prints.

`npm test` runs the tests, and `npm run typecheck` and `npm run lint` check the code. All three run on GitHub after every push.

## Put it online

`npm run build` creates a plain static site in `dist/`. There is no server to run, and no key is needed.

- **Vercel:** import this repository at vercel.com/new and press Deploy. `vercel.json` has the settings. To turn on "Explain it simply", add a key from Google AI Studio as `GEMINI_API_KEY` in the project's environment variables and deploy again.
- **Netlify or Cloudflare Pages:** the build command is `npm run build` and the folder is `dist`.

## Where things are

| File                           | What it does                                                       |
| ------------------------------ | ------------------------------------------------------------------ |
| `src/lib/github.ts`            | Lists and downloads the files                                      |
| `src/lib/languages.ts`         | Finds imports, exports and comments in each language               |
| `src/lib/parts.ts`             | Splits files into pieces and joins them by who uses whom           |
| `src/lib/tree.ts`              | Reads Python, Java, Go, Rust, C, C++ and PHP into one common shape |
| `src/lib/tell.ts`              | Turns that shape into plain steps                                  |
| `src/lib/phrases.ts`           | What well-known calls do, in words                                 |
| `src/lib/addresses.ts`         | Finds the web addresses that a server answers                      |
| `src/lib/lookup.ts`            | Finds a name                                                       |
| `api/explain.js`               | The optional "Explain it simply" button                            |
| `tests/`                       | The tests                                                          |
| `src/lib/javascript.ts`        | Turns JavaScript and web pages into steps and actions              |
| `src/lib/inside.ts`            | Explains how the pieces work together, and the piece route         |
| `src/lib/ideas.ts`             | Coding ideas and languages in plain words                          |
| `src/lib/words.ts`             | Puts conditions and function names into words                      |
| `src/lib/analyze.ts`           | Decides what matters, the reading order and the explanations       |
| `src/lib/check.ts`             | Tests the choice and the order of files                            |
| `src/lib/analysis-context.tsx` | Holds the guide and progress                                       |
| `src/lib/example.ts`           | The real results shown on the home page                            |
| `src/lib/guide.ts`             | Exports                                                            |
| `src/routes/`                  | The pages                                                          |
| `src/styles.css`               | The whole look                                                     |

To change which files are skipped, edit `IGNORE` in `analyze.ts`. To change how files are ranked, edit `NAME_SCORES` and `weigh` in the same file.

`RepoPilot_DEV_v1.json` is the earlier n8n workflow, which writes a guide with a language model. The website doesn't use it.
