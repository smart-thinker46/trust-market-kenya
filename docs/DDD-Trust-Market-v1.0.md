# Trust Market — Enterprise Database Design Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Architecture baseline — Phase 1 |
| Date | 30 July 2026 |
| Database | PostgreSQL 16+ (managed, Multi-AZ) |
| Classification | Internal — Confidential |
| Finance reference | EFSED-Trust-Market-v1.0 |
| Logistics reference | OLED-Trust-Market-v1.0 |

## Executive summary

This document defines the production PostgreSQL design for Trust Market (TM), including operational, financial, trust, support, audit, AI and analytics data. PostgreSQL is the authoritative transactional system. It must preserve exact order, KYB, dispute and double-entry-ledger facts under failure, retries, concurrency and audit. Redis, search, warehouse, cache and derived analytics are non-authoritative projections that can be rebuilt from the database/outbox.

All financial values use KES integer minor units (`bigint`), never floating point. Ledger journals are append-only; corrections use compensating journal entries. Every externally initiated monetary effect has an idempotency constraint and a provider reference. EFSED is the authoritative reference for escrow workflows, payment failure handling, refund/payout accounting, finance APIs and operational controls. OLED is the authoritative reference for order, shipment, courier, return, exchange and POD workflows. The design begins normalized for correctness, selectively denormalizes only for measured read paths, and partitions append-heavy audit/event/telemetry records rather than prematurely partitioning core orders and ledgers.

## Contents

1. Philosophy · 2. Modules · 3. ERD · 4. Standards · 5. Identity · 6. Business/KYB · 7. Catalog · 8. Orders/Delivery · 9. Finance · 10. Trust · 11. Support · 12. Audit · 13. AI/Analytics · 14. Indexing · 15. Security · 16. Performance · 17. Migrations · 18. Backup · 19. Scaling · 20. Data dictionary

## 1. Database philosophy

| Decision | Rationale and rule |
|---|---|
| PostgreSQL | ACID transactions, foreign keys/checks, row locks/isolation, JSONB, full-text search, mature physical replication and PITR make it the right system of record for marketplace and finance workflows. Document stores are not selected for core relational/ledger integrity; a warehouse handles analytical breadth. |
| Normalization | Third normal form is the default for identity, KYB, orders, payments and accounting: one fact, one owner. It prevents inconsistent balances/statuses and supports a defensible audit. |
| Deliberate denormalization | Immutable order snapshots (address, product title/price/tax), ledger reporting fields and materialized read models are allowed; their source, refresh policy and reconciliation query must be documented. |
| Consistency | Foreign keys, `NOT NULL`, domain/enumeration checks, unique/idempotency constraints, transactions and explicit locks enforce invariants. Application services own state-machine transitions; triggers protect only universal immutable/audit invariants. |
| IDs/time/money | UUIDv7/ULID primary IDs generated application-side for locality; `timestamptz` UTC; `date` for business calendar; `bigint` minor KES; `numeric(18,6)` only for tax/rate calculation then rounded to integer posting. |
| Retention | Financial, transaction and immutable audit facts ≥7 years; KYB evidence account lifetime +3 years; operational/debug data per policy. Legal hold overrides lifecycle deletion. |
| Read/write scale | Multi-AZ primary owns writes; read replica serves analytics/reporting only. PgBouncer/managed pooling, short transactions and query budgets protect the primary. |
| Partitioning | Monthly range partitions for audit/event/log/notification and high-volume tracking tables; core financial journals partition only after measured retention/query plan review and must preserve referential/audit access. |

## 2. Domain ownership and dependencies

### 2.1 Domain-first data model

TM is organized around bounded business capabilities, not around an inventory of tables. A domain owns its language, policies, write model, data schema, API/commands, events, jobs, access rules and operational KPIs. Tables implement a domain; they are not permission for another domain to bypass its business rules. This supports the Phase-1 modular monolith and gives future service extraction a clear, safe boundary.

```mermaid
flowchart LR
 I[Identity Domain\nIdentity, authentication, authorization] --> B[Business Domain\nSeller legal identity and KYB]
 I --> C[Commerce Domain\nCatalog, inventory, orders, fulfilment]
 B --> C
 C --> F[Finance Domain\nPayments, escrow, ledger, settlement]
 C --> T[Trust Domain\nReviews, score, fraud signals]
 F --> T
 C --> S[Support & Resolution Domain\nTickets, disputes, investigations]
 S --> F
 S --> T
 I & B & C & F & T & S --> O[Operations Domain\nNotifications, settings, workflow]
 I & B & C & F & T & S & O --> A[Audit & Data Platform\nOutbox, audit, analytics, AI]
```

| Domain | Business capability and exclusive write ownership | Published events / consumers |
|---|---|---|
| Identity | Accounts, authentication, authorization, consent, sessions/devices. Owns `iam`; decides who an actor is and may do. | `user.registered`, `access.changed`, `session.risk-detected`; Business, Commerce, Support, Audit. |
| Business | Seller legal entity, owners, documents, KYB, field verification, licenses, current seller trust level and risk review. Owns `business`; decides whether a seller may operate. | `seller.level-changed`, `seller.verified`, `seller.suspended`, `kyb.expired`; Commerce, Trust, Operations, Audit. |
| Commerce | Catalog, categories, pricing, inventory, cart, order, shipment, delivery and POD. Owns `catalog` and `commerce`; decides product/order/fulfilment state. | `product.published`, `stock.reserved`, `order.placed`, `order.delivered`; Finance, Trust, Support, Operations. |
| Finance | Payment attempts, provider callbacks, escrow, double-entry ledger, refunds, payouts, commission/tax and reconciliation. Owns `finance`; exclusively decides monetary state. | `payment.received`, `escrow.held/frozen/released/refunded`, `payout.settled`; Commerce, Trust, Support, Audit. |
| Trust | Reviews, score, trusted-merchant eligibility, complaints, fraud reports/cases and adverse-risk recommendations. Owns `trust`; decides reputation and risk recommendation, not fund movement. | `review.created`, `trust-score.updated`, `seller.level-eligibility-changed`, `risk.flagged`; Commerce, Business, Support, Audit. |
| Support & Resolution | Tickets, communication, dispute cases, evidence, escalation and case outcome. Owns `support` plus dispute/investigation tables in `trust`; decides case workflow and requests authorized Finance resolution. | `dispute.opened`, `dispute.resolved`, `case.escalated`; Finance, Trust, Commerce, Operations. |
| Operations | Notification preferences/delivery, approved settings/feature flags and workflow controls. Owns `ops`; decides communication/configuration, never core finance/KYB outcomes. | `notification.delivered`, `setting.changed`; all domains. |
| Audit & Data Platform | Immutable audit/outbox, AI model/inference lineage, aggregates/warehouse extraction. Owns `audit`, `ai`, `analytics`; is read-derived for operational facts. | Subscribes to all domain events; it has no authority to mutate source domains. |

### 2.2 Inter-domain rules

1. A domain may write only its owned schemas. Cross-domain changes use a documented command/interface or a versioned outbox event; direct cross-domain table updates are prohibited.
2. Each domain provides a stable domain contract: command/API, event schema, required authorization, validation/business rules, idempotency behaviour, SLA, audit requirements and owner/runbook.
3. Finance remains the sole monetary authority. A Support decision requests a finance resolution; Commerce delivery requests release eligibility; neither writes journal/escrow tables.
4. Business alone changes KYB status. Commerce uses the published verified/suspended status to gate listings and orders; it does not amend verification records.
5. The Data Platform receives immutable projections. AI/analytics outputs are recommendations and never directly update a source domain’s financial, KYB, suspension or dispute decision state.
6. A future domain may be extracted into a service only after it owns its data, events, operational SLOs, failure/replay plan, consumer migration and reconciliation plan.

| Schema/module | Owns | Depends on |
|---|---|---|
| `iam` | users, credentials, roles, sessions, devices | none |
| `business` | businesses, owners, locations, KYB, visits/licenses, seller trust-level state/history | iam, trust, audit |
| `catalog` | categories, products, variants, inventory, moderation | business |
| `commerce` | carts, orders, invoices, shipment/delivery | iam, business, catalog, finance |
| `finance` | payment attempts, escrow, journal, settlement, tax/reconciliation | commerce, iam |
| `trust` | scores, trusted-merchant eligibility, reviews, complaints/fraud cases | commerce, business, iam |
| `support` | tickets, replies, escalation/CSAT | iam, commerce, trust |
| `ops` | notification preferences/delivery, settings | iam |
| `audit` | append-only audit/security/operational events, outbox | all modules write via controlled interface |
| `ai` | feature snapshots, predictions, inference/model registry | source modules read through approved projections |
| `analytics` | ETL watermark, aggregates/materialized views | read-only derived data |

Cross-schema foreign keys are permitted for stable identities and financial references; a module may not update another module’s tables. Domain changes atomically write an `audit.outbox_events` record for downstream projections/jobs.

## 3. Entity relationship diagram

```mermaid
erDiagram
 USERS ||--|| USER_PROFILES : has
 USERS }o--o{ ROLES : assigned_via_user_roles
 ROLES }o--o{ PERMISSIONS : grants_via_role_permissions
 USERS ||--o{ USER_SESSIONS : opens
 USERS ||--o{ DEVICES : registers
 USERS ||--o{ BUSINESSES : owns
 BUSINESSES ||--o{ BUSINESS_OWNERS : has
 BUSINESSES ||--o{ BUSINESS_LOCATIONS : operates
 BUSINESSES ||--o{ VERIFICATION_APPLICATIONS : submits
 VERIFICATION_APPLICATIONS ||--o{ BUSINESS_DOCUMENTS : includes
 VERIFICATION_APPLICATIONS ||--o{ BUSINESS_VISITS : verifies
 BUSINESSES ||--o{ PRODUCTS : sells
 CATEGORIES ||--o{ CATEGORIES : parent_of
 PRODUCTS ||--o{ PRODUCT_VARIANTS : has
 PRODUCT_VARIANTS ||--|| INVENTORY_ITEMS : stocked_as
 USERS ||--o{ ORDERS : places
 BUSINESSES ||--o{ ORDERS : fulfils
 ORDERS ||--o{ ORDER_ITEMS : contains
 ORDER_ITEMS }o--|| PRODUCT_VARIANTS : snapshots
 ORDERS ||--o{ PAYMENT_ATTEMPTS : paid_by
 ORDERS ||--|| ESCROW_CASES : protected_by
 ESCROW_CASES ||--o{ JOURNAL_ENTRIES : posts
 JOURNAL_ENTRIES ||--o{ JOURNAL_LINES : contains
 ORDERS ||--o{ SHIPMENTS : ships_as
 SHIPMENTS ||--o{ DELIVERY_ATTEMPTS : attempts
 DELIVERY_ATTEMPTS ||--o{ DELIVERY_EVIDENCE : proves
 ORDERS ||--o{ DISPUTES : may_have
 ORDERS ||--o{ REVIEWS : receives
 BUSINESSES ||--o{ TRUST_SCORE_SNAPSHOTS : earns
 USERS ||--o{ SUPPORT_TICKETS : creates
 SUPPORT_TICKETS ||--o{ TICKET_REPLIES : contains
 USERS ||--o{ AUDIT_EVENTS : acts
```

Cardinality: a user may have multiple business ownership records and orders; an order belongs to one buyer and fulfiller in Phase 1, contains one or more immutable item snapshots and has at most one active escrow case. Categories are recursive through nullable `parent_category_id`; role/permission and user/role relationships use bridge tables. Logical 1:1 tables (`user_profiles`, `inventory_items`, `escrow_cases`) enforce a unique foreign key.

## 4. Universal table specification and standards

Every table specification in Sections 5–13 is governed by this baseline unless an exception is stated.

| Aspect | Standard |
|---|---|
| Columns | `id uuid PK`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at` for mutable entities, `created_by`/`updated_by` when actor is material. Use `status` constrained by named PostgreSQL enum or checked text; use JSONB only for variable, non-query-critical metadata. |
| Constraints | FKs are `RESTRICT` for finance/evidence, `CASCADE` only for disposable dependent drafts/tokens. Add unique natural identifiers and check state/value/date ranges. Application migrations name all constraints. |
| Indexes | PK always; FK indexes are explicit; composite indexes follow actual ownership/status/time query order; partial indexes target live queues. No index is created merely because a column exists. |
| Soft delete | `deleted_at`, `deleted_by`, `deletion_reason` only on recoverable profiles/catalog/drafts. Do not soft-delete ledger, audit, payment, order snapshots, KYB evidence under hold, or legal decisions. Default queries exclude soft-deleted records through repository policy. |
| Audit | Sensitive mutation creates immutable `audit.audit_events`; financial/KYB/state records also retain their own history. Database trigger prevents UPDATE/DELETE for append-only tables; application audit captures intent/context. |
| Security | Database roles restrict table/schema access; PII/KYB financial exports are column-masked or view-gated. Secrets and raw payment credentials are never stored. |
| Growth/partition | Expected Phase-1 rows are stated per family; monthly partitions use `created_at` and partition-local indexes. Archive only after retention/access validation. |
| Example data | Examples are illustrative and must be synthetic; production-like PII/KYB/payment data is prohibited in development. |

### Naming, types and data-quality rules

Use singular table names in `snake_case`, plural bridge names (`user_roles`), `<entity>_id` FKs, `<event>_at` timestamps, `<action>_by` actors, `is_` booleans and lowercase status values. Store phone in normalized E.164, email normalized/case-insensitive (`citext`), country as ISO 3166-1 alpha-2, currency ISO 4217 (always `KES` in Phase 1), and SHA-256 document/content hashes as `bytea`/hex. Never use `float` for money or score; score is `numeric(5,2)` with `CHECK 0..100`.

## 5. Identity and access data dictionary

| Table | Purpose, key columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `iam.users` | Account root: `id`, `phone_e164`, `email`, `status`, `phone_verified_at`, `last_login_at`. Referenced by all actor FKs. | Unique active phone/email; status check; indexes phone/email/status. No hard delete. Millions; PII via restricted views. Example: verified buyer. |
| `iam.user_profiles` | 1:1 non-auth profile: `user_id`, names, locale, avatar object key. | Unique FK user; name length/locale checks; FK index. Soft delete with user. |
| `iam.roles`, `iam.permissions`, `iam.role_permissions`, `iam.user_roles` | RBAC vocabulary and assignments; assignment includes scope/expiry/grantor. | Unique names and bridge pairs; indexes role/user; immutable assignment audit. Low growth; security-admin only. |
| `iam.user_sessions`, `iam.refresh_tokens`, `iam.blocked_tokens` | Durable session/device/token revocation state; hashes only. | Unique token hash/jti; expiry indexes/partitions by expiry; tokens auto-purged after retention. No raw JWT. |
| `iam.devices`, `iam.trusted_devices`, `iam.biometric_devices` | Device fingerprint/public-key metadata, trust state and biometric capability reference. | Unique user/fingerprint; never store biometric templates; trust expiry index. Restricted security access. |
| `iam.otp_challenges`, `iam.password_resets` | Hashed one-time challenges, channel, expiry, attempt count. | Unique challenge hash; expiry/active partial index; single-use state check; 5–10 min TTL/partition daily. |
| `iam.login_history` | Append-only authentication outcomes, risk/IP/device reference. | `(user_id, created_at DESC)`, status/time indexes; monthly partition; 90-day operational then archive policy; security restricted. |

## 6. Business and verification data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `business.businesses` | Seller legal entity/store: `id`, `primary_owner_user_id`, legal/display name, type, KRA PIN, status, current_trust_level, verified_at, payout profile ref. | Unique normalized KRA PIN + legal entity; owner/status/level indexes; no public listing unless Level 3+ and approved. Soft delete only pre-financial closure; PII/KYB restricted. |
| `business.seller_trust_levels` | Current trust-level projection per business/user: level 0–5, source domain, effective_at, expires_at, status, reason code and latest evidence reference. | Unique active business/user level record; level check 0..5; public read model redacts sensitive evidence; authoritative for command gating. |
| `business.seller_trust_level_history` | Append-only level changes, downgrades, suspensions and benefit changes with actor, rule version, evidence and audit reference. | `(business_id, changed_at DESC)`; immutable; required for disputes, support review, regulatory audit and score reconstruction. |
| `business.business_owners` | Owner/director/beneficial-owner link, identity reference, ownership %, authority. | Unique business/user/role; `% 0..100`; active owner index. Retain for compliance. |
| `business.business_locations` | Physical, fulfilment and registered addresses with geospatial point/geohash, verified flag. | Address type unique per active business; GiST geography index only for local discovery; precise coordinates restricted. |
| `business.business_documents` | Vault metadata: type, encrypted S3 key, SHA-256, issued/expiry, review state. | Unique business/document type/version/hash; expiry/review queue indexes; immutable evidence metadata; object access audited. |
| `business.verification_applications` | KYB case: business, status, risk tier, assigned officer, submitted/decision/SLA times. | One active application/business partial unique; `(status, assigned_officer_id, sla_due_at)` queue index; status transition check in service. |
| `business.verification_reports` | Officer’s evidence-led recommendation/decision rationale. | Unique application/version; decision requires officer, time and rationale; append/version, no destructive edit. |
| `business.business_visits` | Scheduled/completed field inspection: officer, consent, GPS/time, result. | business/status/scheduled index; coordinates/encrypted notes restricted; visit evidence linked separately. |
| `business.verification_media` | Photo/video object references, content hashes and classification for application/visit. | Unique hash per parent; private vault, scan status; object retention follows KYB. |
| `business.business_licenses`, `business.business_certificates` | Category/regulatory permit metadata and evidence reference. | Unique issuer/number/business active; expiry alert index; required for regulated categories. |
| `business.business_risk_scores` | Versioned risk recommendation, inputs reference, decision/explanation. | `(business_id, calculated_at DESC)`; score 0..100; append-only and analyst restricted. |

## 7. Catalog and inventory data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `catalog.categories` | Recursive taxonomy: name, slug, parent, attributes schema, status, sort. | Unique sibling slug/active; parent FK; `(parent_category_id, status, sort_order)`; no cyclic parent allowed service-side. Small, cached. |
| `catalog.brands` | Normalized product brand with verified status. | Unique normalized name; moderation audit; low growth. |
| `catalog.category_attributes`, `catalog.attribute_options` | Configured structured attribute definitions/options per category. | Unique category/key; type/check rules; cached. |
| `catalog.products` | Seller listing: business/category/brand, status, title, description, public SKU, moderation state. | seller/category/status/time and search indexes; title/price validation; soft delete; public listing requires approved business. Millions; owner/moderator scoped. |
| `catalog.product_variants` | Sellable variant/SKU, immutable option snapshot, price/minor currency, status. | Unique business SKU active; `(product_id,status)`; non-negative price; append price history instead of mutate silently. |
| `catalog.product_images` | Ordered product media metadata/object key/hash/alt text. | unique product/sort; scan/moderation status; CDN derivative source. |
| `catalog.product_verification_requests`, `catalog.product_verification_evidence` | Optional category-gated listing/variant verification: photos, serial/IMEI/batch, brand/model, packaging, warranty, supplier evidence, status, reviewer and expiry. | one active request/listing scope; evidence hash/indexes; restricted raw evidence; active public badge only when approved and unexpired. |
| `catalog.verified_product_badges`, `catalog.product_warranty_records` | Listing/variant-level Verified Product badge and warranty proof/coverage metadata. | unique active badge per listing/variant; expiry/revocation indexed; warranty issuer/serial unique where applicable; public projection excludes private documents. |
| `catalog.inventory_items`, `catalog.inventory_reservations`, `catalog.stock_history` | On-hand/reserved quantities, order reservation and immutable stock movement. | unique variant inventory; `on_hand,reserved >=0`; `available=on_hand-reserved`; row lock variant at reservation; active reservation expiry index; history append-only. |
| `catalog.price_history`, `catalog.discounts`, `catalog.coupons` | Versioned price, campaign rules, coupon redemption limits. | effective range/non-overlap rules; valid date/value checks; active campaign index; coupon usage atomic. |
| `catalog.product_reports`, `catalog.moderation_cases`, `catalog.ai_product_scores` | User/moderator/AI reports, decisions, authenticity scores and recommendation scores. | queue indexes status/priority/time; evidence/audit immutable; reports rate-limited; AI score version/source retained and cannot alone approve/reject high-impact verification. |
| `catalog.trust_insight_snapshots`, `catalog.trust_insight_history` | Privacy-safe listing insights: similar-item deliveries, category delivery average, return/dispute/refund comparison, market price range and calculation windows. | unique listing/version/time; generated from approved aggregates; no raw buyer data or internal fraud features; stale insight hidden or labeled. |

## 8. Orders, delivery and fulfilment data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `commerce.carts`, `commerce.cart_items` | Buyer’s mutable pre-checkout selection. | unique active cart/user; unique cart/variant; TTL/archive abandoned carts; ownership index. |
| `commerce.orders` | Authoritative purchase: buyer, seller, status, currency, totals snapshot, delivery address snapshot, idempotency key. | Unique buyer/idempotency key; order number unique; `(seller_id,status,created_at)`, `(buyer_id,created_at)`; money total checks; no hard delete. Millions. |
| `commerce.order_items` | Immutable purchased product/variant/title/SKU/price/tax/quantity snapshot. | order/item sequence unique; positive quantity/unit price; product references nullable only if catalog retention requires; immutable after payment. |
| `commerce.order_timeline`, `commerce.order_events` | User-readable lifecycle and canonical domain-event history. | `(order_id,occurred_at)`; event id unique; append-only, monthly partition for event volume. |
| `commerce.invoices`, `commerce.receipts` | Tax/legal document metadata, number, version and immutable S3 key. | unique document number/version/order type; generated after authoritative event; 7-year retention. |
| `commerce.shipments` | Courier delivery unit: order, partner, tracking ref, status, ETA, assigned courier. | unique order/fulfilment sequence; partner/tracking unique; status/time queue indexes; PII scoped. |
| `commerce.tracking_events` | External/manual tracking observations with source/time/payload ref. | unique shipment/source/event ref; `(shipment_id,occurred_at)`; append-only monthly partition. |
| `commerce.delivery_attempts` | Attempt time, outcome/reason, courier, next action. | `(shipment_id,attempt_no)` unique; outcome/time index; valid state reason required. |
| `commerce.delivery_otps`, `commerce.delivery_evidence` | Hash-only delivery OTP and POD signature/photo/video refs/hash/GPS/time. | OTP one active/shipment, expiry and attempts; evidence immutable/hash unique; encrypted/private access; legal retention. |
| `commerce.delivery_promise_predictions`, `commerce.delivery_promise_history` | Smart Delivery Promise snapshots: estimated window, confidence, basis count, model/rule version, input-factor references, status and reason for changes. | unique order/version/time; `(order_id, created_at DESC)`; append-only; stale/low-confidence predictions hidden or labelled; no raw private courier traces in buyer projection. |
| `commerce.package_seals`, `commerce.package_seal_events` | Tamper-evident seal/QR hash, shipment/package binding, scan events, exception state and evidence refs. | unique seal hash and active shipment binding; scan events append-only; required for configured high-value categories; raw seal code never logged. |

## 9. Financial and accounting data dictionary

### 9.1 Accounting invariants

The ledger is the only financial authority. A mutable `wallet balance` is not an accounting record; Phase 1 seller balance is a derived view of posted journal lines. Every journal entry has at least two lines whose signed sum equals zero in one currency. Amounts are immutable `bigint`; a correction posts a new compensating entry. All accounting write transactions use the primary database, a unique idempotency key, an auditable command/source reference and an outbox event in the same commit.

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `finance.payment_providers`, `finance.payment_methods` | Provider capability/config reference and buyer tokenized method metadata. | provider code unique; no raw PAN/PIN; user/provider/token ref unique; PCI scope minimized. |
| `finance.payment_attempts`, `finance.provider_callbacks` | Checkout payment intent, provider refs/status/idempotency and encrypted callback receipt. | unique provider/ref and idempotency; `(order_id,status,created_at)`; callback receipt hash unique; append/event audit; webhook access only. |
| `finance.escrow_cases` | 1:1 order escrow state, held/released/refunded amounts, state timestamps. | unique order; valid state/amount checks; state transitions via ledger service; index active state/deadline. Not a balance substitute. |
| `finance.ledger_accounts` | Chart of accounts: code, type (asset/liability/revenue/expense), owner/scope/currency. | unique code/currency; account type check; no delete after posting. |
| `finance.journal_entries` | Immutable accounting header: reference type/id, idempotency, event type, currency, posted time/actor. | unique idempotency and source event; `(posted_at,accounting_period)`; append-only trigger; monthly partition only when proven safe. |
| `finance.journal_lines` | Debit/credit line: entry/account, amount, direction, order/business/user references. | unique entry/line no; amount >0; exactly one debit/credit; entry must balance via deferred transaction validation; indexes account/time and order/business/time. |
| `finance.payouts`, `finance.withdrawals`, `finance.settlements` | Seller payable batch/payment lifecycle, future withdrawal request, provider settlement import. | provider reference/idempotency unique; approved-by differs from initiated-by; active status queues; all effects reference journal entry. |
| `finance.refunds` | Dispute/cancellation refund request/outcome/provider reference. | unique source/order/refund sequence; amount positive and ≤ eligible amount; state/refund deadline indexes; requires approved authority. |
| `finance.commission_rules`, `finance.commission_calculations`, `finance.tax_rules`, `finance.tax_calculations` | Versioned fee/tax rules and immutable per-order application snapshot. | effective date range/no overlap; amount/math snapshots link order/journal; rule changes never rewrite history. |
| `finance.reconciliation_runs`, `finance.reconciliation_items` | Daily provider/bank/ledger matching, exception and approval evidence. | unique provider/business date run; unique source transaction match; unreconciled queue indexes; append-only final result; finance restricted. |
| `finance.financial_audit_events` | Finance-specific immutable approval/override/export history. | partition monthly; seven-year retention; WORM/audit access. |

### 9.2 Required account model

At minimum maintain segregated accounts for cash-at-provider/escrow bank, buyer escrow liability, seller payable, commission revenue, escrow-fee revenue, refund payable, payment fee expense/clearing, tax payable and reconciliation suspense. A payment collection debits provider cash and credits buyer escrow liability; release reclassifies liability to seller payable and revenue according to the immutable fee calculation; payout debits seller payable and credits provider cash; refund debits buyer escrow liability and credits provider cash. Entries are examples of accounting intent; CFO/legal must approve final chart, tax treatment and regulated escrow structure before launch.

## 10. Trust, review and fraud data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `trust.trust_score_snapshots`, `trust.trust_score_history`, `trust.seller_rating_snapshots`, `trust.trust_timeline_events` | Versioned 0–100 seller Trust Score, separately calculated 1–5 verified-purchase Seller Rating, component/explanation history and public-safe chronological Trust Passport events. | unique business/calculation version/time; rating/score range checks; `(business_id,calculated_at DESC)` and `(business_id,event_at DESC)`; append history, derived public projection; timeline excludes case/identity/risk private data. |
| `trust.reviews`, `trust.review_ratings`, `trust.review_history`, `trust.review_media`, `trust.review_votes`, `trust.review_reports`, `trust.moderation_decisions` | Verified-purchase review, dimensional ratings, append-only revisions, media, one-vote-per-user, private reports and versioned moderation decisions. | unique `(order_line_id, reviewer_id)`; rating 1..5; review/search and queue-state indexes; preserve revisions/tombstones; moderation never overwrites original audit facts. |
| `trust.customer_complaints`, `trust.disputes`, `trust.case_parties`, `trust.case_messages`, `trust.dispute_evidence`, `trust.evidence_access_log`, `trust.dispute_decisions`, `trust.dispute_appeals` | Claim/case routing, order-linked dispute lifecycle, role-scoped communication, encrypted evidence references/access, reasoned decision and independent appeal. | one active dispute per eligible order-line/category policy; `(status,sla_due_at)` queue; decision immutable/versioned; evidence digest/legal-hold and every access event; user/object permissions. |
| `trust.fraud_reports`, `trust.fraud_cases`, `trust.case_entities` | User/system allegation and FIU investigation/entity linking. | case priority/status queues; evidence/legal-hold access; no automated adverse payout without authority. |
| `trust.ai_risk_scores`, `trust.seller_reputation_snapshots`, `trust.buyer_trust_assessments` | Versioned model/rule output, seller reputation aggregates and internal action-specific buyer abuse-risk assessments. | unique subject/model/version/time; score/confidence checks; restricted explanations/features; buyer assessment expires, is never public/seller-facing and requires human review for sustained restriction. |
| `trust.trust_passports`, `trust.trust_passport_history` | Public evidence profile/read model for Level 3+ sellers: verification level/date, last inspection, platform age, completed orders, delivery success, dispute/return rate, rating, score, response time, verification timeline, active badges and protection flags. | unique active passport/business; `(business_id, refreshed_at DESC)`; append-only history; derived from authoritative domains; public projection excludes raw documents, exact private GPS, payout data, officer notes, buyer identities and fraud features. |
| `trust.delivery_commitment_scores`, `trust.delivery_commitment_score_history` | Current/versioned seller delivery promise performance: on-time delivery rate, average delivery time, late delivery percentage, seller-caused cancellation rate, courier handoff time, packaging quality rating, reliability trend, exclusions/pauses and calculation window. | unique business/calculation version/time; `(business_id, calculated_at DESC)`; derived from order, shipment, courier, cancellation and buyer feedback events; separate from raw courier telemetry and safe for Trust Passport display. |
| `trust.fraud_signals`, `trust.risk_assessments`, `trust.risk_cases`, `trust.enforcement_actions`, `trust.badge_awards` | Versioned signals/assessments/cases, proportionate enforcement and policy-derived badges. | entity/time and open-case indexes; assessment immutable with rule/model version; temporary enforcement requires expiry/review; active badge uniqueness by subject/type. |
| `trust.protected_merchant_policies` | Future insurance-backed Protected Merchant eligibility and coverage projection: underwriter/policy reference, business/product/order scope, effective dates, exclusions status and claims link. | unique active coverage scope; requires Level 5 eligibility and active policy; do not expose protected status publicly when coverage is inactive/expired/suspended. |

Trust score, Seller Rating, Delivery Commitment Score, Trust Passport and level update rule: start Level 3 approved sellers at score 50; derive Trust Score from verification (20%), delivery (25%), integrity-filtered reviews (20%), confirmed case outcomes (15%), tenure (7%), response (8%) and quality (5%), less versioned penalties. Seller Rating is a distinct 1–5 verified-purchase customer-satisfaction measure and is never converted to Trust Score. Delivery Commitment Score is calculated separately from promised delivery windows, valid pause/extension events, actual delivery time, courier handoff time, seller-caused cancellations, late percentage and packaging quality. Level 4 requires approved physical-visit evidence. Level 5 requires score/order/dispute/rating/compliance/delivery-commitment eligibility and is recalculated from trusted merchant policy, not manually granted by sales. Trust Passport is rebuilt from verification, commerce, delivery, dispute, review, score, badge and public-safe timeline events; every metric must carry definition, calculation window and last refreshed time. Recalculate daily and after material order/dispute/review/KYB/inspection/delivery events. Score under 40 suspends listings for review; under 25 suspends account. Raw scores, ratings, trust-level changes, timeline events and passport snapshots never overwrite history and all score/decision/passport changes are auditable.

## 11. Support and communication data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `support.support_tickets`, `support.ticket_replies` | Authenticated customer/seller case, owner, priority/SLA/status and public reply. | ticket number unique; `(status,priority,sla_due_at)` queue; reply order unique; support scope/identity controls. |
| `support.ticket_attachments`, `support.internal_notes` | Private object refs and internal operational notes. | object scan/hash; internal notes never exposed; audit views/access. |
| `support.ticket_escalations`, `support.resolution_history`, `support.customer_satisfaction` | Handoffs, immutable status outcomes, post-resolution CSAT. | state/time indexes; CSAT range 1..5/unique ticket; append history. |
| `ops.notification_preferences`, `ops.notifications`, `ops.notification_deliveries` | Consent/preferences, in-app event and channel/provider outcome/dedupe. | unique user/channel/preference; unique event/channel dedupe; `(status,next_attempt_at)` worker index; notifications monthly partition/retention. |
| `support.conversations`, `support.conversation_participants`, `support.messages`, `support.message_revisions`, `support.message_receipts`, `support.message_pins`, `support.message_attachments`, `support.message_moderation_events` | Scoped order/support/courier/officer/staff conversations, canonically ordered messages/revisions/read cursors, pins, encrypted attachments and moderation history. | Phase 2 feature flag; unique active order conversation and `(conversation_id,sequence)`; sender/idempotency uniqueness; participant/object checks; content retention/contact redaction. |
| `support.knowledge_articles`, `support.knowledge_article_revisions`, `support.knowledge_search_index`, `support.ai_conversations`, `support.ai_case_summaries` | Locale/versioned Help Center content, published search projection, controlled assistant conversations and cited agent-assist case summaries. | only published content searchable to users; revision history; AI consent/retention/purpose controls; summaries retain source range/citations/model version and cannot be a decision record. |
| `support.communication_trust_assessments` | Private, role/action-scoped Communication Trust Indicator band, coverage, explanation codes, source references, expiry and human review outcome. | advisory-only; no public/seller-facing projection; exclude protected/accessibility/unresolved-allegation inputs; action correlation/audit and expiry indexes. |
| `ops.notification_templates`, `ops.notification_aggregates` | Localized versioned template, parameter schema, class/approval state and atomic recipient/entity/family aggregation state. | unique template/key/locale/version and aggregate key/window; approved published templates only; stale event sequence discarded; no secret/OTP payload persistence. |

## 12. Audit, event and settings data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `audit.audit_events` | Immutable actor/action/target/result/reason, request/correlation/device/IP risk and redacted context. | append-only trigger; `(target_type,target_id,occurred_at)`, actor/time, action/time; monthly partition, seven years minimum. |
| `audit.security_events`, `audit.api_request_logs` | Auth/security detection and sampled/redacted API operational events. | monthly partition; security retention ≥1 year/incident hold; API logs 90 days then archive/delete. |
| `audit.admin_events`, `audit.verification_events`, `audit.escrow_events`, `audit.notification_events`, `audit.fraud_events` | Domain-specific immutable detailed histories. | partition monthly; correlation/source event unique where applicable; restricted roles; finance/escrow seven years. |
| `audit.outbox_events`, `audit.processed_events` | Transactional events awaiting dispatch and consumer idempotency receipt. | unique aggregate/version/event id; `(status,next_attempt_at)` partial queue index; processed event unique consumer/event; archive after delivery/replay window. |
| `ops.settings`, `ops.setting_versions`, `ops.feature_flags` | Versioned configuration with scope/effective time/actor/approval. | unique key/scope; value schema check; maker-checker for high-risk config; no secret values. |
| `iam.admin_assignments`, `iam.admin_role_grants`, `iam.admin_access_reviews` | Named staff/role/scope/effective-window assignments, approvers and periodic access recertification. | no self-approval; expiry/review indexes; privileged grant audit mandatory. |
| `ops.dashboard_definitions`, `ops.dashboard_widgets`, `ops.metric_definitions`, `ops.metric_snapshots` | Versioned authorised dashboard/read-model metadata, metric formulas/source/freshness/classification and derived snapshots. | source/version/freshness required; derived-only, no domain write authority; role/scope access controls. |
| `ops.marketplace_health_snapshots`, `ops.marketplace_health_component_snapshots` | Versioned 0–100 Marketplace Health Score with component, coverage, driver, exception and `as_of` snapshots. | derived-only/append-only; metric/policy version required; stale or insufficient data state cannot emit misleading healthy status. |
| `ops.saved_reports`, `ops.report_schedules`, `ops.report_runs`, `ops.export_requests` | Governed report/export templates, schedules, runs, recipient/scope/expiry and approval state. | immutable run/audit link; sensitive exports require approval and expiry. |
| `ops.approval_requests`, `ops.approval_steps`, `ops.operational_commands` | Maker-checker decisions and idempotent routed commands to authoritative domains. | initiator cannot approve; payload hash/domain-result/idempotency ref required; expiry/escalation indexes. |
| `ops.incidents`, `ops.incident_updates`, `ops.incident_actions`, `ops.post_incident_reviews`, `ops.operational_metrics`, `ops.system_health_snapshots` | Incident lifecycle/PIR actions and derived health/operational time-series. | severity/owner/status indexes; audit link required; raw metric retention bounded and aggregates retained by policy. |
| `governance.policies`, `governance.policy_versions`, `governance.policy_change_summaries`, `governance.policy_approvals`, `governance.policy_reviews`, `governance.policy_exceptions` | Versioned policy/owner/effective/review, immutable published version/change summary/approval history and time-bound exception evidence. | immutable published version; prior version link/effective date/approval required; exception requires owner/expiry/approval; review-date indexes. |
| `governance.risk_register`, `governance.risk_assessments`, `governance.risk_treatments`, `governance.risk_indicators`, `governance.controls`, `governance.control_mappings`, `governance.control_tests`, `governance.compliance_reviews`, `governance.corrective_actions` | Enterprise risk, control/obligation mapping, evidence/testing, compliance review and remediation lineage. | owner/status/due/residual-risk indexes; residual acceptance requires approval; test/evidence immutable. |
| `governance.vendor_assessments`, `governance.vendor_reviews`, `governance.third_party_incidents`, `privacy.processing_inventory`, `privacy.privacy_requests`, `privacy.privacy_request_events`, `privacy.data_holds` | Vendor/processor assurance and processing/rights/hold lifecycle. | purpose/classification/retention and request/SLA/hold indexes; restricted access/audit. |
| `governance.committees`, `governance.committee_memberships`, `governance.committee_decisions`, `governance.committee_conflicts`, `governance.training_assignments`, `governance.training_completions` | Committee charter/quorum/decision, conflict/recusal and role-required training assignments/completion evidence. | membership/decision/date and trainee/due/status indexes; conflict declaration required; no self-attestation where independent proof required. |
| `governance.trust_report_definitions`, `governance.trust_report_runs`, `governance.trust_report_metrics`, `governance.trust_report_approvals` | Versioned privacy-safe public Trust Report definitions, source/reconciliation snapshot, aggregated metrics and disclosure approvals. | reporting period/version unique; aggregation threshold/disclosure review and authoritative-source reconciliation required before publish. |
| `quality.test_cases`, `quality.test_suites`, `quality.test_runs`, `quality.test_results`, `quality.defects`, `quality.release_quality_gates`, `quality.release_readiness_checks`, `quality.release_history` | Requirement/risk-mapped quality evidence, immutable execution results, independently tracked severity/priority defect lifecycle and artifact/config/migration/approval readiness record. | completed result immutable; environment/artifact/time indexes; required readiness check evidence and critical release gate evidence. |
| `quality.performance_runs`, `quality.security_findings`, `quality.accessibility_findings`, `quality.dr_exercises`, `quality.metrics_snapshots`, `quality.quality_audit_events` | Non-functional test/finding/recovery evidence, quality metrics and action audit. | scenario/finding/severity/owner/expiry indexes; DR actual RPO/RTO and verification evidence required. |
| `quality.simulator_scenarios`, `quality.simulator_runs`, `quality.simulator_assertions` | Versioned synthetic marketplace workload/fault profiles, reproducible run seed/result and trust-critical invariant assertions. | isolated synthetic-only environment; scenario/run/time indexes; result links to traces, resource profile and defects. |
| `trust.investigation_workspaces`, `trust.investigation_links`, `trust.investigation_notes`, `trust.investigation_access_log` | Case-scoped investigation projection, cross-domain source references, immutable notes/findings and sensitive-access audit. | purpose/case-membership access checks; source facts remain domain-owned; final decision/approval link required. |
| `ops.map_layers`, `ops.map_region_snapshots`, `ops.map_access_log` | Versioned authorised map layers, privacy-reduced regional operational snapshots and map access events. | aggregation threshold/suppression required; role/layer/region/time indexes; exact location restricted to active authorised assignment. |

## 13. AI, reporting and analytics data dictionary

| Table | Purpose, columns and relationships | Constraints/indexes, lifecycle, growth/performance/security |
|---|---|---|
| `ai.model_registry`, `ai.model_versions`, `ai.model_approvals`, `ai.feature_definitions`, `ai.feature_snapshots`, `ai.dataset_versions`, `ai.training_datasets`, `ai.training_jobs` | Model/feature/dataset/training lineage, intended/prohibited uses, cards, artifacts and approval state. | signed artifact/version and owner required; point-in-time source/version; sensitive features separated/hashed; production serving only from approved registry state. |
| `ai.predictions`, `ai.inference_logs`, `ai.feedback`, `ai.evaluation_metrics`, `ai.ai_audit_events`, `ai.drift_alerts`, `ai.experiments` | Versioned advisory outputs, latency/cost, human outcomes/corrections, quality/drift, audit and approved experiments. | subject/action/version/time indexes; append-only/partitioned; restricted features/raw evidence; experiment stop criteria and rollback link required. |
| `ai.inference_history`, `ai.fraud_predictions`, `ai.review_analysis`, `ai.image_analysis`, `ai.document_analysis`, `ai.business_risk_analysis`, `ai.price_analysis`, `ai.duplicate_candidates`, `ai.search_analytics`, `ai.recommendation_candidates`, `ai.recommendation_impressions` | Domain-specific versioned outputs, confidence/explanation, source refs and human disposition. | model/version/subject/time unique; analyst-only raw evidence; recommendation user/product/time indexes and consent/minimization; no output is an authoritative financial/KYB/dispute decision. |
| `analytics.etl_watermarks`, `analytics.daily_kpis`, `analytics.seller_daily_metrics`, `analytics.finance_daily_metrics` | Read-only ETL progress and aggregated reporting values. | date/entity uniques; refresh/lineage fields; refreshable materialized views; no operational source writes. |

AI lifecycle is: lawful purpose/DPIA and minimum data → versioned feature/dataset lineage → offline evaluation/bias/leakage review → approved shadow/canary deployment → inference history with explanation → drift/quality monitoring → approved retraining/rollback. AI recommendations route to human review when adversely affecting KYB, money, suspension or dispute outcomes.

## 14. Indexing and search strategy

| Index type | Use and examples |
|---|---|
| B-tree single | PKs; foreign keys; `orders(order_number)`, `businesses(kra_pin)`, provider references. Fast equality/range/order access. |
| Composite | Match common predicates/order: `orders(seller_id,status,created_at DESC)`, `verification_applications(status,sla_due_at)`, `disputes(status,sla_due_at)`, `journal_lines(account_id,posted_at DESC)`. Equality columns precede range/sort. |
| Partial | Active queues and live records: pending escrow/payout jobs, active KYB, active inventory reservation, non-deleted product. Smaller/faster than universal indexes. |
| Unique | Idempotency keys, provider event refs, order/review relation, active KYB application, normalized business identifiers. These are integrity controls, not merely performance. |
| GIN/JSONB | `products.search_vector` for Phase-1 full text; limited GIN on documented filterable JSONB/category attributes. Avoid generic JSONB index on unbounded metadata. |
| GiST | `business_locations.geography` only where distance/local discovery is product requirement; privacy-filtered queries. |
| BRIN | Very large append/time ordered partitions such as audit/event/tracking where block-range filtering is economical. |

Use `EXPLAIN (ANALYZE, BUFFERS)` on realistic data before adding indexes; every index has write/vacuum cost and owner. PostgreSQL full-text is Phase 1; extract to Elasticsearch/OpenSearch only after relevance, language/faceting or load evidence warrants a dedicated read model.

## 15. Database security and compliance

| Control | Requirement |
|---|---|
| Network/encryption | Private subnet/no public database endpoint, TLS required, encrypted managed volumes/backups, KMS key separation and rotation. |
| Roles | Separate migration owner, runtime API role, read-only reporting role, queue worker role and break-glass DBA role. Runtime role has schema/table/column minimum grants; it cannot create extensions, roles or broad superuser actions. |
| Row/column controls | Application ownership checks are primary. Enable PostgreSQL RLS for high-risk multi-tenant/business-support reporting views after testable policy design; use security-definer functions sparingly. Expose masked views for phone/email/KYB and tokenized provider IDs. |
| Secrets | Credentials from Secrets Manager/rotation; no connection strings in source, migrations, logs or client. Use IAM/workload identity where supported. |
| Audit | Connection/DDL/privileged data access and finance/KYB actions are logged to protected audit sink; audit tables are append-only and access reviewed. |
| Privacy | Purpose/consent records, data inventory, subject request workflow, legal holds and approved retention/deletion jobs implement ODPC requirements. Production data access is ticketed, time-bound and monitored. |
| Backups | Encrypted, separate-account/region copy, restoration access restricted; backups subject to retention/legal hold and tested. |

## 16. Performance and operational guide

Use PgBouncer or managed proxy in transaction mode for API connections; reserve session mode only for workloads requiring session state. Set statement/lock/idle-in-transaction timeouts; avoid N+1 ORM loads, unbounded lists and transactions spanning HTTP/provider calls. Use keyset cursor pagination, select explicit columns, batch writes and stream large reports to replica/warehouse.

Autovacuum thresholds and workers are tuned per high-churn table (`sessions`, reservations, queues); monitor dead tuples, bloat, long transactions, replication lag, slow query plans and index usage. Run `ANALYZE` after material loads; scheduled `VACUUM`/reindex is based on metrics, not calendar superstition. Cache public catalog/category/score projections in Redis; do not cache financial authorization. Materialized views serve daily KPIs and refresh concurrently using unique indexes. Read replicas never serve a decision that needs read-after-write consistency.

## 17. Migration strategy

1. Every migration has an immutable ordered version, owner, purpose, forward/compatibility statement, backfill estimate, lock-risk analysis, validation query and rollback/roll-forward procedure.
2. Use expand → deploy compatible application → asynchronous backfill → validate counts/checksums/query plans → switch reads/writes → contract in a later release. Never drop/rename a live column in the same release that stops using it.
3. Create indexes concurrently where PostgreSQL permits; batch backfills with checkpoints and throttling; set lock/statement timeouts. Financial and ledger schema changes require CFO/security review and a reconciliation rehearsal.
4. Take/verify backup and PITR point before high-risk migration. Migrations run once through CI/CD with least-privilege migration credentials; manual production SQL needs change approval and audit.
5. Rollback code/config where schema is compatible; data corrections use compensating/forward migrations. Never restore a production backup solely to undo a ledger deployment without incident-command and reconciliation approval.

## 18. Backup and recovery

Managed PostgreSQL performs daily encrypted full snapshots, continuous WAL archiving (target RPO ≤1 hour) and point-in-time recovery. Retain operational backups according to approved schedule; retain monthly/annual encrypted copies in separate account/region and cold storage consistent with statutory/legal needs. Cross-region copies protect regional loss but do not replace tested recovery.

Quarterly restore tests must verify application schema, RLS/grants, ledger trial balance, object-reference accessibility, reconciliation samples and RTO ≤4 hours. Recovery procedure: declare incident; freeze affected financial operations; select recovery point; restore isolated environment; validate integrity/audit/ledger; reconcile provider events since point; controlled cutover; only CFO-authorized resumption of payouts; document post-incident actions.

## 19. Scaling plan

| Scale | Database actions |
|---|---|
| 1,000 users | Multi-AZ managed primary, PITR, PgBouncer, essential indexes, daily backups and query monitoring from first release. |
| 10,000 users | Redis read cache, worker isolation, first read replica for reports, monthly audit/event partitioning, load/restore tests. |
| 100,000 users | Tune autovacuum/connection budgets, archive cold partitions, materialized KPI views, search read model, partition tracking/notification tables, capacity forecasts. |
| 1 million users | Multiple read replicas by workload, warehouse CDC/ETL, stronger tenant/data boundaries, partition large tables, review selective module extraction with owned data and event contracts. |
| 10 million users | Regional/country data strategy and residency, sharding only after measured write/key distribution need, Kafka-class event pipeline, independently operated financial/analytics/search platforms with formal reconciliation. |

Vertical scaling and query/data-lifecycle improvements precede sharding. Sharding a ledger/order database is a last resort because it complicates referential integrity, reporting and transactional guarantees; country/tenant partitioning is the likely future boundary.

## 20. Table specification checklist, examples and best practices

The preceding catalog is the data dictionary for every required table family. Before a table enters a migration, its design record shall include: purpose and module owner; columns/types/defaults; PK/FK/cardinality; unique/check/FK constraints; indexes with query evidence; trigger justification; business state rules; soft-delete/audit/retention posture; row-growth/partition plan; access roles/PII classification; synthetic example; and test cases for concurrent write, authorization, data integrity and migration/recovery.

Representative synthetic examples: `iam.users.phone_e164='+254712000001'`; `business.businesses.legal_name='Example Electronics Ltd'`; `commerce.orders.order_number='TM-20260730-000001'`; `finance.journal_entries.idempotency_key='pay:provider-ref:abc123'`; `trust.trust_score_snapshots.score=72.50`. They demonstrate formatting only and are not seed data.

Database standards: enforce all mutable state transitions in a single owner service/transaction; never update/delete financial, payment callback, dispute decision, KYB evidence or audit facts; use explicit time-zone-aware values; use `RESTRICT` by default; index foreign keys; bound JSONB; monitor every query over budget; document data lineage for projections; and make every compliance or financial report traceable to retained source facts.

**End of DDD**
