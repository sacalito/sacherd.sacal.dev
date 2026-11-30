import { type RouteConfig, index, route } from "@react-router/dev/routes";

// Every page is listed here.
export default [
  index("routes/home.tsx"),
  route("privacy", "routes/privacy.tsx"),
  route("support", "routes/support.tsx"),
  route("terms", "routes/terms.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
