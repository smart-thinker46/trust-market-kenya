# Trust Market API

Phase 1 is a NestJS modular monolith with PostgreSQL as the authoritative store. This API currently implements private Business/KYB drafts, OTP/session foundations, catalog, protected-order state, delivery and finance-ledger slices. It is not yet connected to a production SMS, identity-verification, payment or payout provider.

## Local start

1. Copy `.env.example` to `.env` and set a local-only database URL.
2. Run `docker compose up -d` in this directory.
3. Run `npm install`, `npm run db:migrate`, then `npm run start:dev`.

The migration runner only records and applies ordered SQL migration files. It must never run against a production database without a reviewed deployment process.

## Module ownership

- `identity` owns OTP challenges and opaque sessions. SMS delivery still belongs behind a provider adapter.
- `business` owns seller profiles, verification applications and KYB decisions.
- `audit` owns immutable audit/outbox events.

The temporary `x-tm-user-id` development header exists solely to exercise ownership checks before the Identity module is wired. It must be replaced by verified session middleware before any shared/staging deployment.
