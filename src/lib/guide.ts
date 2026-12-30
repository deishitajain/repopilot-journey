// The guide as a document: Markdown for notes apps, and HTML for printing.

import { baseName } from "./languages";
import type { RepoPilotAnalysis } from "./types";

const date = (a: RepoPilotAnalysis) => a.analyzedAt.slice(0, 10);

export function toMarkdown(a: RepoPilotAnalysis, properties = false): string {
  const r = a.repository;
  const link = (path: string) =>
    `[\`${path}\`](${r.url}/blob/${encodeURI(r.branch)}/${encodeURI(path)})`;
  const out: string[] = [];
  if (properties)
    out.push(
      "---",
      `repository: ${r.url}`,
      `language: ${JSON.stringify(r.primaryLanguage)}`,
      `date: ${date(a)}`,
      "tags: [codebase, repopilot]",
      "---",
      "",
    );
  out.push(
    `# Learning ${r.owner}/${r.name}`,
    "",
    a.summary,
    "",
    ...a.highlights.map((h) => `- ${h}`),
    "",
    "## Reading order",
    "",
  );
  a.journey.forEach((s, i) => {
    out.push(
      `### ${i + 1}. ${baseName(s.file)}`,
      "",
      `${link(s.file)} · ${s.role} · about ${s.minutes} min`,
      "",
      s.reason,
      "",
      `**Why now:** ${s.why}`,
      "",
    );
    if (s.exports.length)
      out.push(
        `**Look for:** ${s.exports
          .slice(0, 8)
          .map((e) => `\`${e}\``)
          .join(", ")}`,
        "",
      );
    s.questions.forEach((q) =>
      out.push(`- [ ] ${q.prompt} ${q.choices.map((c) => `\`${c}\``).join(" / ")}`),
    );
    if (s.questions.length) out.push("");
  });
  const section = (title: string, lines: string[]) =>
    lines.length && out.push(`## ${title}`, "", ...lines, "");
  section(
    "How the pieces hand over",
    a.flow.map((f, i) => `${i + 1}. \`${f.file}\`: ${f.detail}`),
  );
  section(
    "Folders",
    a.modules.map(
      (m) => `- \`${m.path}\` (${m.role.toLowerCase()}, ${m.files} files): ${m.detail}`,
    ),
  );
  section(
    "Names to know",
    a.concepts.map((c) => `- \`${c.term}\`: ${c.definition}`),
  );
  section(
    "Safe to ignore for now",
    a.ignored.map((i) => `- \`${i.path}\`: ${i.why}`),
  );
  section(
    "Answers",
    a.journey.flatMap((s) =>
      s.questions.map((q) => `- ${baseName(s.file)}: \`${q.answer}\`. ${q.explain}`),
    ),
  );
  section(
    "What this guide can't see",
    a.limits.map((l) => `- ${l}`),
  );
  out.push(`Made with RepoPilot on ${date(a)}.`, "");
  return out.join("\n");
}

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function toHtml(a: RepoPilotAnalysis): string {
  const r = a.repository;
  const list = (items: [string, string][]) =>
    `<ul>${items.map(([k, v]) => `<li><code>${escape(k)}</code> ${escape(v)}</li>`).join("")}</ul>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escape(`${r.owner}-${r.name}-guide`)}</title><style>
body{font:11pt/1.5 Georgia,serif;color:#111;margin:0}h1{font-size:22pt;margin:0 0 8pt}h2{font-size:15pt;margin:20pt 0 6pt}h3{font-size:12pt;margin:14pt 0 2pt}
p{margin:4pt 0}code{font:9.5pt ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}section{break-inside:avoid}.q{color:#555}@page{margin:18mm}
</style></head><body><h1>Learning ${escape(`${r.owner}/${r.name}`)}</h1><p>${escape(a.summary)}</p><ul>${a.highlights.map((h) => `<li>${escape(h)}</li>`).join("")}</ul>
<h2>Reading order</h2>${a.journey
    .map(
      (s, i) =>
        `<section><h3>${i + 1}. ${escape(baseName(s.file))}</h3><p class="q"><code>${escape(s.file)}</code> · ${s.role} · about ${s.minutes} min</p><p>${escape(s.reason)}</p><p>${escape(s.why)}</p></section>`,
    )
    .join("")}
<h2>Folders</h2>${list(a.modules.map((m) => [m.path, m.detail]))}
<h2>Names to know</h2>${list(a.concepts.map((c) => [c.term, c.definition]))}
<h2>Safe to ignore for now</h2>${list(a.ignored.map((i) => [i.path, i.why]))}
<h2>What this guide can't see</h2><ul>${a.limits.map((l) => `<li>${escape(l)}</li>`).join("")}</ul></body></html>`;
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function print(html: string) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.srcdoc = html;
  frame.onload = () => {
    frame.contentWindow!.onafterprint = () => frame.remove();
    frame.contentWindow!.print();
  };
  document.body.append(frame);
}
