/**
 * Strapivo marketing site Worker.
 *
 * Static pages and files are served by the ASSETS binding.
 * POST /api/lead validates a conversation request and forwards it to Stavros.
 *
 * Outbound webhook signing (HMAC-SHA256, not Bearer):
 *   X-Strapivo-Event-Id:   <eventId>
 *   X-Strapivo-Timestamp:  <submittedAt ISO-8601>
 *   X-Strapivo-Signature:  sha256=<hex HMAC-SHA256 of `${timestamp}.${eventId}.${rawBody}`>
 * The HMAC key is env.STAVROS_WEBHOOK_SECRET, which must be an encrypted Worker secret.
 * Bearer auth is not used: a static token would not bind the signature to this payload.
 */

const MAX_BODY_BYTES = 8 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLACEHOLDER_HOSTS = new Set(["example.invalid"]);

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/api/lead" || url.pathname === "/api/lead/") {
        return await handleLead(request, env);
      }
      if (url.pathname.startsWith("/api/")) {
        return json({ ok: false, error: "Not found." }, 404);
      }
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(JSON.stringify({
        message: "unhandled worker error",
        error: err instanceof Error ? err.message : "unknown"
      }));
      return json({ ok: false, error: "Something went wrong. Please try again." }, 500);
    }
  }
};

async function handleLead(request, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { Allow: "POST, OPTIONS" } });
  }
  if (request.method !== "POST") {
    return json({ ok: false, error: "Use POST to submit a conversation request." }, 405, {
      Allow: "POST, OPTIONS"
    });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "Send the form as JSON." }, 415);
  }

  const raw = await readBody(request);
  if (raw.error) return json({ ok: false, error: raw.error }, raw.status);

  let payload;
  try {
    payload = JSON.parse(raw.text);
  } catch {
    return json({ ok: false, error: "The request body must be valid JSON." }, 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return json({ ok: false, error: "The request body must be a JSON object." }, 400);
  }

  const honeypot = optionalString(payload.website) || optionalString(payload.company_url) || optionalString(payload.honeypot);
  if (honeypot) {
    // Silent success so bots do not learn that the hidden field was checked.
    return json({ ok: true }, 200);
  }

  const name = requiredString(payload.name, 120);
  const email = requiredString(payload.email, 254);
  if (!name) return json({ ok: false, error: "Please enter your name." }, 400);
  if (!email || !EMAIL_RE.test(email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }

  const org = optionalString(payload.org, 160);
  const plan = optionalString(payload.plan, 80);
  const cta = optionalString(payload.cta, 160);
  const page = optionalString(payload.page, 300);

  const webhookUrl = typeof env.STAVROS_WEBHOOK_URL === "string" ? env.STAVROS_WEBHOOK_URL.trim() : "";
  const webhookSecret = typeof env.STAVROS_WEBHOOK_SECRET === "string" ? env.STAVROS_WEBHOOK_SECRET.trim() : "";
  if (!isConfiguredWebhook(webhookUrl, webhookSecret)) {
    console.error(JSON.stringify({ message: "lead webhook is not configured" }));
    return json({
      ok: false,
      error: "Lead delivery is not configured yet. Please try again later."
    }, 503);
  }

  const eventId = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  const outbound = {
    eventId,
    submittedAt,
    name,
    email,
    org: org || "",
    plan: plan || "",
    cta: cta || "",
    page: page || ""
  };
  const body = JSON.stringify(outbound);

  let signature;
  try {
    signature = await hmacSha256Hex(webhookSecret, `${submittedAt}.${eventId}.${body}`);
  } catch (err) {
    console.error(JSON.stringify({
      message: "failed to sign lead webhook",
      eventId,
      error: err instanceof Error ? err.message : "unknown"
    }));
    return json({ ok: false, error: "Could not send your request. Please try again." }, 500);
  }

  let upstream;
  try {
    upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Strapivo-Event-Id": eventId,
        "X-Strapivo-Timestamp": submittedAt,
        "X-Strapivo-Signature": `sha256=${signature}`
      },
      body
    });
  } catch (err) {
    console.error(JSON.stringify({
      message: "lead webhook request failed",
      eventId,
      error: err instanceof Error ? err.message : "unknown"
    }));
    return json({ ok: false, error: "Could not send your request. Please try again." }, 502);
  }

  if (!upstream.ok) {
    console.error(JSON.stringify({
      message: "lead webhook returned an error",
      eventId,
      status: upstream.status
    }));
    return json({ ok: false, error: "Could not send your request. Please try again." }, 502);
  }

  console.log(JSON.stringify({ message: "lead forwarded", eventId }));
  return json({ ok: true, eventId }, 200);
}

async function readBody(request) {
  const lengthHeader = request.headers.get("content-length");
  if (lengthHeader && Number(lengthHeader) > MAX_BODY_BYTES) {
    return { error: "The request is too large.", status: 413 };
  }
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > MAX_BODY_BYTES) {
    return { error: "The request is too large.", status: 413 };
  }
  return { text: new TextDecoder().decode(buffer) };
}

function requiredString(value, max) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return "";
  return trimmed;
}

function optionalString(value, max = 200) {
  if (value == null) return "";
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.slice(0, max);
}

function isConfiguredWebhook(url, secret) {
  if (!url || !secret) return false;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  if (PLACEHOLDER_HOSTS.has(parsed.hostname) || parsed.hostname.endsWith(".invalid")) return false;
  return true;
}

async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function json(data, status, extraHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(extraHeaders || {})
    }
  });
}
