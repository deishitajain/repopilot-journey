import { defineTool } from "@lovable.dev/mcp-js";
import { mockAnalysis } from "../../mockAnalysis";

export default defineTool({
  name: "get_architecture",
  title: "Get architecture and execution flow",
  description:
    "Return the architecture modules, the dependency graph (nodes and edges), the execution flow steps, entry points and dependency relationships.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const { architecture, architectureGraph, executionFlow, entryPoints, dependencies } =
      mockAnalysis;
    const payload = { architecture, architectureGraph, executionFlow, entryPoints, dependencies };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
