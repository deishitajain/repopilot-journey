# RepoPilot

RepoPilot helps you learn an unfamiliar codebase. Give it a public GitHub repository and it works out what to read and in what order, and explains what each part of the code does.

## What it does

- Finds where the code begins, then follows imports outwards.
- Picks one file to begin with and says why, along with the languages and libraries it uses, in plain words.
- Follows the connections from there for up to ten stops. Nobody has to page through every file.
- Teaches each coding idea once, next to a line of the project that uses it.
- Shows code a few lines at a time, beside the step that it carries out.
- Looks inside files and writes out what each function does, step by step, in plain English.
- Follows what happens after a click, from the first function to the last.
- When a project is only a few large files, plans a route through its functions, data and screens instead.
- Shows how each stop scored, so you can disagree with it.
- Asks how long you have and shows how far you would get.
- Compares its choice of files, and their order, with alphabetical order and with chance.
- Draws a map of how the files connect, with the route on it.
- Gives each guide a link you can share: `/guide?repo=owner/name`.
- Asks checkpoint questions, and remembers your progress in the browser.
- Exports the guide as Markdown or PDF, or copies it for Notion.

Everything is worked out from the code itself. There is no language model, key or database involved, and nothing is sent to a server.

## How the comparison works

**Choice.** Of all the imports found, what share start or end at a chosen file? If `k` of `n` files are picked at random, an import is missed when neither of its two files is picked, so the expected share is `1 - ((n-k)(n-k-1)) / (n(n-1))`.

**Order.** How many files arrive after another file they connect to? In a shuffled order, a file with `d` connections comes first among itself and those `d` files with probability `1 / (d+1)`, so the expected count is the sum of `d / (d+1)`.

On the repositories tried, the choice of files made a large difference and the order a small one. Both tests measure what RepoPilot aims for, so they favour it. They don't show that people learn faster.

## Limits

- Public GitHub repositories only.
- GitHub allows 60 list requests an hour for each network. A guide uses two.
- The explanations say what the code does, not why the author wrote it that way.
- JavaScript, TypeScript and the scripts in HTML pages are parsed, so they are explained best. Python and languages with braces are read by their layout.
- Imports are followed in HTML, JavaScript, TypeScript, Python, Go, Rust and Java. Other languages are ordered by file name and size.
- At most 70 source files are read, so large projects are only partly covered.

## Run it

```sh
npm install
npm run dev
```

It needs Node 22 or newer. Open the address it prints.

## Put it online

`npm run build` creates a plain static site in `dist/`. There is no server to run and no key to set.

- **Vercel:** import this repository at vercel.com/new and press Deploy. `vercel.json` has the settings.
- **Netlify or Cloudflare Pages:** the build command is `npm run build` and the folder is `dist`.

## Where things are

| File                           | What it does                                                 |
| ------------------------------ | ------------------------------------------------------------ |
| `src/lib/github.ts`            | Lists and downloads the files                                |
| `src/lib/languages.ts`         | Finds imports, exports and comments in each language         |
| `src/lib/parts.ts`             | Splits files into pieces and joins them by who uses whom     |
| `src/lib/javascript.ts`        | Turns JavaScript and web pages into steps and actions        |
| `src/lib/inside.ts`            | Explains how the pieces work together, and the piece route   |
| `src/lib/ideas.ts`             | Coding ideas and languages in plain words                    |
| `src/lib/words.ts`             | Puts conditions and function names into words                |
| `src/lib/analyze.ts`           | Decides what matters, the reading order and the explanations |
| `src/lib/check.ts`             | Tests the choice and the order of files                      |
| `src/lib/analysis-context.tsx` | Holds the guide and progress                                 |
| `src/lib/example.ts`           | The real results shown on the home page                      |
| `src/lib/guide.ts`             | Exports                                                      |
| `src/routes/`                  | The pages                                                    |
| `src/styles.css`               | The whole look                                               |

To change which files are skipped, edit `IGNORE` in `analyze.ts`. To change how files are ranked, edit `NAME_SCORES` and `weigh` in the same file.

`RepoPilot_DEV_v1.json` is the earlier n8n workflow, which writes a guide with a language model. The website doesn't use it.
