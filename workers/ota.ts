// Self-hosted over-the-air updates for the Sac Herd app: an expo-updates protocol v1 server
// (https://docs.expo.dev/technical-specs/expo-updates-1/) on R2. No EAS, no Expo account.
//
// R2 bucket `sacherd-updates` (binding UPDATES):
//   assets/<sha256 hex>                                    every bundle and asset, content-addressed, never changed
//   updates/<channel>/<platform>/<runtime>/<time>_<id>.json  every update ever published (history, rollback source)
//   pointers/<channel>/<platform>/<runtime>.json           what the manifest endpoint serves now (one object = atomic)
//   runtimes/<platform>/<runtime>.json                     a native build with this runtime version exists
//
// Endpoints (all under /updates):
//   GET  /manifest            the protocol: newest update, noUpdateAvailable or rollBackToEmbedded, signed
//   GET  /assets/<sha256>     an asset or bundle, immutable (HEAD = does it exist)
//   PUT  /assets/<sha256>     (Bearer OTA_PUBLISH_TOKEN) ?ext=png (none = JS bundle): store one file, streamed;
//                             R2 itself rejects a body whose SHA-256 is not <sha256>
//   POST /publish             (Bearer) JSON: per platform the runtime + the files (already PUT), see PublishBody
//
// The publisher (herdr-app tools/ota/ota.mjs) hashes and uploads only the files R2 does not have yet, then
// publishes: the Worker never buffers or hashes a bundle (little CPU and memory on any Workers plan).
//   POST /rollback            (Bearer) JSON {channel, platform, runtimeVersion, to: "embedded" | <update id>}
//   POST /runtime             (Bearer) JSON {platform, runtimeVersion, version?, build?, commit?}: a native build exists
//   GET  /runtime             (Bearer) ?platform=&runtimeVersion= -> 200 record / 404
//   GET  /history             (Bearer) ?channel=&platform=&runtimeVersion= -> what is served, the native build, the last 50 updates
//   POST|DELETE /devices      (Bearer CRASH_INGEST_TOKEN) the app's push token: "update ready" pushes, workers/push.ts
//
// After a publish, every registered phone of that channel + platform + runtime gets "Sac Herd update ready"
// (workers/push.ts, in ctx.waitUntil: publish answers first). `notify: false` in the publish body skips it.
//
// Privacy: nothing is logged or stored about the phones that ask. Request headers are only used to pick the answer.

import { bearerMatches } from "./auth";
import { handleDevices, notifyUpdate, type PushEnv } from "./push";

type Platform = "ios" | "android";

type Asset = { hash: string; key: string; contentType: string; fileExtension?: string; url: string };
type Manifest = {
  id: string;
  createdAt: string;
  runtimeVersion: string;
  launchAsset: Asset;
  assets: Asset[];
  metadata: Record<string, string>;
  extra: Record<string, unknown>;
};
type UpdateRecord = { id: string; createdAt: string; commit: string; message: string; copyOf?: string; manifest: Manifest };
type Pointer =
  | ({ kind: "update" } & UpdateRecord)
  | { kind: "rollBackToEmbedded"; commitTime: string; commit: string; message: string };

export type OtaEnv = PushEnv & { UPDATES: R2Bucket; OTA_SIGNING_KEY?: string; OTA_PUBLISH_TOKEN?: string };

const PLATFORMS: Platform[] = ["ios", "android"];
const NAME = /^[A-Za-z0-9._-]{1,64}$/;
const RUNTIME = /^[A-Za-z0-9._()+-]{1,128}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ASSET_PATH = /^\/updates\/assets\/([0-9a-f]{64})$/;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const IMMUTABLE = "public, max-age=31536000, immutable";

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
  svg: "image/svg+xml",
  ttf: "font/ttf",
  otf: "font/otf",
  woff: "font/woff",
  woff2: "font/woff2",
  json: "application/json",
  html: "text/html",
  css: "text/css",
  js: "application/javascript",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  caf: "audio/x-caf",
  mp4: "video/mp4",
  mov: "video/quicktime",
};

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/** Answers /updates/*, or null for every other path (the website). */
export async function handleOta(request: Request, env: OtaEnv, ctx?: ExecutionContext): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/updates" && !url.pathname.startsWith("/updates/")) return null;
  try {
    const route = `${request.method} ${url.pathname.replace(/\/+$/, "")}`;
    if (route === "GET /updates/manifest") return await manifest(request, env, url);
    const asset = ASSET_PATH.exec(url.pathname);
    if (asset && (request.method === "GET" || request.method === "HEAD")) return await serveAsset(request, env, asset[1]!);
    if (asset && request.method === "PUT") return (await authorize(request, env), await putAsset(request, env, url, asset[1]!));
    if (route === "POST /updates/publish") return (await authorize(request, env), await publish(request, env, ctx));
    if (url.pathname.replace(/\/+$/, "") === "/updates/devices") return await handleDevices(request, env);
    if (route === "POST /updates/rollback") return (await authorize(request, env), await rollback(request, env));
    if (route === "POST /updates/runtime") return (await authorize(request, env), await registerRuntime(request, env));
    if (route === "GET /updates/runtime") return (await authorize(request, env), await getRuntime(env, url));
    if (route === "GET /updates/history") return (await authorize(request, env), await history(env, url));
    return json({ error: "not found" }, 404);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error("ota:", e instanceof Error ? e.message : String(e));
    return json({ error: "internal error" }, 500);
  }
}

// ---------------------------------------------------------------------------------------------- manifest

async function manifest(request: Request, env: OtaEnv, url: URL): Promise<Response> {
  const h = request.headers;
  if ((h.get("expo-protocol-version") ?? "0") !== "1") throw new HttpError(406, "only expo-protocol-version 1 is served");
  const accept = h.get("accept");
  if (accept && !/multipart\/mixed|\*\/\*/i.test(accept)) throw new HttpError(406, "only multipart/mixed is served");
  const platform = h.get("expo-platform") ?? "";
  if (!isPlatform(platform)) throw new HttpError(400, "expo-platform must be ios or android");
  const runtimeVersion = h.get("expo-runtime-version") ?? "";
  if (!RUNTIME.test(runtimeVersion)) throw new HttpError(400, "missing or bad expo-runtime-version");
  const channel = h.get("expo-channel-name") || "main";
  if (!NAME.test(channel)) throw new HttpError(400, "bad expo-channel-name");
  const current = h.get("expo-current-update-id")?.toLowerCase();
  const embedded = h.get("expo-embedded-update-id")?.toLowerCase();
  const sign = h.has("expo-expect-signature");

  const pointer = await readJson<Pointer>(env, pointerKey(channel, platform, runtimeVersion));
  if (!pointer) return directive(env, { type: "noUpdateAvailable" }, sign);
  if (pointer.kind === "rollBackToEmbedded") {
    if (current && embedded && current === embedded) return directive(env, { type: "noUpdateAvailable" }, sign);
    return directive(env, { type: "rollBackToEmbedded", parameters: { commitTime: pointer.commitTime } }, sign);
  }
  if (current === pointer.manifest.id) return directive(env, { type: "noUpdateAvailable" }, sign);

  const m = pointer.manifest;
  const abs = (a: Asset): Asset => ({ ...a, url: new URL(a.url, url.origin).toString() });
  const body = JSON.stringify({ ...m, launchAsset: abs(m.launchAsset), assets: m.assets.map(abs) });
  return multipart(env, "manifest", body, sign);
}

function directive(env: OtaEnv, d: { type: string; parameters?: Record<string, unknown> }, sign: boolean) {
  return multipart(env, "directive", JSON.stringify(d), sign);
}

async function multipart(env: OtaEnv, name: "manifest" | "directive", body: string, sign: boolean): Promise<Response> {
  const headers = [`content-disposition: form-data; name="${name}"`, "content-type: application/json; charset=utf-8"];
  if (sign) {
    if (!env.OTA_SIGNING_KEY) throw new HttpError(500, "code signing requested but OTA_SIGNING_KEY is not set");
    headers.push(`expo-signature: sig="${await signRsaSha256(env.OTA_SIGNING_KEY, body)}", keyid="main"`);
  }
  const boundary = `ota-${crypto.randomUUID()}`;
  const payload = `--${boundary}\r\n${headers.join("\r\n")}\r\n\r\n${body}\r\n--${boundary}--\r\n`;
  return new Response(payload, {
    headers: {
      "content-type": `multipart/mixed; boundary=${boundary}`,
      "expo-protocol-version": "1",
      "expo-sfv-version": "0",
      "cache-control": "private, max-age=0",
    },
  });
}

// ------------------------------------------------------------------------------------------------ assets

async function serveAsset(request: Request, env: OtaEnv, sha: string): Promise<Response> {
  const key = `assets/${sha}`;
  const etag = `"${sha}"`;
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: { etag, "cache-control": IMMUTABLE } });
  const obj = request.method === "HEAD" ? await env.UPDATES.head(key) : await env.UPDATES.get(key);
  if (!obj) return json({ error: "no such asset" }, 404);
  const headers = new Headers({
    "content-type": obj.httpMetadata?.contentType ?? "application/octet-stream",
    "cache-control": IMMUTABLE,
    etag,
    "content-length": String(obj.size),
  });
  return new Response("body" in obj ? (obj as R2ObjectBody).body : null, { headers });
}

// ----------------------------------------------------------------------------------------------- publish

const contentTypeOf = (ext: string | null) => (ext === null ? "application/javascript" : (CONTENT_TYPES[ext.toLowerCase()] ?? "application/octet-stream"));

async function putAsset(request: Request, env: OtaEnv, url: URL, sha: string): Promise<Response> {
  const ext = url.searchParams.get("ext");
  if (ext !== null && !/^[A-Za-z0-9]{1,10}$/.test(ext)) throw new HttpError(400, "bad ext");
  const key = `assets/${sha}`;
  if (await env.UPDATES.head(key)) {
    await request.body?.cancel();
    return json({ ok: true, sha256: sha, existed: true });
  }
  if (!request.body || !request.headers.get("content-length")) throw new HttpError(411, "send the file with a content-length");
  try {
    await env.UPDATES.put(key, request.body, { sha256: sha, httpMetadata: { contentType: contentTypeOf(ext), cacheControl: IMMUTABLE } });
  } catch (e) {
    throw new HttpError(400, `not stored: ${e instanceof Error ? e.message : String(e)}`);
  }
  return json({ ok: true, sha256: sha, existed: false }, 201);
}

type FileRef = { sha256: string; key: string; ext?: string };
/** POST /updates/publish. `key` = the asset key the bundle asks for (the file name expo export gives it). */
type PublishBody = {
  channel?: string;
  commit?: string;
  message?: string;
  /** false = no "update ready" push for this one */
  notify?: boolean;
  expoClient?: Record<string, unknown>;
  platforms: Partial<Record<Platform, { runtimeVersion: string; launchAsset: FileRef; assets: FileRef[] }>>;
};

async function publish(request: Request, env: OtaEnv, ctx?: ExecutionContext): Promise<Response> {
  const b = parseJson<PublishBody>(await request.text());
  const channel = b.channel || "main";
  if (!NAME.test(channel)) throw new HttpError(400, "bad channel");
  const platforms = PLATFORMS.filter((p) => b.platforms?.[p]);
  if (platforms.length === 0) throw new HttpError(400, "platforms has neither ios nor android");
  const okRef = (f: FileRef | undefined, launch: boolean) =>
    !!f && SHA256_HEX.test(f.sha256 ?? "") && /^[A-Za-z0-9._-]{1,128}$/.test(f.key ?? "") && (launch || /^[A-Za-z0-9]{1,10}$/.test(f.ext ?? ""));
  for (const p of platforms) {
    const pm = b.platforms[p]!;
    if (!RUNTIME.test(pm.runtimeVersion ?? "")) throw new HttpError(400, `bad runtimeVersion for ${p}`);
    if (!okRef(pm.launchAsset, true) || !Array.isArray(pm.assets) || !pm.assets.every((a) => okRef(a, false))) throw new HttpError(400, `bad file list for ${p}`);
  }

  // every file must already be in R2 (PUT /updates/assets/<sha256>)
  const shas = [...new Set(platforms.flatMap((p) => [b.platforms[p]!.launchAsset, ...b.platforms[p]!.assets].map((f) => f.sha256)))];
  const missing: string[] = [];
  for (let i = 0; i < shas.length; i += 6) {
    const heads = await Promise.all(shas.slice(i, i + 6).map((sha) => env.UPDATES.head(`assets/${sha}`)));
    heads.forEach((h, j) => h || missing.push(shas[i + j]!));
  }
  if (missing.length) return json({ error: "files not uploaded yet", missing }, 409);

  const asset = (f: FileRef, launch: boolean): Asset => ({
    hash: hexToBase64url(f.sha256),
    key: f.key,
    contentType: contentTypeOf(launch ? null : f.ext!),
    ...(launch ? {} : { fileExtension: `.${f.ext}` }),
    url: `/updates/assets/${f.sha256}`,
  });
  const createdAt = new Date().toISOString();
  const records = platforms.map((p) => {
    const pm = b.platforms[p]!;
    const manifest: Manifest = {
      id: crypto.randomUUID(),
      createdAt,
      runtimeVersion: pm.runtimeVersion,
      launchAsset: asset(pm.launchAsset, true),
      assets: pm.assets.map((a) => asset(a, false)),
      metadata: {},
      extra: { expoClient: b.expoClient ?? {} },
    };
    return { platform: p, runtimeVersion: pm.runtimeVersion, record: { id: manifest.id, createdAt, commit: str(b.commit), message: str(b.message), manifest } as UpdateRecord };
  });

  // history records first, pointers last: a reader sees the old update or the complete new one
  for (const r of records) await putJson(env, historyKey(channel, r.platform, r.runtimeVersion, r.record), r.record);
  for (const r of records) await putJson(env, pointerKey(channel, r.platform, r.runtimeVersion), { kind: "update", ...r.record } satisfies Pointer);
  // the phones on these runtimes hear about it after the answer (workers/push.ts never throws)
  if (b.notify !== false && ctx)
    ctx.waitUntil(Promise.all(records.map((r) => notifyUpdate(env, channel, r.platform, r.runtimeVersion, { updateId: r.record.id, message: r.record.message }))));

  const out = [];
  for (const r of records) {
    const native = await env.UPDATES.head(runtimeKey(r.platform, r.runtimeVersion));
    out.push({ platform: r.platform, runtimeVersion: r.runtimeVersion, id: r.record.id, files: r.record.manifest.assets.length + 1, nativeBuild: !!native });
  }
  return json({ ok: true, channel, createdAt, notify: b.notify !== false, updates: out });
}

// ---------------------------------------------------------------------------------------------- rollback

async function rollback(request: Request, env: OtaEnv): Promise<Response> {
  const b = parseJson<{ channel?: string; platform?: string; runtimeVersion?: string; to?: string }>(await request.text());
  const channel = b.channel || "main";
  const platform = b.platform ?? "";
  const runtimeVersion = b.runtimeVersion ?? "";
  if (!NAME.test(channel) || !isPlatform(platform) || !RUNTIME.test(runtimeVersion)) throw new HttpError(400, "need channel, platform (ios|android) and runtimeVersion");
  const now = new Date().toISOString();
  if (b.to === "embedded") {
    const pointer: Pointer = { kind: "rollBackToEmbedded", commitTime: now, commit: "", message: "rolled back to the embedded update" };
    await putJson(env, pointerKey(channel, platform, runtimeVersion), pointer);
    return json({ ok: true, channel, platform, runtimeVersion, serving: "embedded", commitTime: now });
  }
  const to = (b.to ?? "").toLowerCase();
  if (!UUID.test(to)) throw new HttpError(400, 'to must be "embedded" or an update id (GET /updates/history)');
  const source = await findUpdate(env, channel, platform, runtimeVersion, to);
  if (!source) throw new HttpError(404, `no update ${to} in ${channel}/${platform}/${runtimeVersion}`);
  // Clients only move to a NEWER update, so a rollback is a copy of the old one with a new id and time.
  const id = crypto.randomUUID();
  const record: UpdateRecord = {
    id,
    createdAt: now,
    commit: source.commit,
    message: `rollback to ${source.copyOf ?? source.id}${source.message ? `: ${source.message}` : ""}`,
    copyOf: source.copyOf ?? source.id,
    manifest: { ...source.manifest, id, createdAt: now },
  };
  await putJson(env, historyKey(channel, platform, runtimeVersion, record), record);
  await putJson(env, pointerKey(channel, platform, runtimeVersion), { kind: "update", ...record } satisfies Pointer);
  return json({ ok: true, channel, platform, runtimeVersion, serving: id, copyOf: record.copyOf });
}

async function findUpdate(env: OtaEnv, channel: string, platform: Platform, runtimeVersion: string, id: string): Promise<UpdateRecord | null> {
  const prefix = historyPrefix(channel, platform, runtimeVersion);
  let cursor: string | undefined;
  do {
    const page = await env.UPDATES.list({ prefix, cursor });
    const hit = page.objects.find((o) => o.key.endsWith(`_${id}.json`));
    if (hit) return readJson<UpdateRecord>(env, hit.key);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return null;
}

// ------------------------------------------------------------------------------------- runtimes + history

async function registerRuntime(request: Request, env: OtaEnv): Promise<Response> {
  const b = parseJson<{ platform?: string; runtimeVersion?: string; version?: string; build?: string; commit?: string }>(await request.text());
  const platform = b.platform ?? "";
  const runtimeVersion = b.runtimeVersion ?? "";
  if (!isPlatform(platform) || !RUNTIME.test(runtimeVersion)) throw new HttpError(400, "need platform (ios|android) and runtimeVersion");
  const record = { platform, runtimeVersion, version: str(b.version), build: str(b.build), commit: str(b.commit), registeredAt: new Date().toISOString() };
  await putJson(env, runtimeKey(platform, runtimeVersion), record);
  return json({ ok: true, ...record });
}

async function getRuntime(env: OtaEnv, url: URL): Promise<Response> {
  const platform = url.searchParams.get("platform") ?? "";
  const runtimeVersion = url.searchParams.get("runtimeVersion") ?? "";
  if (!isPlatform(platform) || !RUNTIME.test(runtimeVersion)) throw new HttpError(400, "need platform (ios|android) and runtimeVersion");
  const record = await readJson(env, runtimeKey(platform, runtimeVersion));
  return record ? json(record) : json({ error: "no native build registered for this runtime" }, 404);
}

async function history(env: OtaEnv, url: URL): Promise<Response> {
  const channel = url.searchParams.get("channel") || "main";
  const platform = url.searchParams.get("platform") ?? "";
  const runtimeVersion = url.searchParams.get("runtimeVersion") ?? "";
  if (!NAME.test(channel) || !isPlatform(platform) || !RUNTIME.test(runtimeVersion)) throw new HttpError(400, "need platform (ios|android) and runtimeVersion");
  const keys: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await env.UPDATES.list({ prefix: historyPrefix(channel, platform, runtimeVersion), cursor });
    keys.push(...page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  keys.sort().reverse();
  const pointer = await readJson<Pointer>(env, pointerKey(channel, platform, runtimeVersion));
  const updates = [];
  for (const k of keys.slice(0, 50)) {
    const r = await readJson<UpdateRecord>(env, k);
    if (r) updates.push({ id: r.id, createdAt: r.createdAt, commit: r.commit, message: r.message, copyOf: r.copyOf, files: r.manifest.assets.length + 1 });
  }
  const serving = !pointer
    ? { kind: "embedded", why: "nothing published" }
    : pointer.kind === "update"
      ? { kind: "update", id: pointer.id, createdAt: pointer.createdAt, commit: pointer.commit, copyOf: pointer.copyOf }
      : { kind: "embedded", why: "rolled back", commitTime: pointer.commitTime };
  const native = await readJson(env, runtimeKey(platform, runtimeVersion));
  return json({ channel, platform, runtimeVersion, nativeBuild: native, serving, updates });
}

// ------------------------------------------------------------------------------------------------- utils

async function authorize(request: Request, env: OtaEnv): Promise<void> {
  if (!env.OTA_PUBLISH_TOKEN) throw new HttpError(503, "publishing is off: OTA_PUBLISH_TOKEN is not set");
  if (!(await bearerMatches(request, env.OTA_PUBLISH_TOKEN))) throw new HttpError(401, "bad token");
}

const isPlatform = (p: string): p is Platform => p === "ios" || p === "android";
const str = (v: unknown) => (typeof v === "string" ? v.slice(0, 500) : "");
const pointerKey = (c: string, p: Platform, r: string) => `pointers/${c}/${p}/${r}.json`;
const runtimeKey = (p: Platform, r: string) => `runtimes/${p}/${r}.json`;
const historyPrefix = (c: string, p: Platform, r: string) => `updates/${c}/${p}/${r}/`;
const historyKey = (c: string, p: Platform, r: string, u: UpdateRecord) => `${historyPrefix(c, p, r)}${u.createdAt.replace(/[-:.]/g, "")}_${u.id}.json`;

function parseJson<T>(text: string): T {
  try {
    const v = JSON.parse(text);
    if (v && typeof v === "object") return v as T;
  } catch {
    // fall through
  }
  throw new HttpError(400, "body is not a JSON object");
}

async function readJson<T = unknown>(env: OtaEnv, key: string): Promise<T | null> {
  const obj = await env.UPDATES.get(key);
  return obj ? ((await obj.json()) as T) : null;
}

async function putJson(env: OtaEnv, key: string, value: unknown) {
  await env.UPDATES.put(key, JSON.stringify(value), { httpMetadata: { contentType: "application/json" } });
}

function base64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** SHA-256 hex -> the base64url form the manifest's `hash` uses. */
const hexToBase64url = (h: string) =>
  base64(Uint8Array.from(h.match(/../g)!, (x) => parseInt(x, 16)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

// RSA-SHA256 (PKCS#1 v1.5) over the exact body bytes, as expo-updates verifies it. The key may be PKCS#8
// ("BEGIN PRIVATE KEY") or PKCS#1 ("BEGIN RSA PRIVATE KEY", what `expo-updates codesigning:generate` writes).
let signingKey: { pem: string; key: Promise<CryptoKey> } | null = null;

async function signRsaSha256(pem: string, data: string): Promise<string> {
  if (signingKey?.pem !== pem) signingKey = { pem, key: importPrivateKey(pem) };
  let key: CryptoKey;
  try {
    key = await signingKey.key;
  } catch {
    signingKey = null;
    throw new HttpError(500, "OTA_SIGNING_KEY is not a valid RSA private key");
  }
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(data));
  return base64(new Uint8Array(sig));
}

function importPrivateKey(pem: string): Promise<CryptoKey> {
  const pkcs1 = pem.includes("BEGIN RSA PRIVATE KEY");
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "")), (c) => c.charCodeAt(0));
  const pkcs8 = pkcs1 ? wrapPkcs1(der) : der;
  return crypto.subtle.importKey("pkcs8", pkcs8, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}

/** PKCS#1 RSAPrivateKey -> PKCS#8 PrivateKeyInfo { version 0, rsaEncryption, OCTET STRING(key) }. */
function wrapPkcs1(key: Uint8Array): Uint8Array<ArrayBuffer> {
  const len = (n: number) => (n < 0x80 ? [n] : n < 0x100 ? [0x81, n] : n < 0x10000 ? [0x82, n >> 8, n & 0xff] : [0x83, n >> 16, (n >> 8) & 0xff, n & 0xff]);
  const tlv = (tag: number, body: Uint8Array) => new Uint8Array([tag, ...len(body.length), ...body]);
  const version = new Uint8Array([0x02, 0x01, 0x00]);
  const algorithm = new Uint8Array([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00]);
  const octet = tlv(0x04, key);
  return tlv(0x30, new Uint8Array([...version, ...algorithm, ...octet]));
}
