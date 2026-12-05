# Security baseline

- Never commit API keys, database credentials, session secrets, or `.dev.vars`.
- Authenticate private API routes and authorise every record against the current user.
- Enforce admin access using server-side roles; never trust client-supplied role values.
- Validate all request bodies, query parameters, and path parameters.
- Use parameterised D1 statements.
- Apply rate limits to authentication, search, and order endpoints.
- Use secure, HttpOnly, SameSite cookies for browser sessions.
- Do not expose stack traces, SQL errors, or secrets in API responses.
- Log security-relevant events without storing raw passwords, session tokens, or unnecessary personal data.
- Keep paper-trading balances and ledger entries server-authoritative.
- Treat all seeded instruments and quotes as synthetic test fixtures.
