import { createRequestHandler } from "react-router";

// The Worker: static files come from the assets (build/client), everything else is the React Router app.
// No bindings, no data: this is a static marketing site.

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
  async fetch(request) {
    const response = await requestHandler(request);
    const out = new Response(response.body, response);
    for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
    return out;
  },
} satisfies ExportedHandler<Env>;
