import { afterEach, expect, test, vi } from "vitest";
// @ts-expect-error The server function is plain JavaScript.
import handler from "../api/explain.js";

async function call(method: string, options: { origin?: string; body?: unknown } = {}) {
  const res = {
    statusCode: 0,
    text: "",
    setHeader() {},
    end(text: string) {
      this.text = text;
    },
  };
  await handler(
    {
      method,
      headers: { host: "site.example", origin: options.origin, "x-forwarded-for": "1.2.3.4" },
      body: options.body,
    },
    res,
  );
  return { status: res.statusCode, body: JSON.parse(res.text) };
}
const own = "https://site.example";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test("says whether explanations are on", async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  expect((await call("GET")).body).toEqual({ on: false });
  vi.stubEnv("GEMINI_API_KEY", "test");
  expect((await call("GET")).body).toEqual({ on: true });
});

test("answers pages of its own site only", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test");
  expect((await call("POST", { body: { code: "a" } })).status).toBe(403);
  expect((await call("POST", { origin: "https://other.vercel.app" })).status).toBe(403);
});

test("turns down a body it can't read", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test");
  expect((await call("POST", { origin: own, body: "{" })).status).toBe(400);
  expect((await call("POST", { origin: own, body: {} })).status).toBe(400);
});

test("passes on the explanation, and never the key", async () => {
  vi.stubEnv("GEMINI_API_KEY", "secret-key");
  vi.stubGlobal("fetch", async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: "It adds two numbers." }] } }] }),
  );
  const { status, body } = await call("POST", { origin: own, body: { code: "a + b" } });
  expect(status).toBe(200);
  expect(body.text).toBe("It adds two numbers.");
  expect(JSON.stringify(body)).not.toContain("secret-key");
});
