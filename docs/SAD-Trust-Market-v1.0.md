# Trust Market — System Architecture Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Architecture baseline — Phase 1 |
| Date | 30 July 2026 |
| Classification | Internal — Confidential |
| Source requirements | PRD v1.0, SRS v1.0, BRD v1.0, EFSED v1.0, OLED v1.0 |

## Executive summary

Trust Market is a Kenya-first marketplace whose architectural centre is trustworthy trade: verified sellers, a financially correct escrow ledger, traceable delivery, and evidence-led dispute resolution. Phase 1 uses an **API-first modular monolith with asynchronous domain events**. This supplies the operational simplicity and transactional integrity required for a new payments marketplace while preserving strict module boundaries and independently scalable workers. It is deliberately not a collection of prematurely distributed services.

The system serves an Expo Android/responsive-web client through an API gateway and stateless NestJS application tier. PostgreSQL is the system of record; Redis is an ephemeral cache/coordination layer; BullMQ workers process durable asynchronous work; S3-compatible object storage keeps media and encrypted KYB evidence; external adapters isolate M-Pesa, SMS, email, push, KRA/registry and courier integrations. Every monetary transition is an idempotent, double-entry ledger posting with a correlated audit event; EFSED is the authoritative finance/escrow engineering reference and OLED is the authoritative order/logistics reference. AWS is the Phase-1 reference deployment; equivalent S3-compatible, managed PostgreSQL and managed Redis services are permissible only when they meet the stated security/resilience requirements.

## 1. Architecture principles

1. **Trust is a control plane.** KYB, escrow, POD, disputes, financial reconciliation and auditability are correctness-critical, not optional features.
2. **One authoritative record.** PostgreSQL owns transactional facts; caches, search indexes, analytics and notifications are derived and rebuildable.
3. **Secure by default.** Deny-by-default authorization, encrypted data, least privilege, protected secrets, signed callbacks and immutable audit trails apply to every module.
4. **Async where latency permits.** User commands that alter money/order state are transactional; notifications, indexing, scoring, reports and enrichment use durable jobs/events.
5. **Modular before distributed.** Module interfaces and ownership prevent accidental coupling; extraction follows measured scaling/availability/team boundaries, not fashion.
6. **Mobile and network aware.** Android-first experiences tolerate intermittent 3G using local read cache, idempotent writes and explicit pending states.
7. **Observable and recoverable.** Every request, job, ledger event and partner callback is traceable; recovery is designed and tested, not improvised.
8. **Privacy by design.** Collect the least personal data, isolate KYB assets, apply retention/lifecycle policy, and prohibit secrets/PII in logs.

## 2. System overview

```mermaid
flowchart TB
 subgraph Clients
  APP[Expo Android / responsive web]
  OPS[Seller, courier and operations portals]
 end
 APP & OPS --> CDN[CloudFront/CDN + WAF]
 CDN --> GW[API gateway / Nginx ingress]
 GW --> API[NestJS modular API]
 API --> PG[(PostgreSQL primary)]
 API --> REDIS[(Redis)]
 API --> S3[(S3 object storage)]
 API --> Q[BullMQ / Redis queues]
 Q --> W[Worker deployments]
 W --> PG & S3
 API --> EXT[Adapter layer]
 EXT --> MPESA[M-Pesa Daraja]
 EXT --> COURIER[Courier APIs]
 EXT --> COMMS[SMS / Email / FCM]
 EXT --> REG[KRA / registry]
 API & W --> OBS[OpenTelemetry, logs, metrics, traces]
 PG --> WH[Read replica / warehouse export]
 WH --> BI[Analytics & reporting]
```

### 2.1 Communication rules

Clients call versioned REST/JSON APIs over TLS 1.3. WebSocket (Socket.IO) is reserved for authenticated, non-financial real-time updates such as tracking, chat and in-app notifications; REST remains authoritative. Within the application, modules call explicit interfaces, never each other’s tables. An outbox table records domain events in the same database transaction as business state; a relay submits jobs/events after commit, preventing the dual-write problem. Worker jobs must be idempotent and carry correlation/request IDs. External callbacks enter a dedicated webhook endpoint, verify allow-list/signature/timestamp/nonce, persist a receipt, then process asynchronously.

### 2.2 Trust-critical transaction flow

```mermaid
sequenceDiagram
 participant B as Buyer App
 participant O as Orders module
 participant P as Payments adapter
 participant E as Escrow/Ledger module
 participant DB as PostgreSQL + outbox
 participant W as Worker
 participant M as M-Pesa
 B->>O: POST checkout (idempotency key)
 O->>DB: create pending order/reservation
 O->>P: initiate STK Push
 P->>M: payment request
 M-->>P: signed callback
 P->>DB: store callback receipt
 W->>P: validate/process callback once
 W->>E: post balanced HELD entries
 E->>DB: escrow state + audit + outbox atomically
 W-->>B: notification / order confirmed
 Note over E,DB: No seller payout exists until delivered and release conditions hold
```

## 3. Architecture style decision

| Style | Strength | Material drawback for TM Phase 1 | Decision |
|---|---|---|---|
| Traditional monolith | Simple deploy and transactional consistency | Unbounded coupling and unsafe team scaling | Rejected |
| **Modular monolith + events** | Single transactional boundary, lower operational cost, explicit domains, independently scaled workers | Requires disciplined module boundaries | **Selected** |
| Microservices | Independent deploy/scale and fault isolation | Distributed transactions, observability, data consistency and on-call burden too high before product-market fit | Deferred |
| SOA | Reusable enterprise contracts | Often centralizes orchestration/ESB and adds similar distributed cost | Not selected |
| Event-driven architecture | Resilient, async workflows and auditability | Eventual consistency/duplicate delivery require design rigor | Selected as complementary pattern |

Phase 1 runs a deployable API and separately deployable worker groups with a shared PostgreSQL database but schema/module ownership. At sustained load, extract the first services only where evidence supports it: notifications/media processing, search, analytics, then courier integration; the **ledger/escrow domain remains cohesive** until a dedicated financial platform team can preserve correctness. Extraction requires a stable contract, module-owned data migration, event versioning, SLO, runbook, tracing and consumer replay plan.

### 3.1 Adopted architecture recommendations

| Recommendation | Adopted standard |
|---|---|
| Start with a modular monolith | Phase 1 is one NestJS API application, one PostgreSQL cluster and separately scalable workers—not independent business microservices. Modules have explicit ownership and may not access another module’s persistence tables directly. |
| Use domain events internally | Each committed business change writes a versioned domain event to the PostgreSQL outbox. Subscribers use explicit contracts and idempotent handlers; event publication never replaces the transaction that establishes the authoritative state. Core events include `seller.level-changed`, `seller.verified`, `order.placed`, `payment.received`, `order.delivered`, `escrow.released` and `trust-score.updated`. |
| Treat escrow as a ledger | Escrow is an append-only double-entry journal, not a mutable balance. Every collection, hold, freeze, refund, fee, release and payout is a separately identifiable, balanced transaction with actor/source references and an immutable audit record. Any correction is a compensating posting, never an edit or delete. |
| Treat each module as a product | A module is accepted only with a named owner, external API contract, internal interface/events, business rules, module-owned entities, authorization/validation policy, queues/jobs, observability, automated tests, runbook and documentation. |

Progressive trust is a first-class policy model. Identity verifies the actor, Business/KYB records legal and physical verification evidence, Trust evaluates earned merchant status, and Authorization enforces the current level at every command. Level 2 may save business/catalog drafts, Level 3 may publish and receive orders, Level 4 unlocks physical-verification display and limit benefits, and Level 5 unlocks trusted-merchant benefits only while performance/compliance rules remain satisfied.

### 3.2 Service-extraction gates

Do not extract a service solely because the module is important. An Architecture Decision Record and production-readiness review must show at least one of: independently measurable scale pressure; a materially different availability/security boundary; an external integration blast-radius need; or a stable team/domain boundary. The review must also include a data ownership plan, event/API contract, SLO and cost model, observability, failure/rollback plan and reconciliation strategy. This prevents a distributed system from weakening the platform’s trust controls.

## 4. Client application architecture

### 4.1 Expo application

Use Expo SDK version approved by the project, React Native and TypeScript. Expo is chosen for OTA-safe JavaScript delivery, managed Android build/update ergonomics, push/background integrations and faster single-team delivery. React Native provides native mobile performance and shared logic; web must use a responsive shell rather than assuming all mobile capabilities exist.

```text
app/                    Expo Router routes, layouts, deep-link guards
src/features/<domain>/  screens, components, hooks, API contracts, feature tests
src/components/         design-system primitives only
src/services/           HTTP client, websocket, storage, notifications, telemetry
src/store/              UI/session Zustand stores (not server data)
src/theme/              tokens, themes, NativeWind configuration
src/i18n/               English/Swahili resources and formatting
src/security/           secure session/device abstractions
```

| Layer | Design |
|---|---|
| Navigation | Expo Router file routes and nested layouts. An authentication guard and role/permission guard construct dynamic menus; deep links are parsed, authorization-checked, then routed to a safe fallback. |
| State | TanStack React Query owns server state, cache invalidation, retry and request lifecycle. Zustand owns small client/UI state (theme, in-progress form/UI). React Context is limited to cross-cutting providers. Avoid Redux unless profiling demonstrates a need. |
| Networking | A typed API client attaches short-lived access token, request ID and idempotency key for mutations; serializes errors to the standard shape; refreshes once under a single-flight lock; never retries non-idempotent payment commands automatically. |
| Offline | Encrypted local store caches catalog/category/read-only order timeline. Mutations create explicitly visible pending intents only when server API supports idempotency and conflict policy; payment, payout, KYB decision and dispute decision are online-only. Sync revalidates with server version/ETag. |
| Design/accessibility | Tokenized theme using NativeWind only for visual styling, semantic components, dynamic text, screen-reader labels, focus order and WCAG 2.2 AA contrast. English/Swahili strings never embed concatenated grammar. |
| Resilience | Error boundary per route, retry UI, offline banner, persisted crash context without PII. Image sizing/modern formats, pagination, cache headers and background refresh protect 3G/battery. |
| Session/notifications | Tokens in platform secure storage; session/device list and logout-all. FCM token registration is authenticated and rotation-aware. Background tasks only refresh non-sensitive tracking/notification metadata under OS limits. |

## 5. Backend modules and boundaries

Every module exposes a controller/API contract, application service, domain policy, module-owned repository/schema, event contracts and authorization policy. Only the owning module writes its data. Public APIs are client/portal endpoints; internal APIs are TypeScript interfaces/events, later replaceable by network contracts. All validate input using DTO schemas, apply RBAC plus object ownership, generate audit events for sensitive operations and publish through the outbox.

| Module | Responsibilities / public API | Data, dependencies, events/jobs and controls |
|---|---|---|
| Identity & users | register, OTP/MFA login, sessions, profile, consent, device management | `users`, identities, sessions; Redis OTP/rate limits; events `user.registered`; hashed tokens, MFA/step-up, anti-enumeration. |
| Authorization/admin | roles, permissions, governed Operations Command Center actions, break-glass, settings/feature flags | role grants/audit; depends identity/audit; `access.changed`; deny default and maker-checker for high risk. OCED defines dashboards, approval and incident controls. |
| Businesses & KYB | progressive seller trust level, seller application, documents, legal entity, officer workflow, physical verification, re-verification | business/KYB schema, S3 vault, registry adapters; `seller.level-changed`, `kyb.submitted/approved/rejected`, `visit.completed`; document scan/OCR jobs; officer/object authorization. |
| Verification field ops | assignment, visit schedule, GPS/inspection/owner evidence and report | visit/evidence tables, signed upload; `visit.completed`; location consent, evidence integrity, no financial authority. |
| Catalog/categories/inventory | store, category, listing, images, price, stock/reservation, optional Verified Product workflow and Trust Insights read model | product/inventory/verification-evidence tables, S3, search indexing; `product.published`, `product.verification-approved/revoked`, `trust-insight.updated`, `stock.changed`; seller ownership, moderation, optimistic locking. Publish/receive-order commands require Level 3+ seller status; Verified Product badge is listing/variant-scoped and revocable. |
| Search/discovery | query, filters, ranking, sponsored disclosure, suggestions, product trust facets | read model/index/cache; consumes catalog/score/product-verification/trust-insight events; asynchronous reindex and cache invalidation; no source-of-truth writes. |
| Cart/checkout/orders | cart, address, price snapshot, reservation, valid order state transitions | cart/order/order-item tables; depends inventory/payments; `order.created/confirmed/shipped/delivered`; idempotency and ownership. |
| Payments | M-Pesa initiation/callback/reversal adapters; provider transaction status | provider receipts/attempts; queue callback processing; `payment.succeeded/failed`; signed callbacks, idempotency/replay controls; no direct UI trust. |
| Escrow & ledger | escrow state machine, balanced postings, fees, payout entitlement, refund command | append-only journal/escrow entries; consumes payment/order/dispute events; `escrow.held/released/frozen/refunded`; serializable posting, dual control/manual adjustment prohibition. |
| Seller balance/wallet | Phase-1 read-only earnings/payout history; future stored-value wallet boundary | derived seller entitlement; ledger dependency; never owns cash separately from ledger. |
| Courier/tracking | partner adapters, assignment, status, delivery OTP/POD, failed delivery | shipment/POD tables, media; `shipment.updated/delivered`; webhook jobs, masked PII, assignment checks. |
| Disputes/reviews | cases, evidence, response SLA, decision/appeal; verified reviews | dispute/review tables; consumes order/POD; emits `dispute.opened/resolved`, `review.created`; freezes escrow through the Finance authority contract. See TSED for decision/evidence/review-integrity controls. |
| Trust/fraud | deterministic score/risk rules, Trust Passport read model, trust-level eligibility, future Protected Merchant eligibility, review queues, rules/model decision record | score snapshots, passport snapshots, level history, protection eligibility, signals/cases; consumes lifecycle events; daily recalculation jobs; explainability, human decision control. Level 5 is earned and removable, never sold; Protected Merchant requires active future policy coverage. TSED is the detailed Trust & Safety operating specification. |
| Chat/support | tickets, identity-gated views, Help Center and safe conversation (feature-flagged Phase-2 chat) | ticket/conversation/message metadata; notification dependency; PII redaction/retention, scoped support access and moderation. CED is the detailed communication specification. |
| Notifications | templates, preferences, in-app feed, SMS/email/push delivery status | notification/outbox tables; consumes all domain events; channel jobs/retries; never blocks financial transaction. CED defines channel, quiet-hour and mandatory-notice policy. |
| Finance/reconciliation/reports | daily provider/ledger reconciliation, payout batches, tax/invoice/reporting | reconciliation/settlement/report tables; ledger/provider adapters; exceptions and approval workflow; finance segregation. |
| Analytics/audit | append-only audit, warehouse exports, KPI read models | audit/outbox/export tables; consumes all events; tamper-evident retention and role-filtered reporting. |

## 6. Database architecture

PostgreSQL is selected because it provides ACID transactions, strong constraints, row-level locking/isolation, mature JSONB/search support, robust backup/PITR tooling and a proven ecosystem with Prisma/NestJS. This is essential for order-to-escrow atomicity. MongoDB is rejected as the primary store because flexible documents do not compensate for weaker relational/ledger constraint ergonomics. DynamoDB is rejected for Phase 1 because transaction/reporting/data-model complexity and cost predictability are poorer for relational finance workflows. MySQL is viable but PostgreSQL’s richer types, constraints and operational tooling make it preferred.

| Concern | Architecture |
|---|---|
| Primary | Managed PostgreSQL Multi-AZ, private subnets; Prisma migrations are reviewed, backward-compatible and deployed before dependent code. |
| Schema ownership | Separate schemas or strict table prefixes per module; database roles prevent non-owner writes. Financial journal tables are append-only; corrections use compensating entries. |
| Replicas | Read replica serves reports/search extraction; never route payment/KYB/order-consistency reads to a lagging replica. |
| Backup/PITR | Automated encrypted snapshots and WAL/PITR; test restoration quarterly. RPO ≤1h and RTO ≤4h. |
| Indexing/partition | Composite indexes follow real query plans; partial indexes for active queues; time partition audit/event/notification tables. Avoid premature partitioning core orders. |
| Concurrency | Transaction isolation/row locks protect inventory reservation and ledger transitions; unique idempotency/provider-event constraints prevent duplicate money movement. |
| Lifecycle | Soft delete only for recoverable business entities, with `deleted_at`; financial/audit evidence is retained and access-restricted. Archive aged immutable data to encrypted storage/read-only warehouse after defined retention. |
| Versioning | `created_at`, `updated_at`, actor/version fields, optimistic version counters for mutable records; event contracts are additive/versioned. |

## 7. Redis caching and coordination

Redis is an ephemeral performance and coordination layer, never the ledger/session source of truth. Use managed Redis with Multi-AZ/failover, TLS and separate logical key namespaces; inability to access cache must degrade safely to PostgreSQL/queued work, not change money state.

| Use | TTL / invalidation |
|---|---|
| OTP and password-reset challenges | 5–10 minutes, single-use delete-on-success; store hash only. |
| Session/device revocation hints | token lifetime or 24h; authoritative validation/revocation remains durable. |
| Product/category/search reads | 5–15 min with event-based invalidation; stale-while-revalidate allowed only for public catalog. |
| Trust Score | 24h + invalidate on score event; score decision uses PostgreSQL snapshot. |
| Notification dedupe | event/channel key 7 days. |
| Rate limits | sliding-window/token bucket keyed by IP + account + endpoint, 1–60 min. |
| Distributed locks | short leased locks for payout batch/reconciliation/scheduled release; fencing/idempotency protects against lock loss. |

## 8. Queues and asynchronous processing

BullMQ on Redis is selected for Phase 1 because the TypeScript stack has strong operational fit, retries/delayed jobs and lower cost. It is not the financial source of truth: each job has a durable outbox record and idempotency key. At high volume or cross-region need, migrate the event backbone to managed Kafka/EventBridge/SQS while retaining outbox semantics.

| Queue | Work | Retry/failure policy |
|---|---|---|
| payments-callback | validate/provider status reconciliation | Retry transient failure with jitter; invalid signature→security case; duplicate→no-op. |
| escrow-actions | release timeout, payout, refund | idempotent ledger command; limited retries then finance exception/DLQ; no blind duplicate provider call. |
| notifications | SMS/email/push/in-app | channel-specific retry; dedupe key; DLQ and delivery status. |
| media | virus scan, resize, thumbnail, document preprocessing | quarantine failed/suspicious object; notify uploader safely. |
| tracking | courier webhooks/polling and SLA alerts | retry/reconcile; partner outage creates visible pending state. |
| score/fraud | feature aggregation, score recalculation, rule evaluation | replayable from outbox; DLQ requires case review. |
| reports/analytics | export, aggregation, warehouse load | low priority/back-pressure; retry; never degrade checkout. |

Exponential backoff with jitter, a bounded attempt count, deadline, structured failure reason and alerts apply to all jobs. DLQ replay requires cause remediation, idempotency verification and an auditable operator action.

## 9. File storage and media security

Use S3-compatible private buckets with block-public-access, SSE-KMS, object versioning and application-issued short-lived upload/download URLs. Product images are delivered via CDN derivative paths; original sensitive evidence is never public.

| Class | Processing/access/lifecycle |
|---|---|
| Profile/product media | MIME/size validation, virus scan, resize/WebP/AVIF derivatives, CDN; originals archived/deleted by policy after derivative validation. |
| KYB documents, visit photos/video | Dedicated encrypted vault, strict role/purpose access and audit; no CDN public path; retain account +3 years or legal hold. |
| POD, dispute/fraud/support evidence | Immutable metadata/hash, malware scan, case/order access controls; retain to transaction/legal policy (≥7 years where financial evidence). |
| Invoices/receipts/audit exports | Generated private objects with short-lived download URL, watermark/access audit and legal retention. |

Uploads use pre-signed, constrained POST policies; client-provided file names/content types are untrusted. Quarantine precedes processing. Object lifecycle transitions aged non-sensitive assets to cheaper tiers; legal hold overrides deletion.

## 10. Security architecture

GRCH is the authoritative governance, risk, compliance, privacy, policy, third-party and business-continuity handbook. It defines operational/legal-review gates; this section remains the technical security boundary.

```mermaid
flowchart LR
 U[User/device]-->WAF[WAF/DDoS/CDN]
 WAF-->GW[Gateway: TLS, limits, schema/auth]
 GW-->IAM[IAM: JWT, MFA, RBAC/ABAC]
 GW-->APP[Private application subnets]
 APP-->KMS[KMS / Secrets Manager]
 APP-->DB[Encrypted private data stores]
 APP-->SIEM[Audit/SIEM/alerts]
```

| Control domain | Architecture |
|---|---|
| Identity/session | Short-lived issuer/audience-bound JWT access tokens; rotating, hashed refresh tokens; OTP hash/single use; MFA for privileged roles; device/session listing/revocation; step-up for payout/contact/role/export changes. Biometrics unlock device-held credentials only—never substitute server authorization. |
| Authorization | Central permission policy with RBAC and ownership/attribute checks. All privileged actions require reason/audit. No shared accounts. Break-glass is MFA-protected, time-limited and independently reviewed. |
| Edge/API | TLS 1.3, WAF managed rules, DDoS/CDN, API allow-list CORS, request body/schema limits, per-IP/account/device rate limits, bot/challenge controls, CSRF protection for cookie contexts, CSP/frame protections for web. Parameterized Prisma queries and output encoding mitigate injection/XSS. |
| Data/secrets | AES-256 envelope encryption at rest, field/object keys where sensitivity demands; KMS key separation, rotation and access logs. Secrets Manager supplies runtime secrets; none in code, logs, images or client bundles. |
| Partner/webhook | mTLS where provider supports; signature, timestamp/nonce, IP allow-list and replay store otherwise. Adapter isolates provider credential. |
| Detection | Device/IP risk signals, impossible travel/new device alerts, abnormal OTP/login, payout/KYB/document access, fraud rules and SIEM correlation. Automated blocks use conservative policy and review route. |
| Zero trust | Private network segmentation, workload identity, least-privilege service roles, no broad database access, continuous logs/patching/scanning and verified human/device context. |

## 11. Payment and escrow architecture

### 11.1 Financial model

Payment providers are adapters, not the ledger. M-Pesa Daraja supports Phase-1 STK collection, B2C payout and approved refund/reversal mechanisms; cards and wallet are future adapters behind the same payment command/receipt contract. The ledger uses balanced entries in KES integer minor units. Each external provider event has a unique provider reference, raw encrypted receipt, normalized status and idempotency constraint.

```mermaid
stateDiagram-v2
 [*] --> CREATED
 CREATED --> PAYMENT_PENDING: checkout/STK request
 PAYMENT_PENDING --> HELD: verified payment success + balanced journal
 PAYMENT_PENDING --> PAYMENT_FAILED: failure/5 minute expiry
 HELD --> FROZEN: dispute opened
 HELD --> RELEASE_PENDING: buyer confirm or 72h delivered timer
 RELEASE_PENDING --> RELEASED: payout succeeds (T+1)
 FROZEN --> REFUNDED: buyer outcome
 FROZEN --> PARTIALLY_REFUNDED: partial outcome
 PARTIALLY_REFUNDED --> RELEASE_PENDING: remainder payable
 HELD --> REFUNDED: 30 day maximum hold expiry
```

### 11.2 Posting, settlement and recovery

1. Checkout creates an idempotent order/payment attempt and inventory reservation; it does not create seller receivable.
2. Only verified provider success posts buyer-cash/escrow-liability entries and sets HELD in one database transaction.
3. Delivery confirmation or valid timer creates RELEASE_PENDING; an active dispute atomically prevents this transition.
4. Payout processing calculates seller entitlement less commission/escrow fee and posts the payable/fee entries. The provider payout is requested with the same idempotency reference; confirmed payout posts settlement. Retriable ambiguity remains `PAYOUT_PENDING` and is reconciled—never sent again blindly.
5. An approved refund posts a buyer payable/escrow reduction and uses provider reversal/B2C with equivalent idempotency/reconciliation.
6. Finance reconciles provider collections, payouts and reversals against ledger daily. Maker-checker approval is mandatory for manual adjustments/refunds above policy threshold; corrections are compensating entries only.

Provider outage: preserve pending state, queue a status query/retry, show truthful status, and prevent release/payout where financial status is unknown. Wallet is a future seller-balance/view abstraction, not a separate unregulated cash store in Phase 1.

## 12. AI and decision-support architecture

AIEH is the authoritative handbook for AI data governance, model catalogue, MLOps lifecycle, inference security, evaluation and phased rollout. This section remains the system-boundary summary.

Phase 1 uses deterministic rules and analyst review to avoid unsupported ML claims. The AI boundary consumes privacy-reviewed, versioned events/read models and writes a risk/score recommendation with model/rule version, features allowed for retention, timestamp, confidence and explanation. It never directly approves KYB, bans a user or moves funds.

| Capability | Signal/output | Lifecycle/control |
|---|---|---|
| Scam/business risk | KYB anomalies, entity/payout/device links, visit discrepancy | prioritized manual review; false-positive measurement. |
| Trust Score | verification, delivery, reviews, disputes, tenure, response | deterministic formula first; daily/material event output. |
| Price/listing/image | price outlier, duplicate image/listing, prohibited content | moderation queue; human decision for adverse action. |
| Review/spam/fraud | verified-review velocity/language, order/network/behaviour signals | rules then calibrated models with audit, appeal and drift monitoring. |

Model lifecycle: data minimization/DPIA → labeled dataset and leakage/bias review → offline evaluation against baseline → shadow deployment → limited monitored rollout → versioned serving → drift/performance/fairness monitoring → rollback/retrain with approval. No training set may use production KYB/PII beyond documented lawful purpose/access control.

## 13. Notification architecture

The notification module consumes domain events and writes an in-app notification before channel dispatch. Templates are versioned, localized English/Swahili, approved by legal/compliance where regulated, and distinguish mandatory transactional from opt-in marketing. SMS (OTP/critical fallback), FCM push and SES email each have provider adapters, delivery receipts, quiet/preference policy where appropriate, retry/dedupe rules and cost monitoring. WhatsApp is a Phase-2 adapter subject to approved template/consent requirements. Critical financial/escrow status is displayed in-app even if third-party delivery fails.

## 14. Observability

Use OpenTelemetry SDK/collector for traces, structured JSON logs and metrics. Reference stack: CloudWatch/container logs or Loki for logs, Prometheus/Grafana for metrics/dashboards, Tempo/Jaeger/X-Ray-compatible tracing, Sentry for client/server errors, and an append-only audit store separate from debug logs. Vendor choice may vary, but open telemetry, cardinality/PII controls and retention requirements are fixed.

Every gateway request, job and provider callback carries request/correlation/trace IDs. Dashboards cover API P50/P95/5xx, database connections/lag, Redis, queue depth/age/DLQ, M-Pesa callback/payout/reconciliation, escrow-state aging, courier webhooks, notification delivery, KYB/dispute SLA, mobile crashes and fraud queue. Liveness indicates process health; readiness verifies dependencies appropriate to accepting traffic; financial health checks include reconciliation/event lag and must not falsely report “healthy” on ledger inconsistency.

## 15. DevOps and deployment

PEH is the authoritative platform-operating handbook for environment isolation, AWS reference infrastructure, container/runtime standards, database/cache operations, observability, CI/CD, IaC, DR runbooks and platform scale evolution. This section remains the architecture-level summary.

QEH is the authoritative quality/release handbook for test strategy, risk evidence, quality gates, test data and release verification; platform deployment controls must consume its release evidence.

```mermaid
flowchart TB
 GH[GitHub Actions: lint/test/scan/build]-->REG[Container registry]
 REG-->DEV[Dev]
 REG-->STG[Staging: integration/security/load]
 STG-->PROD[Production ECS/Fargate or Kubernetes future]
 PROD-->AZ1[Multi-AZ private subnets]
 PROD-->IAC[Terraform/IaC state & review]
```

Docker creates reproducible, non-root, minimal, pinned containers. GitHub Actions runs formatting/lint, unit/integration/contract tests, SAST/dependency/secret/container scans, builds signed artifacts, deploys Infrastructure as Code and requires protected-environment approval for production. Start with ECS/Fargate (or equivalent managed containers) to minimize control-plane burden; Kubernetes is deferred until workload/tenant complexity and platform-team capacity justify it. Nginx/managed ingress terminates edge routing behind WAF/CDN; it is not a security substitute.

Use blue-green deployment for high-risk API/worker releases and canary feature flags for compatible changes. Database migrations are expand→deploy→backfill→contract, never destructive in the same release. Rollback means code/config rollback with forward-compatible schema; ledger data is never rolled back. Production secrets/IaC state are encrypted and separately access-controlled.

## 16. Disaster recovery and resilience

| Failure | Prevention / detection | Recovery |
|---|---|---|
| Database/AZ failure | Multi-AZ, replica, PITR, connection alarms | Fail over managed DB; validate ledger/checkpoint; restore PITR if corruption; reconcile before payouts. |
| Application/server failure | Stateless replicas, autoscaling, readiness probes | Replace containers; replay outbox/jobs idempotently. |
| Regional cloud outage | Documented alternate-region IaC/backups; business continuity plan | Declare incident, restore prioritized services in alternate region within RTO; controlled DNS failover; reconcile external events. |
| M-Pesa outage | circuit breaker, queued status/retry and dashboard | Hold pending transactions/payouts; provider status reconciliation on recovery; no duplicate initiation. |
| Redis/queue outage | HA Redis, durable outbox, queue alarms | API bypasses noncritical cache; pause/recover workers; replay outbox/DLQ after validation. |
| Storage failure | versioning, replication/backups, checksum monitoring | Restore object/version; restrict evidence decisions until integrity confirmed. |
| Security incident | SIEM, least privilege, runbooks | contain/revoke/isolate, preserve evidence, assess notification duty, rotate keys, restore verified state. |

RPO is ≤1 hour and RTO ≤4 hours. Quarterly restore/DR exercises, annual region-failover tabletop, and payment/ledger reconciliation drills are mandatory. Incident commander owns communications; CFO approves resumption of payout after financial integrity incident.

## 17. Scalability evolution

| Scale | Architecture posture |
|---|---|
| 100 users / pilot | One API and worker deployment, managed Multi-AZ database, Redis, object store, monitoring from day one; no single-instance financial database. |
| 1,000 users | Horizontal API replicas, CDN/cache, queue workers, basic read replica/report separation, load tests. |
| 10,000 users | Separate worker pools/queue priorities, search read model, stronger WAF/rate policies, table/query tuning and observability SLOs. |
| 100,000 users | Autoscaling by latency/queue age, read replicas, partition high-volume audit/events, extract media/notification/search if SLO evidence supports it; multi-courier/payment resilience. |
| 1 million users | Dedicated domain teams, regional read/edge strategy, warehouse pipeline, formal service extraction for independent high-throughput domains, event backbone migration if BullMQ limits are reached. Ledger remains strongly controlled. |
| 10 million users | Multi-region active/passive or carefully scoped active-active, country configuration/tenant boundaries, data residency controls, Kafka-class events, sharded/partitioned data where measured, independent SRE/security/fintech platform teams. |

Capacity changes require load/chaos test evidence, cost model, SLO approval, rollback and data-consistency plan. Scaling does not relax escrow/KYB/audit controls.

## 18. Technology decisions and alternatives

| Layer | Selected | Why / alternatives rejected or deferred |
|---|---|---|
| Mobile | Expo, React Native, TypeScript, Expo Router | Fast managed Android delivery, native UX, type safety and route/deep-link conventions. Native Kotlin offers maximum platform control but raises initial team/cost; Flutter is viable but less aligned with requested TS ecosystem. |
| UI/state | NativeWind, React Query, Zustand | Token-friendly UI, mature server-state caching and small predictable client state. Redux is unnecessary at initial scope; server state must not be manually duplicated. |
| Backend | NestJS + TypeScript + Prisma | Module/DI/testing conventions, shared TS contracts and productive API development. Express alone lacks structure; Java/.NET are strong alternatives but add ecosystem/context switching. Prisma accelerates safe ORM access; performance-critical finance queries may use reviewed parameterized SQL. |
| Database | PostgreSQL | ACID/constraints/ledger/reporting/PITR; see Section 6. |
| Cache/jobs | Redis + BullMQ | Operationally simple, typed ecosystem fit. Redis Streams/RabbitMQ/Kafka add capability but operational cost; defer until measured need. |
| Realtime | Socket.IO | Authenticated presence/update ergonomics and fallback transport. SSE can serve one-way notifications but does not meet chat evolution as well. |
| Storage | AWS S3-compatible + CDN | Durable, lifecycle-enabled, private encrypted objects. Local disk/NFS lacks durability/scale. |
| Cloud/containers | AWS managed services, Docker, Nginx ingress, GitHub Actions, Terraform | Managed resilience and ecosystem; containers reproducible; IaC auditable. Kubernetes is future when platform maturity warrants it. |

## 19. Architecture decision records

| ADR | Decision | Consequence |
|---|---|---|
| ADR-001 | Modular monolith plus outbox/events for Phase 1 | Low distributed-operational risk; strict boundaries are a release requirement. |
| ADR-002 | PostgreSQL is ledger/system of record | Strong consistency; requires migration discipline and scale planning. |
| ADR-003 | Immutable double-entry ledger, provider adapters | Financial correctness/reconciliation; greater design/testing investment. |
| ADR-004 | Redis is non-authoritative cache/queue substrate | Fast operations; outbox and idempotency protect outage/duplicate cases. |
| ADR-005 | Private S3 vault for KYB/POD evidence | Strong privacy/audit; requires lifecycle/access governance. |
| ADR-006 | Rules-first AI with human adverse decisions | Safer launch/explainability; ML value arrives after lawful labeled data. |
| ADR-007 | ECS/Fargate before Kubernetes | Faster reliable operation; future platform migration requires container/IaC portability. |

## 20. Architecture risks and future evolution

Key risks are payment/escrow regulation and partner availability, false KYB approval, financial mismatch, courier evidence quality, low-end Android/network failure, and over-eager service decomposition. Mitigations are respectively legal/partner approval and segregation; multi-source/field verification; immutable ledger/daily reconciliation; POD and courier scorecards; offline-safe UX; and ADR-governed extraction only after measurements.

Future phases add Paystack/card/Airtel adapters, iOS, multi-seller settlement, business registry automation, real search cluster, compliant WhatsApp, ML decision support, country configuration and eventually external verification APIs. Each addition requires threat model, data-flow/reconciliation analysis, SLO/capacity plan, contract versioning and rollout/rollback plan before implementation.

**End of SAD**
