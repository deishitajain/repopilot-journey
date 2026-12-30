import { useEffect, useState } from "react";

let asked: Promise<boolean> | undefined;
/** Whether the server has a key. Asked once for each visit. */
const available = () =>
  (asked ??= fetch("/api/explain")
    .then((r) => r.json())
    .then((d: { on?: boolean }) => d.on === true)
    .catch(() => false));

/**
 * A button that asks the server to explain some code in other words. The
 * explanation is written by an AI from the code, so it can be wrong. There is
 * no button when the server has no key.
 */
export function Simply({ code, title }: { code: string; title: string }) {
  const [state, setState] = useState<{ status: "idle" | "busy" | "done" | "error"; text?: string }>(
    {
      status: "idle",
    },
  );
  const [on, setOn] = useState(false);
  useEffect(() => {
    let here = true;
    void available().then((yes) => here && setOn(yes));
    return () => {
      here = false;
    };
  }, []);
  if (!on) return null;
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
      {state.status === "idle" && (
        <p className="small">
          Sends this code to Google’s Gemini, which explains it in other words.
        </p>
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
