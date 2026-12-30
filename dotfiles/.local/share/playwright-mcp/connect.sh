#!/bin/sh
set -eu

if [ -z "${T3CODE_THREAD_ID:-}" ] && [ "${HERDR_ENV:-}" != 1 ]; then
    echo "Chrome MCP requires T3 or Herdr" >&2
    exit 1
fi

# Never fall back to an interactive connection when the credential is missing.
case "$(uname -s)" in
    Darwin) PLAYWRIGHT_MCP_EXTENSION_TOKEN=$(/usr/bin/security find-generic-password -s pi-playwright-mcp -a "$(id -un)" -w) ;;
    Linux) PLAYWRIGHT_MCP_EXTENSION_TOKEN=$(secret-tool lookup service pi-playwright-mcp account "$(id -un)") ;;
    *)
        echo "Unsupported platform for Chrome MCP" >&2
        exit 1
        ;;
esac
: "${PLAYWRIGHT_MCP_EXTENSION_TOKEN:?Missing Playwright extension token}"
export PLAYWRIGHT_MCP_EXTENSION_TOKEN

exec node "$HOME/.local/share/playwright-mcp/node_modules/@playwright/mcp/cli.js" --extension --background
