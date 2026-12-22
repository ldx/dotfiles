#!/bin/sh
if [ -z "${T3CODE_THREAD_ID:-}" ] && [ "${HERDR_ENV:-}" != 1 ]; then
    echo "Chrome MCP requires T3 or Herdr" >&2
    exit 1
fi

dir="$HOME/.local/share/chrome-mcp"
case "$(uname -s)" in
    Darwin) exec node "$dir/connect-macos.mjs" ;;
    Linux)
        socket="$dir/bridge.sock"
        # OpenBSD nc needs -N to signal EOF when Pi closes stdin.
        if command -v nc.openbsd >/dev/null 2>&1; then
            exec nc.openbsd -N -U "$socket"
        fi
        exec nc -N -U "$socket"
        ;;
    *) exec npx -y chrome-devtools-mcp@latest --autoConnect ;;
esac
