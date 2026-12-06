// Crash reports from the Sac Herd app (herdr-app src/ui/crash-report.ts; the Mac app mac/src/crash.rs sends the same
// JSON with platform "macos"): after a crash, the next launch sends the saved report here. Stored in R2 (bucket `sacherd-updates`, binding UPDATES) under
//   crashes/<newest-first key>_<uuid>.json      one report as sent + receivedAt; never changed
//
// Endpoints:
//   POST /crashes          (Bearer CRASH_INGEST_TOKEN: built into the app, so it only stops random traffic)
//                          JSON {report, platform?, appVersion?, runtimeVersion?, updateId?, os?, osVersion?, model?, crashedAt?}
//                          at most 256 KB (413 above), at most RATE reports per minute per IP (429 above)
//   GET  /crashes          (Bearer OTA_PUBLISH_TOKEN) ?limit=1..200 (default 50): the newest first, first line of each
//   GET  /crashes/<id>     (Bearer OTA_PUBLISH_TOKEN) one report in full
//
// Privacy: no device id, no account, no IP stored. The IP is only the key of the rate limit, never written down.

import { bearerMatches } from "./auth";

export type CrashEnv = Env & { UPDATES: R2Bucket; CRASH_INGEST_TOKEN?: string; OTA_PUBLISH_TOKEN?: string; CRASH_RATE?: RateLimit };

const MAX_BYTES = 256 * 1024;
const ID = /^[0-9]{13}_[0-9a-f-]{36}$/;
const FIELDS = ["platform", "appVersion", "runtimeVersion", "updateId", "os", "osVersion", "model", "crashedAt"] as const;
// Keys sort newest first: R2 lists in ascending key order.
const FAR = 9_999_999_999_999;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/** Answers /crashes and /crashes/*, or null for every other path. */
export async function handleCrashes(request: Request, env: CrashEnv): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  if (path !== "/crashes" && !path.startsWith("/crashes/")) return null;
  try {
    if (request.method === "POST" && path === "/crashes") return await ingest(request, env);
    if (request.method === "GET" && path === "/crashes") return (await admin(request, env)) ?? (await list(env, url));
    const one = /^\/crashes\/([^/]+)$/.exec(path);
    if (request.method === "GET" && one) return (await admin(request, env)) ?? (await show(env, one[1]!));
    return json({ error: "not found" }, 404);
  } catch (e) {
    console.error("crashes:", e instanceof Error ? e.message : String(e));
    return json({ error: "internal error" }, 500);
  }
}

async function ingest(request: Request, env: CrashEnv): Promise<Response> {
  if (!env.CRASH_INGEST_TOKEN) return json({ error: "crash reports are off" }, 503);
  if (!(await bearerMatches(request, env.CRASH_INGEST_TOKEN))) return json({ error: "bad token" }, 401);
  if (env.CRASH_RATE) {
    const { success } = await env.CRASH_RATE.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" });
    if (!success) return json({ error: "too many reports" }, 429);
  }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BYTES) return json({ error: `over ${MAX_BYTES} bytes` }, 413);
  const text = await readCapped(request);
  if (text === null) return json({ error: `over ${MAX_BYTES} bytes` }, 413);

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return json({ error: "body is not JSON" }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.report !== "string" || !body.report.trim()) {
    return json({ error: "report (string) is required" }, 400);
  }
  const record: Record<string, string> = { report: body.report };
  for (const k of FIELDS) if (typeof body[k] === "string") record[k] = (body[k] as string).slice(0, 200);
  const now = Date.now();
  const id = `${String(FAR - now).padStart(13, "0")}_${crypto.randomUUID()}`;
  const first = body.report.split("\n", 1)[0]!.slice(0, 200);
  await env.UPDATES.put(`crashes/${id}.json`, JSON.stringify({ id, receivedAt: new Date(now).toISOString(), ...record }), {
    httpMetadata: { contentType: "application/json" },
    customMetadata: { receivedAt: new Date(now).toISOString(), platform: record.platform ?? "", appVersion: record.appVersion ?? "", updateId: record.updateId ?? "", first },
  });
  return json({ ok: true, id }, 201);
}

/** The body as text, or null once it passes MAX_BYTES (stops reading there). */
async function readCapped(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel().catch(() => {});
      return null;
    }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) all.set(p, (at += p.byteLength) - p.byteLength);
  return new TextDecoder().decode(all);
}

async function admin(request: Request, env: CrashEnv): Promise<Response | null> {
  if (!env.OTA_PUBLISH_TOKEN) return json({ error: "reading is off: OTA_PUBLISH_TOKEN is not set" }, 503);
  return (await bearerMatches(request, env.OTA_PUBLISH_TOKEN)) ? null : json({ error: "bad token" }, 401);
}

async function list(env: CrashEnv, url: URL): Promise<Response> {
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 50));
  const res = await env.UPDATES.list({ prefix: "crashes/", limit, include: ["customMetadata"] });
  return json({
    crashes: res.objects.map((o) => ({ id: o.key.slice("crashes/".length, -".json".length), size: o.size, ...o.customMetadata })),
    more: res.truncated,
  });
}

async function show(env: CrashEnv, id: string): Promise<Response> {
  if (!ID.test(id)) return json({ error: "bad id" }, 400);
  const obj = await env.UPDATES.get(`crashes/${id}.json`);
  if (!obj) return json({ error: "not found" }, 404);
  return new Response(obj.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
