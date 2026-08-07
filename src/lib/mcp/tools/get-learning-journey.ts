import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mockAnalysis } from "../../mockAnalysis";

export default defineTool({
  name: "get_learning_journey",
  title: "Get learning journey",
  description:
    "Return the ordered learning steps for the repository, each with why-this-file reasoning, prerequisites, difficulty, coverage, common mistakes and key takeaways. Optionally limit to the first N steps.",
  inputSchema: {
    limit: z
      .number()
      .int()
      .min(1)
      .max(50)
      .optional()
      .describe("Maximum number of learning steps to return, in reading order."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ limit }) => {
    const steps = limit ? mockAnalysis.learningJourney.slice(0, limit) : mockAnalysis.learningJourney;
    const payload = {
      steps,
      conceptChain: mockAnalysis.conceptChain,
      knowledgeCoverage: mockAnalysis.knowledgeCoverage,
      progress: mockAnalysis.progress,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
