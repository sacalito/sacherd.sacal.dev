import { bearerMatches } from "./auth";

// Update feed of the native Mac app (herdr-app `mac/`, its updater `mac/src/update.rs`), R2 bucket `sacherd-updates`
// under `mac/`. Same token as the phone's OTA publishing (OTA_PUBLISH_TOKEN).
//
//   GET  /mac/app/latest.json                     {"version", "targets": {"macos-aarch64": {"url", "sha256"}}}
//   GET  /mac/app/<version>/changelog.md          optional "what's new" (404 = none, the app goes on)
//   GET  /mac/app/<version>/<file>.tar.gz         the release (Sac Herd.app packed by `mac/scripts/package`)
//   PUT  /mac/app/<version>/<file>               (Bearer) store a release file, streamed; the sha256 in
//                                                 `?sha256=` is checked by R2
//   PUT  /mac/app/latest.json                     (Bearer) make a release live (written last, after its files)
//
// Publisher: herdr-app `mac/scripts/sacherd-publish.sh`.

export type MacEnv = { UPDATES: R2Bucket; OTA_PUBLISH_TOKEN?: string };

const LATEST = "mac/app/latest.json";
const FILE = /^\/mac\/app\/(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\/([A-Za-z0-9._-]+\.(?:tar\.gz|md))$/;

export async function handleMac(request: Request, env: MacEnv): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/mac/")) return null;
  const read = request.method === "GET" || request.method === "HEAD";
  if (url.pathname === "/mac/app/latest.json") {
    if (read) return serve(request, env, LATEST, "application/json", "no-store");
    if (request.method === "PUT") return (await denied(request, env)) ?? putLatest(request, env);
  }
  const m = FILE.exec(url.pathname);
  if (m) {
    const key = `mac/app/${m[1]}/${m[2]}`;
    const type = m[2]!.endsWith(".md") ? "text/markdown; charset=utf-8" : "application/gzip";
    if (read) return serve(request, env, key, type, "public, max-age=31536000, immutable");
    if (request.method === "PUT") {
      const bad = await denied(request, env);
      if (bad) return bad;
      const sha256 = url.searchParams.get("sha256") ?? undefined;
      if (sha256 && !/^[0-9a-f]{64}$/.test(sha256)) return text(400, "bad sha256");
      try {
        await env.UPDATES.put(key, request.body, { ...(sha256 ? { sha256 } : {}), httpMetadata: { contentType: type } });
      } catch (e) {
        return text(400, `not stored: ${(e as Error).message}`);
      }
      return Response.json({ stored: key });
    }
  }
  return text(404, "not found");
}

async function serve(request: Request, env: MacEnv, key: string, type: string, cache: string): Promise<Response> {
  const obj = request.method === "HEAD" ? await env.UPDATES.head(key) : await env.UPDATES.get(key);
  if (!obj) return text(404, "not found");
  const headers = new Headers({ "content-type": type, "cache-control": cache, etag: obj.httpEtag });
  headers.set("content-length", String(obj.size));
  return new Response("body" in obj ? (obj as R2ObjectBody).body : null, { headers });
}

/** latest.json must name files that are already stored, so a half-published release is never offered. */
async function putLatest(request: Request, env: MacEnv): Promise<Response> {
  let body: { version?: unknown; targets?: Record<string, { url?: unknown; sha256?: unknown }> };
  try {
    body = await request.json();
  } catch {
    return text(400, "not JSON");
  }
  if (typeof body.version !== "string" || !body.targets || typeof body.targets !== "object") return text(400, "needs version + targets");
  const base = `${new URL(request.url).origin}/mac/app/`;
  for (const [target, t] of Object.entries(body.targets)) {
    if (typeof t?.url !== "string" || typeof t.sha256 !== "string" || !t.url.startsWith(base)) return text(400, `bad target ${target}`);
    if (!(await env.UPDATES.head(`mac/app/${t.url.slice(base.length)}`))) return text(409, `${target}: ${t.url} is not uploaded`);
  }
  await env.UPDATES.put(LATEST, JSON.stringify(body), { httpMetadata: { contentType: "application/json" } });
  return Response.json({ live: body.version });
}

async function denied(request: Request, env: MacEnv): Promise<Response | null> {
  if (!env.OTA_PUBLISH_TOKEN) return text(503, "publishing is off: OTA_PUBLISH_TOKEN is not set");
  return (await bearerMatches(request, env.OTA_PUBLISH_TOKEN)) ? null : text(401, "unauthorized");
}

function text(status: number, body: string): Response {
  return new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
