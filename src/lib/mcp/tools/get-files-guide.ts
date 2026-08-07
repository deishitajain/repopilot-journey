import { defineTool } from "@lovable.dev/mcp-js";
import { mockAnalysis } from "../../mockAnalysis";

export default defineTool({
  name: "get_files_guide",
  title: "Get important files and what to ignore",
  description:
    "Return the architecturally important files (with what to read before and after each) plus the paths that can safely be ignored while learning the codebase.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const payload = {
      importantFiles: mockAnalysis.importantFiles,
      ignoreForNow: mockAnalysis.ignoreForNow,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
