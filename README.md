# RepoPilot

RepoPilot helps you learn an unfamiliar codebase. Give it a public GitHub repository and it works out what to read, in what order, and why each file comes next.

## What it does

- Finds where the code begins, then follows imports outwards.
- Puts up to nine files in a reading order, with a reason for each one.
- Draws a map of how the files connect.
- Asks checkpoint questions, and remembers your progress in the browser.
- Exports the guide as Markdown or PDF, or copies it for Notion.

Everything is worked out from the code itself. There is no language model, key or database involved, and nothing is sent to a server.

## Limits

- Public GitHub repositories only.
- GitHub allows 60 list requests an hour for each network. A guide uses two.
- Imports are followed in JavaScript, TypeScript, Python, Go, Rust and Java. Other languages are ordered by file name and size.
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
| `src/lib/analyze.ts`           | Decides what matters, the reading order and the explanations |
| `src/lib/analysis-context.tsx` | Holds the guide, progress and settings                       |
| `src/lib/guide.ts`             | Exports                                                      |
| `src/routes/`                  | The pages                                                    |

To change which files are skipped, edit `IGNORE` in `analyze.ts`. To change how files are ranked, edit `NAME_SCORES` and `weigh` in the same file.

`RepoPilot_DEV_v1.json` is the earlier n8n workflow, which writes a guide with a language model. The website doesn't use it.
