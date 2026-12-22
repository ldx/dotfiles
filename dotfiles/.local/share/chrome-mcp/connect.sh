#!/bin/sh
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
