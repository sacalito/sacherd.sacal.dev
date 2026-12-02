#!/bin/bash
# Deploy the committed code to Cloudflare with wrangler, then push. Nothing deploys on push.
# Refuses uncommitted changes, so what is live is always a commit that is in GitHub.
# Login: CLOUDFLARE_API_TOKEN if set, else the token in $CF_TOKEN_FILE if that file exists,
# else wrangler's own saved login (bunx wrangler login). The account comes from wrangler.jsonc.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -n "$(git status --porcelain)" ]; then
  echo "Uncommitted changes: commit first, then deploy." >&2; exit 1
fi
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -n "${CF_TOKEN_FILE:-}" ] && [ -r "$CF_TOKEN_FILE" ]; then
  export CLOUDFLARE_API_TOKEN="$(cat "$CF_TOKEN_FILE")"
fi
bun run check
bunx wrangler deploy --message "$(git log -1 --format='%h %s' | cut -c1-100)"
git push
