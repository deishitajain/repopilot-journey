// Explains a piece of code in plain words, using Google's Gemini.
// The key stays on the server: it is read from the GEMINI_API_KEY setting in Vercel.

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const LIMIT = 6000;
const PER_MINUTE = 6;
const seen = new Map();

const ALLOWED = /^https:\/\/[\w.-]*vercel\.app$|^https?:\/\/localhost(:\d+)?$/;

function allowed(req) {
  const origin = req.headers.origin;
  // Browsers always send an origin for POST. Accept only this site.
  return !origin || ALLOWED.test(origin);
}

function tooMany(ip) {
  const now = Date.now();
  const times = (seen.get(ip) ?? []).filter((t) => now - t < 60_000);
  times.push(now);
  seen.set(ip, times);
  return times.length > PER_MINUTE;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  if (!allowed(req)) return send(res, 403, { error: "Not allowed from here." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(res, 503, { error: "Explanations aren't switched on yet." });

  const ip = String(req.headers["x-forwarded-for"] ?? req.socket?.remoteAddress ?? "")
    .split(",")[0]
    .trim();
  if (tooMany(ip))
    return send(res, 429, { error: "Too many requests. Wait a minute and try again." });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body ?? {});
  const code = String(body.code ?? "").slice(0, LIMIT);
  const title = String(body.title ?? "").slice(0, 120);
  if (!code.trim()) return send(res, 400, { error: "There is no code to explain." });

  const prompt = [
    "You explain source code to someone who is not good at coding.",
    "Use plain English, short sentences, and no jargon without a one-line definition.",
    "Say what the code does, step by step, and what goes in and comes out.",
    "Do not guess the author's reasons. If something is unclear, say so.",
    "Answer in at most 180 words, as a short list of steps.",
    title ? `The piece is called: ${title}` : "",
    "",
    "Code:",
    code,
  ].join("\n");

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.2 },
        }),
      },
    );
    if (!r.ok)
      return send(res, 502, { error: "The explanation service didn't answer. Try again later." });
    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();
    if (!text) return send(res, 502, { error: "The explanation came back empty. Try again." });
    return send(res, 200, { text, model: MODEL });
  } catch {
    return send(res, 502, { error: "The explanation service couldn't be reached." });
  }
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
  return undefined;
}
