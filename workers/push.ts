// "Sac Herd update ready" pushes: when an OTA update is published (workers/ota.ts POST /updates/publish), every
// phone on that channel + platform + runtime gets a visible notification. The app (herdr-app src/ui/update-push.ts)
// registers its push token here while its notifications are on, and takes it away when they are turned off.
//
// R2 bucket `sacherd-updates` (binding UPDATES):
//   devices/<platform>/<sha256(token) hex>.json   {token, platform, runtimeVersion, channel, updatedAt}
//                                                  (the same, minus nothing, in customMetadata: one list = no reads)
//   Dropped when APNs / FCM say the token is dead (410, BadDeviceToken, UNREGISTERED) or not refreshed in 60 days.
//
// Endpoints:
//   POST   /updates/devices   (Bearer CRASH_INGEST_TOKEN: built into the app, it only stops random traffic)
//                             JSON {token, platform: "ios"|"android", runtimeVersion, channel?}; RATE per minute per IP
//   DELETE /updates/devices   (same) JSON {token, platform}
//
// Senders (ported from herdr-web server/apns.ts + server/fcm.ts to WebCrypto + fetch):
//   APNs: api.push.apple.com (production: TestFlight and the App Store), token auth = ES256 JWT from the .p8 key.
//         Secrets APNS_KEY (the .p8 file's text), APNS_KEY_ID, APNS_TEAM_ID; var APNS_TOPIC (the bundle id).
//   FCM:  HTTP v1, OAuth2 access token from an RS256 JWT of the service account. Secret FCM_SERVICE_ACCOUNT (the JSON).
//   A platform whose secrets are not set is skipped.
//
// Privacy: the push token, runtime and channel only; no device name, no IP stored (the IP is only the rate limit key).

import { bearerMatches } from "./auth";

type Platform = "ios" | "android";

export type PushEnv = Env & {
  UPDATES: R2Bucket;
  CRASH_INGEST_TOKEN?: string;
  PUSH_RATE?: RateLimit;
  APNS_KEY?: string;
  APNS_KEY_ID?: string;
  APNS_TEAM_ID?: string;
  APNS_TOPIC?: string;
  FCM_SERVICE_ACCOUNT?: string;
};

type Device = { token: string; platform: Platform; runtimeVersion: string; channel: string; updatedAt: string };
/** What the phone is told about. */
export type UpdateNotice = { updateId: string; message: string };
type Result = { status: number; reason?: string; gone?: boolean };

const STALE_MS = 60 * 24 * 3600_000;
const MAX_BODY = 4096;
const RUNTIME = /^[A-Za-z0-9._()+-]{1,128}$/;
const NAME = /^[A-Za-z0-9._-]{1,64}$/;
const APNS_TOKEN = /^[0-9a-fA-F]{16,200}$/;
const FCM_TOKEN = /^[A-Za-z0-9_:.-]{20,1024}$/;
/** an update notice older than this is stale news (the app checks by itself at every start anyway) */
const TTL_S = 24 * 3600;
const REQUEST_MS = 15_000;
/** Workers keep at most 6 connections open at once */
const PARALLEL = 6;
/** the Android channel the app makes for these (herdr-app src/ui/push.tsx UPDATES_CHANNEL) */
const ANDROID_CHANNEL = "updates";
/** one notice at a time on the phone: a newer update replaces the older one */
const COLLAPSE = "sacherd-ota";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const isPlatform = (p: unknown): p is Platform => p === "ios" || p === "android";
const tokenOk = (platform: Platform, token: string) => (platform === "ios" ? APNS_TOKEN : FCM_TOKEN).test(token);

async function sha256Hex(s: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const deviceKey = async (platform: Platform, token: string) => `devices/${platform}/${await sha256Hex(token)}.json`;

// ------------------------------------------------------------------------------------------ registration

/** POST / DELETE /updates/devices. */
export async function handleDevices(request: Request, env: PushEnv): Promise<Response> {
  if (request.method !== "POST" && request.method !== "DELETE") return json({ error: "not found" }, 404);
  if (!env.CRASH_INGEST_TOKEN) return json({ error: "registration is off" }, 503);
  if (!(await bearerMatches(request, env.CRASH_INGEST_TOKEN))) return json({ error: "bad token" }, 401);
  if (env.PUSH_RATE) {
    const { success } = await env.PUSH_RATE.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" });
    if (!success) return json({ error: "too many requests" }, 429);
  }
  if (Number(request.headers.get("content-length") ?? "0") > MAX_BODY) return json({ error: "too big" }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: "too big" }, 413);
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(text);
    if (!b || typeof b !== "object" || Array.isArray(b)) throw new Error();
  } catch {
    return json({ error: "body is not a JSON object" }, 400);
  }
  const { platform, token } = b;
  if (!isPlatform(platform) || typeof token !== "string" || !tokenOk(platform, token)) return json({ error: "need platform (ios|android) and its push token" }, 400);
  const key = await deviceKey(platform, token);

  if (request.method === "DELETE") {
    await env.UPDATES.delete(key);
    return json({ ok: true });
  }
  const runtimeVersion = typeof b.runtimeVersion === "string" ? b.runtimeVersion : "";
  const channel = typeof b.channel === "string" && b.channel ? b.channel : "main";
  if (!RUNTIME.test(runtimeVersion) || !NAME.test(channel)) return json({ error: "need runtimeVersion (and a valid channel)" }, 400);
  const device: Device = { token, platform, runtimeVersion, channel, updatedAt: new Date().toISOString() };
  await env.UPDATES.put(key, JSON.stringify(device), { httpMetadata: { contentType: "application/json" }, customMetadata: device });
  return json({ ok: true }, 201);
}

// --------------------------------------------------------------------------------------------- notifying

/** Every registered phone of this platform + channel + runtime gets "Sac Herd update ready". Run under
 *  ctx.waitUntil after a publish; never throws. Dead and stale entries are deleted on the way. */
export async function notifyUpdate(env: PushEnv, channel: string, platform: Platform, runtimeVersion: string, notice: UpdateNotice): Promise<void> {
  try {
    const on = platform === "ios" ? apnsConfig(env) : fcmConfig(env);
    if (!on) return;
    const now = Date.now();
    const targets: Device[] = [];
    const drop: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await env.UPDATES.list({ prefix: `devices/${platform}/`, cursor, include: ["customMetadata"] });
      for (const o of page.objects) {
        let d = o.customMetadata as Partial<Device> | undefined;
        if (!d?.token) d = ((await (await env.UPDATES.get(o.key))?.json()) as Partial<Device> | null) ?? undefined;
        const at = Date.parse(d?.updatedAt ?? "");
        if (!d?.token || !(at > now - STALE_MS)) drop.push(o.key);
        else if (d.channel === channel && d.runtimeVersion === runtimeVersion) targets.push(d as Device);
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);

    const send = (d: Device) => (platform === "ios" ? sendApns(on as ApnsConfig, d.token, notice) : sendFcm(on as FcmConfig, d.token, notice));
    let sent = 0;
    for (let i = 0; i < targets.length; i += PARALLEL) {
      const batch = targets.slice(i, i + PARALLEL);
      const results = await Promise.all(batch.map(send));
      for (const [j, r] of results.entries()) {
        if (r.status === 200) sent++;
        else console.error(`push ${platform}: ${r.status} ${r.reason ?? ""}${r.gone ? " (removed)" : ""}`);
        if (r.gone) drop.push(await deviceKey(platform, batch[j]!.token));
      }
    }
    for (let i = 0; i < drop.length; i += 1000) await env.UPDATES.delete(drop.slice(i, i + 1000));
    console.log(`push ${platform}/${channel}/${runtimeVersion}: ${sent}/${targets.length} sent, ${drop.length} removed`);
  } catch (e) {
    console.error(`push ${platform}:`, e instanceof Error ? e.message : String(e));
  }
}

const TITLE = "Sac Herd update ready";
const OPEN = "Open the app to update.";

/** The notification's text: the update's message (first line) when it is short, then "Open the app to update." */
export function noticeText(n: UpdateNotice): { title: string; body: string } {
  const first = n.message.split("\n", 1)[0]!.trim();
  return { title: TITLE, body: first && first.length <= 80 ? `${first}\n${OPEN}` : OPEN };
}

/** The app's data (APNs `body`, FCM `body` JSON = expo-notifications' `data`): never an agent alert. */
export const pushData = (n: UpdateNotice) => ({ kind: "ota", updateId: n.updateId });

// ------------------------------------------------------------------------------------------------- APNs

type ApnsConfig = { key: string; keyId: string; teamId: string; topic: string };

function apnsConfig(env: PushEnv): ApnsConfig | null {
  const { APNS_KEY: key, APNS_KEY_ID: keyId, APNS_TEAM_ID: teamId } = env;
  const topic = env.APNS_TOPIC || "dev.sacal.sacherd";
  return key && keyId && teamId ? { key, keyId, teamId, topic } : null;
}

const b64url = (bytes: Uint8Array | string) => {
  const b = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const pemDer = (pem: string) => Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g, "").replace(/\\n/g, "").replace(/\s+/g, "")), (c) => c.charCodeAt(0));

/** ES256 JWT for APNs token auth: header {alg, kid}, claims {iss: team id, iat}. WebCrypto's ECDSA signature is
 *  already r||s (what JWT wants). The .p8 key is PKCS#8. */
export async function apnsJwt(p8: string, keyId: string, teamId: string, now = Date.now()): Promise<string> {
  const key = await crypto.subtle.importKey("pkcs8", pemDer(p8), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const input = `${b64url(JSON.stringify({ alg: "ES256", kid: keyId }))}.${b64url(JSON.stringify({ iss: teamId, iat: Math.floor(now / 1000) }))}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(input));
  return `${input}.${b64url(new Uint8Array(sig))}`;
}

/** Apple refuses a token older than 1 h and asks not to make one more often than every 20 min. */
const JWT_MS = 50 * 60_000;
let apnsToken: { token: string; at: number; who: string } | null = null;

async function apnsBearer(c: ApnsConfig): Promise<string> {
  const who = `${c.keyId}:${c.teamId}`;
  if (!apnsToken || apnsToken.who !== who || Date.now() - apnsToken.at > JWT_MS) apnsToken = { token: await apnsJwt(c.key, c.keyId, c.teamId), at: Date.now(), who };
  return apnsToken.token;
}

/** The APNs body: a visible alert. Custom data goes under `body` (what expo-notifications hands the app as `data`). */
export function apnsPayload(n: UpdateNotice) {
  return { aps: { alert: noticeText(n), sound: "default", "thread-id": COLLAPSE }, body: pushData(n) };
}

async function sendApns(c: ApnsConfig, token: string, n: UpdateNotice): Promise<Result> {
  try {
    const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
      method: "POST",
      headers: {
        authorization: `bearer ${await apnsBearer(c)}`,
        "apns-topic": c.topic,
        "apns-push-type": "alert",
        "apns-priority": "10",
        "apns-expiration": String(Math.floor(Date.now() / 1000) + TTL_S),
        "apns-collapse-id": COLLAPSE,
        "content-type": "application/json",
      },
      body: JSON.stringify(apnsPayload(n)),
      signal: AbortSignal.timeout(REQUEST_MS),
    });
    if (r.ok) return { status: r.status };
    const text = await r.text().catch(() => "");
    let reason: string | undefined;
    try {
      reason = (JSON.parse(text) as { reason?: string }).reason;
    } catch {
      reason = text.slice(0, 200);
    }
    if (r.status === 403 && (reason === "ExpiredProviderToken" || reason === "InvalidProviderToken")) apnsToken = null;
    return { status: r.status, reason, gone: r.status === 410 || (r.status === 400 && reason === "BadDeviceToken") };
  } catch (e) {
    return { status: 0, reason: e instanceof Error ? e.message : String(e) };
  }
}

// -------------------------------------------------------------------------------------------------- FCM

type FcmConfig = { key: string; email: string; project: string; tokenUri: string };

function fcmConfig(env: PushEnv): FcmConfig | null {
  if (!env.FCM_SERVICE_ACCOUNT) return null;
  try {
    const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT) as { private_key?: string; client_email?: string; project_id?: string; token_uri?: string };
    if (!sa.private_key || !sa.client_email || !sa.project_id) throw new Error("not a service account key (private_key, client_email, project_id)");
    return { key: sa.private_key, email: sa.client_email, project: sa.project_id, tokenUri: sa.token_uri || "https://oauth2.googleapis.com/token" };
  } catch (e) {
    console.error("fcm: FCM_SERVICE_ACCOUNT:", e instanceof Error ? e.message : String(e));
    return null;
  }
}

const SCOPE = "https://www.googleapis.com/auth/firebase.messaging";

/** The RS256 JWT traded for an access token (Google's service-account flow). The key is PKCS#8. */
export async function fcmGrantJwt(pem: string, email: string, aud: string, now = Date.now()): Promise<string> {
  const key = await crypto.subtle.importKey("pkcs8", pemDer(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const iat = Math.floor(now / 1000);
  const input = `${b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64url(JSON.stringify({ iss: email, scope: SCOPE, aud, iat, exp: iat + 3600 }))}`;
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(input));
  return `${input}.${b64url(new Uint8Array(sig))}`;
}

let access: { token: string; until: number; who: string } | null = null;

async function accessToken(c: FcmConfig): Promise<string> {
  if (access && access.who === c.email && Date.now() < access.until) return access.token;
  const r = await fetch(c.tokenUri, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: await fcmGrantJwt(c.key, c.email, c.tokenUri) }),
    signal: AbortSignal.timeout(REQUEST_MS),
  });
  const j = (await r.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!r.ok || !j.access_token) throw new Error(`token: ${r.status} ${j.error ?? ""} ${j.error_description ?? ""}`.trim());
  access = { token: j.access_token, until: Date.now() + (Number(j.expires_in) || 3600) * 1000 - 5 * 60_000, who: c.email };
  return access.token;
}

/** The FCM v1 message: data only (expo-notifications builds the notification, on the app's "updates" channel). */
export function fcmMessage(token: string, n: UpdateNotice) {
  const { title, body } = noticeText(n);
  return {
    message: {
      token,
      data: { title, message: body, channelId: ANDROID_CHANNEL, body: JSON.stringify(pushData(n)) },
      android: { priority: "HIGH", ttl: `${TTL_S}s`, collapse_key: COLLAPSE },
    },
  };
}

async function sendFcm(c: FcmConfig, token: string, n: UpdateNotice): Promise<Result> {
  try {
    const r = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(c.project)}/messages:send`, {
      method: "POST",
      headers: { authorization: `Bearer ${await accessToken(c)}`, "content-type": "application/json" },
      body: JSON.stringify(fcmMessage(token, n)),
      signal: AbortSignal.timeout(REQUEST_MS),
    });
    if (r.ok) return { status: r.status };
    if (r.status === 401) access = null;
    type FcmError = { status?: string; message?: string; details?: { errorCode?: string }[] };
    const e: FcmError = ((await r.json().catch(() => ({}))) as { error?: FcmError }).error ?? {};
    const code = e.details?.find((d) => d?.errorCode)?.errorCode ?? e.status;
    const message = String(e.message ?? "");
    // UNREGISTERED = the app was removed / the token expired; INVALID_ARGUMENT only counts when it is about the token
    const gone = code === "UNREGISTERED" || (code === "INVALID_ARGUMENT" && /registration token/i.test(message));
    return { status: r.status, reason: `${code ?? ""}${message ? ` ${message}` : ""}`.trim(), gone };
  } catch (e) {
    return { status: 0, reason: e instanceof Error ? e.message : String(e) };
  }
}
