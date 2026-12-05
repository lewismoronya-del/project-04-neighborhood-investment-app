# Project 04 — Neighborhood Investment App

A Kenya-first investment learning and paper-trading platform, initially focused on instruments listed on the Nairobi Securities Exchange (NSE).

> **Development status:** Early MVP scaffolding. Paper trading only. No real-money deposits, brokerage, or live order routing.

## Product principles

- Make investing easier to understand and practise.
- Clearly distinguish verified market data from delayed, historical, test, and simulated data.
- Store monetary values as integer KES minor units (cents), never as authoritative JavaScript floating-point values.
- Keep financial operations on the server and make order submission idempotent.
- Protect user data through authentication, authorisation, validation, and auditability.

## Architecture

- `apps/web`: React, Vite, TypeScript PWA.
- `workers/api`: Cloudflare Workers API using Hono.
- `database/migrations`: SQLite-compatible Cloudflare D1 migrations.
- `packages/`: shared schemas, types, and utilities.

## Development status

The repository is being bootstrapped. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SECURITY.md](docs/SECURITY.md).

## Important market-data notice

Seed instruments and quotes are synthetic test fixtures, not official NSE data. Production market data must only be ingested from an authorised source under an appropriate licence, with source attribution and timestamps.

## Local prerequisites

- Node.js 22 LTS
- pnpm 10
- Git
- A Cloudflare account for remote D1/Workers deployment

## Getting started

Install dependencies from the repository root:

```bash
pnpm install
pnpm dev:web
```

Run the API locally in a separate terminal:

```bash
pnpm dev:api
```

Cloudflare resources and secrets are configured separately; never commit credentials or production secrets.
