// Cloudflare Worker: proxy aman antara halaman GitHub Pages dan API Anthropic.
// API key disimpan sebagai secret di Cloudflare, tidak pernah ada di index.html.

const json = (o, status, headers) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "*";
    const list = allowed.split(",").map((s) => s.trim());
    const okOrigin = allowed === "*" || list.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed === "*" ? "*" : okOrigin ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    };

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
    if (!okOrigin) return json({ error: "origin_not_allowed" }, 403, cors);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "api_key_missing" }, 500, cors);
    if ((+req.headers.get("Content-Length") || 0) > 8_000_000)
      return json({ error: "too_large" }, 413, cors);

    let b;
    try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400, cors); }

    const msgs = b.messages;
    if (!Array.isArray(msgs) || msgs.length < 1 || msgs.length > 60)
      return json({ error: "bad_messages" }, 400, cors);
    for (const m of msgs) {
      if (!m || (m.role !== "user" && m.role !== "assistant"))
        return json({ error: "bad_role" }, 400, cors);
    }

    const models = {
      quick: env.MODEL_QUICK || "claude-haiku-5-5",
      default: env.MODEL_DEFAULT || "claude-sonnet-5-5",
      complex: env.MODEL_COMPLEX || "claude-opus-5-5",
    };
    const model = models[b.tier] || models.default;
    const system = typeof b.system === "string" ? b.system.slice(0, 2000) : undefined;

    const up = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: +env.MAX_TOKENS || 4096,
        system,
        messages: msgs,
        stream: true,
      }),
    });

    return new Response(up.body, {
      status: up.status,
      headers: {
        ...cors,
        "Content-Type": up.headers.get("Content-Type") || "text/event-stream",
        "Cache-Control": "no-store",
      },
    });
  },
};
