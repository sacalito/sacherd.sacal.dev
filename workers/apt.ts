import { bearerMatches } from "./auth";

// apt repository of Sac Herd for Linux (herdr-app `mac/`, packed by `mac/scripts/sacherd-deb.sh`), R2 bucket
// `sacherd-updates` under `apt/`. Same token as the Mac feed and the phone's OTA publishing (OTA_PUBLISH_TOKEN).
//
//   GET  /apt/sacherd.gpg                                   the signing key (binary, for /etc/apt/keyrings)
//   GET  /apt/dists/stable/{InRelease,Release,Release.gpg}  signed index (InRelease is written last = the switch)
//   GET  /apt/dists/stable/main/binary-<arch>/Packages[.gz] and .../by-hash/SHA256/<sha256> (Acquire-By-Hash)
//   GET  /apt/pool/main/s/sacherd/sacherd_<version>_<arch>.deb
//   PUT  any of the above                                   (Bearer) streamed; `?sha256=` is checked by R2
//
// Install: sacherd.sacal.dev home page / herdr-app README. Publisher: herdr-app `mac/scripts/sacherd-apt-publish.sh`.

export type AptEnv = { UPDATES: R2Bucket; OTA_PUBLISH_TOKEN?: string };

const ARCH = "(?:amd64|arm64)";
const PATHS: [RegExp, string, string][] = [
  [/^sacherd\.(gpg|asc)$/, "application/pgp-keys", "public, max-age=3600"],
  [/^dists\/stable\/(InRelease|Release|Release\.gpg)$/, "text/plain; charset=utf-8", "no-cache"],
  [new RegExp(`^dists/stable/main/binary-${ARCH}/Packages$`), "text/plain; charset=utf-8", "no-cache"],
  [new RegExp(`^dists/stable/main/binary-${ARCH}/Packages\\.gz$`), "application/gzip", "no-cache"],
  [new RegExp(`^dists/stable/main/binary-${ARCH}/by-hash/SHA256/[0-9a-f]{64}$`), "application/octet-stream", "public, max-age=31536000, immutable"],
  [new RegExp(`^pool/main/s/sacherd/sacherd_[0-9][0-9A-Za-z.+~-]*_${ARCH}\\.deb$`), "application/vnd.debian.binary-package", "public, max-age=31536000, immutable"],
];

export async function handleApt(request: Request, env: AptEnv): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/apt/")) return null;
  const path = url.pathname.slice("/apt/".length);
  const match = PATHS.find(([re]) => re.test(path));
  if (!match) return text(404, "not found");
  const [, type, cache] = match;
  const key = `apt/${path}`;
  if (request.method === "GET" || request.method === "HEAD") {
    const obj = request.method === "HEAD" ? await env.UPDATES.head(key) : await env.UPDATES.get(key);
    if (!obj) return text(404, "not found");
    const headers = new Headers({ "content-type": type, "cache-control": cache, etag: obj.httpEtag, "content-length": String(obj.size) });
    return new Response("body" in obj ? (obj as R2ObjectBody).body : null, { headers });
  }
  if (request.method === "PUT") {
    if (!env.OTA_PUBLISH_TOKEN) return text(503, "publishing is off: OTA_PUBLISH_TOKEN is not set");
    if (!(await bearerMatches(request, env.OTA_PUBLISH_TOKEN))) return text(401, "unauthorized");
    const sha256 = url.searchParams.get("sha256") ?? undefined;
    if (sha256 && !/^[0-9a-f]{64}$/.test(sha256)) return text(400, "bad sha256");
    try {
      await env.UPDATES.put(key, request.body, { ...(sha256 ? { sha256 } : {}), httpMetadata: { contentType: type } });
    } catch (e) {
      return text(400, `not stored: ${(e as Error).message}`);
    }
    return Response.json({ stored: key });
  }
  return text(405, "method not allowed");
}

function text(status: number, body: string): Response {
  return new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
