import { defineTool } from "@lovable.dev/mcp-js";
import { mockAnalysis } from "../../mockAnalysis";

export default defineTool({
  name: "get_repository_overview",
  title: "Get repository overview",
  description:
    "Return the analyzed repository's identity, purpose, executive summary and fingerprint — the high-level mental model of the codebase.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const { repository, purpose, executiveSummary, fingerprint, startHere } = mockAnalysis;
    const payload = { repository, purpose, executiveSummary, fingerprint, startHere };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
