import { createRequestHandler } from "react-router";
import { handleApt, type AptEnv } from "./apt";
import { handleCrashes, type CrashEnv } from "./crashes";
import { handleMac, type MacEnv } from "./mac";
import { handleOta, type OtaEnv } from "./ota";

// The Worker: static files come from the assets (build/client), /updates/* is the app's over-the-air
// update server (workers/ota.ts, R2 binding UPDATES), /crashes the app's crash reports (workers/crashes.ts), the "update ready"
// pushes + /updates/devices workers/push.ts, /mac/* the native Mac app's update feed (workers/mac.ts), /apt/*
// the Linux apt repository (workers/apt.ts), everything
// else is the React Router app.

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

const SECURITY: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
};

export default {
  async fetch(request, env, ctx) {
    const response =
      (await handleOta(request, env as OtaEnv, ctx)) ??
      (await handleMac(request, env as MacEnv)) ??
      (await handleApt(request, env as AptEnv)) ??
      (await handleCrashes(request, env as CrashEnv)) ??
      (await requestHandler(request));
    const out = new Response(response.body, response);
    for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
    return out;
  },
} satisfies ExportedHandler<Env>;
