# D1 migrations

This directory contains ordered, version-controlled SQLite migrations applied through Wrangler.

- Use SQLite-compatible syntax.
- Keep Better Auth's generated schema separate from application tables.
- Confirm Better Auth's actual generated table and column names before adding foreign keys to `user(id)`.
- Never edit an already-applied migration in a shared environment; create a new forward migration.
- Run locally first, inspect the schema, then apply remotely.
- All currency amounts use integer KES minor units (100 minor units = KSh 1).
