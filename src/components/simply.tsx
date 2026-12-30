import { useState } from "react";

/**
 * A button that asks the server to explain some code in plain words. The
 * explanation is written by an AI from the code, so it can be wrong.
 */
export function Simply({ code, title }: { code: string; title: string }) {
  const [state, setState] = useState<{ status: "idle" | "busy" | "done" | "error"; text?: string }>(
    {
      status: "idle",
    },
  );
  const ask = async () => {
    setState({ status: "busy" });
    try {
      const r = await fetch("/api/explain", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code, title }),
      });
      const data = (await r.json()) as { text?: string; error?: string };
      if (!r.ok || !data.text) throw new Error(data.error ?? "Not available right now.");
      setState({ status: "done", text: data.text });
    } catch (e) {
      setState({
        status: "error",
        text: e instanceof Error ? e.message : "Not available right now.",
      });
    }
  };
  return (
    <div className="simply">
      {state.status !== "done" && (
        <button onClick={ask} disabled={state.status === "busy"}>
          {state.status === "busy" ? "Explaining…" : "Explain it simply"}
        </button>
      )}
      {state.status === "error" && (
        <p className="small" role="alert">
          {state.text}
        </p>
      )}
      {state.status === "done" && (
        <div className="simply-text">
          <p className="small">
            Written by an AI from this code, so it can be wrong. Check it against the lines.
          </p>
          <pre>{state.text}</pre>
        </div>
      )}
    </div>
  );
}
