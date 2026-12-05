# Architecture

## Runtime topology

- Browser/PWA: React + Vite + TypeScript in `apps/web`.
- API: Hono on Cloudflare Workers in `workers/api`.
- Relational persistence: Cloudflare D1 (SQLite).
- Authentication: Better Auth, to be configured after confirming the installed version's Cloudflare/D1 adapter requirements.
- Shared validation and types: packages under `packages/`.

## Boundaries

The browser must not connect directly to D1. All private data access and financial calculations run in the Worker. The API is versioned under `/api/v1`.

## Financial representation

KES amounts are integer minor units (1 KES = 100 minor units). Share quantity is integer. Avoid floating-point arithmetic for authoritative balances, order values, fees, and cost basis.

## Trading mode

The initial release supports paper trading only. It does not accept deposits or route orders to an exchange or broker.

## Data integrity

Order placement, reservations, executions, journal entries, and holding updates must be performed as an atomic operation. All state-changing order requests require an idempotency key. Posted journal entries are immutable; corrections use reversal transactions.

## Market data

Every price must carry source, data type, status, and as-of timestamp. Test fixtures are not market data and must be labelled TEST/SIMULATED. Production data requires a verified authorised source and licence.
