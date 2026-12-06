// Every link and fact the pages share. Change a URL here, nowhere else.

export const SITE_URL = "https://sacherd.sacal.dev";
export const SITE_NAME = "Sac Herd";
export const TAGLINE = "Your coding agents, in your pocket.";

/** The App Store link (the app is unlisted: link only). Empty = the App Store button is hidden. */
export const APP_STORE_URL: string = "https://apps.apple.com/app/sac-herd/id6840911767";
/** Android beta on Google Play (closed test): join the group, then opt in with the Play link. */
export const BETA_GROUP_URL = "https://groups.google.com/g/sacherd-testers";
export const BETA_OPTIN_URL = "https://play.google.com/apps/testing/dev.sacal.sacherd";
/** Sac Herd for Mac (the native app): always the newest DMG (workers/mac.ts redirects to it). */
export const MAC_DMG_URL = "https://sacherd.sacal.dev/mac/download";
/** The same install from Terminal. */
export const MAC_INSTALL_CMD = 'curl -fsSL -o "$TMPDIR/s.sh" https://raw.githubusercontent.com/sacalito/herdr-app/main/mac/scripts/sacherd-install.sh && sh "$TMPDIR/s.sh"';
export const MAC_REQUIRES = "Apple silicon (M1 or newer)";
/** The open-source desktop app Sac Herd for Mac is built on (Apache-2.0). */
export const HERDR_DESKTOP_URL = "https://github.com/herdrdev/herdr-app";
export const APK_URL = "https://github.com/sacalito/herdr-app/releases/latest";
export const SOURCE_URL = "https://github.com/sacalito/herdr-app";
export const ISSUES_URL = "https://github.com/sacalito/herdr-app/issues";
export const NEW_ISSUE_URL = "https://github.com/sacalito/herdr-app/issues/new";
export const LICENSE_URL = "https://github.com/sacalito/herdr-app/blob/main/LICENSE";
export const HERDR_CORE_URL = "https://herdr.dev/core";
/** herdr-web: the web UI built to work with the app (same hub, sends its push). */
export const HERDR_WEB_URL = "https://github.com/sacalito/herdr-web";

export const PUBLISHER = "MB Smart Filtering LLC";
export const UNOFFICIAL = "Unofficial. Not made by or affiliated with the Herdr team. Herdr, its name and logo belong to them.";
export const POLICY_DATE = "2026-12-06";
export const POLICY_DATE_TEXT = "December 6, 2026";

const OG_IMAGE = `${SITE_URL}/og.png`;

/** <title>, description, canonical and the Open Graph / Twitter tags of one page. */
export function pageMeta({ title, description, path, noindex }: { title: string; description: string; path: string; noindex?: boolean }) {
  const url = `${SITE_URL}${path}`;
  return [
    { title },
    { name: "description", content: description },
    ...(noindex ? [{ name: "robots", content: "noindex" }] : [{ tagName: "link", rel: "canonical", href: url }]),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "Sac Herd: the grey kitten mascot next to the app's chat view of a coding agent." },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: OG_IMAGE },
  ];
}
