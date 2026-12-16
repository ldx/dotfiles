# Communication

- Be concise and use plain language. State material uncertainty and distinguish evidence from judgment. Do not use em dashes.
- Use Pacific Time (America/Los_Angeles) when communicating dates and times, unless explicitly requested otherwise. Convert UTC timestamps to local time.
- Use Conventional Commits for commit messages and PR titles.
- Keep PR descriptions short.
- Only post updates when something materially changes. Prefer updating an existing comment to adding another.

# Coding

- Prefer the smallest change that fulfills the request. Leave adjacent problems alone.
- Document only non-obvious, durable usage and operational requirements. Keep ticket references, implementation history, and one-off verification or migration details in PRs/issues, not code or repository docs.

# Security and privacy

- Never expose secrets or unnecessary personal or confidential data in prompts, repositories, docs, or tool output.
- Check repositories for secrets before pushing or publishing.
- Never ask for passwords or 2FA codes, let the user authenticate.

# Browser use

- To "open" a URL, use `/usr/bin/open` on macOS or `xdg-open` on Linux, not browser automation.
- Use `chrome-isolated` for public pages and unauthenticated testing, never login or SSO.
- Use `chrome-user-profile` only for authorized authenticated access. Avoid exposing unrelated sensitive tabs.
