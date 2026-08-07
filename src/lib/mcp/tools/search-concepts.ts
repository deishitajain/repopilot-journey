import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mockAnalysis } from "../../mockAnalysis";

export default defineTool({
  name: "search_concepts",
  title: "Search concepts and glossary",
  description:
    "Search the repository's core concepts, glossary terms and interview questions by keyword. Omit the query to return everything.",
  inputSchema: {
    query: z
      .string()
      .trim()
      .max(200)
      .optional()
      .describe("Keyword to match against concept names, glossary terms and interview questions."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query }) => {
    const q = query?.toLowerCase() ?? "";
    const match = (...values: string[]) =>
      !q || values.some((value) => value.toLowerCase().includes(q));

    const payload = {
      concepts: mockAnalysis.concepts.filter((c) => match(c.name, c.detail)),
      glossary: mockAnalysis.glossary.filter((g) => match(g.term, g.definition)),
      interviewQuestions: mockAnalysis.interviewQuestions.filter((i) => match(i.q, i.a)),
      skillsUnlocked: mockAnalysis.skillsUnlocked.filter((s) => match(s)),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
