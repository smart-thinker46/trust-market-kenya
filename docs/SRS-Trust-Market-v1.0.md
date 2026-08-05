# Trust Market — Software Requirements Specification

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 30 July 2026 |
| Classification | Internal — Confidential |
| Baseline | PRD-Trust-Market-v1.0 |

## Version history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-07-30 | Initial IEEE-style SRS for Kenya Phase 1 |

## Contents

1. Introduction · 2. System description · 3. Functional requirements · 4. Quality requirements · 5. Security · 6. User requirements · 7. Business rules · 8. Error handling · 9. API standards · 10. Logging · 11. Monitoring · 12. Testing · 13. Traceability

## 1. Introduction

### 1.1 Purpose

This SRS defines the buildable, testable requirements for Trust Market (TM), a Kenya-first online marketplace that admits verified businesses only and protects buyer payments through delivery-conditioned escrow. It is the engineering baseline; where it conflicts with the approved PRD, the PRD requires product-owner resolution before implementation.

### 1.2 Scope

Phase 1 serves Kenya, beginning in Nairobi, through Android and responsive web experiences. It includes buyer accounts, seller KYB, moderated catalog, M-Pesa escrow, orders, one courier integration, proof of delivery (POD), disputes, Trust Score, English/Swahili notifications, operations portals, finance reconciliation and baseline fraud rules. Cards, Airtel Money, iOS, multi-seller carts, external verification APIs, advanced ML and cross-border operation are out of Phase 1 unless approved through change control.

### 1.3 Business context

TM makes honest trade easier than fraud: verified entities sell; all payments remain in escrow; delivery is independently evidenced; disputes result in binding financial outcomes. The primary Phase-1 outcomes are fraud at or below 0.3%, escrow success at or above 97%, median dispute resolution at or below 72 hours, and 99.9% platform availability.

### 1.4 Definitions and acronyms

| Term | Meaning |
|---|---|
| Buyer / Seller | Customer purchasing / business actor moving through progressive trust levels toward approved selling |
| KYB/KYC | Know Your Business / Customer identity verification |
| Escrow | Segregated, ledgered buyer funds held pending fulfilment |
| POD | Photo, signature, or OTP evidence of delivery |
| Trust Score | Seller score from 0–100 representing earned platform trust |
| Progressive Trust Level | Level 0–5 permission tier controlling browse, buy, seller setup, publishing, physical-verification and trusted-merchant benefits |
| RBAC | Role-based access control |
| ODPC | Office of the Data Protection Commissioner, Kenya |
| SLA / RPO / RTO | Service target / recovery point / recovery time objective |

### 1.5 References

- `docs for Referrence/PRD-Trust-Market-v1.0.md`, especially features CF-002, CF-006, MF-003 and BF-007.
- Kenya Data Protection Act and applicable ODPC guidance; applicable CBK, CAK, KRA, PPB and AML obligations; PCI DSS through payment tokenization.

### 1.6 Audience and document structure

This document is for product, design, engineering, QA, operations, finance, security, legal, integration partners and auditors. Requirement identifiers are normative: **shall** is mandatory; **should** is a planned quality objective.

## 2. Overall system description

### 2.1 Components and communication

```mermaid
flowchart LR
 B[Buyer Android/Web] --> G[API Gateway]
 S[Seller Portal] --> G
 O[Operations Portals] --> G
 C[Courier Portal] --> G
 G --> I[Identity & RBAC]
 G --> M[Marketplace: catalog/cart/orders]
 G --> V[Verification & document vault]
 G --> E[Escrow, ledger & payout]
 G --> D[Delivery/POD & disputes]
 M --> N[Notification service]
 V --> F[Rules & fraud scoring]
 E --> P[M-Pesa Daraja]
 D --> CP[Courier partner API]
 N --> X[SMS, email, push]
 I & M & V & E & D --> A[Immutable audit events]
 A --> R[Reporting/analytics/monitoring]
```

All client traffic uses versioned HTTPS APIs through the gateway. Services communicate asynchronously for payment callbacks, tracking, notifications, score recalculation and analytics through durable events; synchronous calls are limited to user-facing commands and idempotent queries. The payment provider and courier partner call signed, allow-listed webhooks. The AI/rules engine emits risk decisions; it never releases money or approves KYB without an authorized human/system workflow.

| System | Responsibilities | Principal interfaces |
|---|---|---|
| Customer app | discovery, cart, payment, tracking, confirmation, dispute/review | Marketplace, identity, notification APIs |
| Seller portal | KYB, store/catalog/inventory, fulfilment, dispute response | Verification, marketplace, orders |
| Verification portal | queue, document review, evidence-based decision | Verification vault and registry adapters |
| Courier portal | assignment, pickup, status, POD | Delivery API; masked contact only |
| Admin/support/finance | moderation, tickets, configuration, reconciliation and approved refunds | Scoped operations APIs with immutable audit |
| Core services | identity, catalog/search, order state machine, escrow ledger, delivery/dispute, notifications | REST commands + domain events |
| Analytics/reporting | operational, fraud, finance and compliance views | read-only warehouse and audit data |

### 2.2 Critical workflows

```mermaid
sequenceDiagram
 participant B as Buyer
 participant O as Order
 participant P as M-Pesa
 participant E as Escrow Ledger
 participant S as Seller
 B->>O: checkout(idempotency key)
 O->>P: request STK Push
 P-->>O: signed payment callback
 O->>E: post HELD double-entry transaction
 O-->>S: confirmed order
 S->>O: ship + tracking
 O-->>B: tracking notifications
 B->>O: confirm delivery / timeout
 O->>E: RELEASE_PENDING then RELEASED
 E->>P: seller payout (T+1)
```

```mermaid
flowchart TD
 A[Visitor: Level 0]-->B[Phone + email verified: Level 1 customer]
 B-->C[National ID + liveness: Level 2 basic seller]
 C-->D[Business profile and product drafts]
 D-->E[Submit KYB/location/business documents]
 E-->F{Officer decision}
 F--approved-->G[Level 3 business verified; publish allowed; score=50]
 F--needs info-->H[Request information; 14-day deadline]
 F--rejected-->I[Reason/evidence; reapply after 30 days]
 G-->J[Field inspection passed: Level 4 physically verified]
 J-->K[Performance/compliance earned: Level 5 trusted merchant]
```

```mermaid
flowchart TD
 A[Buyer dispute within 7 days]-->B[Freeze escrow immediately]
 B-->C[Seller evidence deadline: 48h]
 C-->D[Officer decision within 72h]
 D-->E{Outcome}
 E-->F[Refund / partial refund]
 E-->G[Release / partial release]
 F & G -->H[Notify, score update, one 7-day appeal]
```

## 3. Functional requirements

### 3.1 Requirement convention

Every module below has the required purpose, business reason, functional and quality requirement, security, dependencies, validation/error handling and acceptance criteria. Preconditions: authenticated actor and active account unless stated otherwise. All mutations generate a correlation ID, an immutable audit event where sensitive, and a localized notification where user action/status changes.

| Module (IDs) | Purpose, actors and rules | Functional / validation / exceptions | NFR, security, dependencies and acceptance criteria |
|---|---|---|---|
| Authentication & registration (FR-AUTH-001–012) | Buyers register by verified phone OTP; privileged roles additionally enrol MFA. Seller registration creates a pending business profile. | Shall normalize Kenyan phone numbers, send expiring single-use OTP, throttle attempts, create no duplicate identity, rotate refresh tokens and permit recovery through verified evidence. Invalid/expired OTP, blocked device, rate limit and provider failure return standard errors without account enumeration. | OTP/SMS provider, identity service. TLS, hashed tokens, secure device/session list, MFA for seller/officer/admin/finance/super-admin. **Accept:** valid OTP creates account; expired/reused OTP cannot; privileged login without MFA cannot access protected route. |
| Authorization & identity verification (FR-IAM-001–014) | RBAC limits buyer, seller, courier, verification officer, support, finance, admin and super-admin actions; progressive trust level limits marketplace actions. | Shall check role, object ownership and current trust level at every command; deny by default; record consent and identity-check outcomes. GPS/address evidence is collected only with consent and a stated delivery/verification purpose. | Policy engine, audit service. Least privilege, MFA step-up for sensitive actions. **Accept:** Level 0 cannot buy; Level 1 cannot sell; Level 2 cannot publish; officer cannot access ledger; every denied privilege is security-logged. |
| Seller/business verification (FR-KYB-001–018) | Makes business legitimacy a hard public-selling gate while allowing practical staged onboarding; actors seller and verification officer. | Shall collect identity/liveness for Level 2, required business documents by legal type for Level 3, field visit evidence for Level 4 and performance/compliance qualification for Level 5. Approved Level 3 seller begins at score 50; no Level 0–2 actor can publish or receive orders. Rejection records evidence; request-info expires after 14 days; reapply after 30 days. | Vault, KRA/registry adapters, fraud rules. Officer capacity max 25 approvals/day; audit every view/decision. **Accept:** Level 2 seller can save product drafts but attempted publishing is rejected; Level 3 approval enables listing only in verified category; Level 4 badge requires completed visit evidence. |
| Catalog, categories & inventory (FR-CAT-001–020) | Sellers manage accurate, moderated supply; buyers browse valid products. | Shall require title, description, ≥1 image, KES price and non-negative stock; reserve stock at payment initiation; decrement only after successful payment; restore on cancellation/refund where applicable. Prohibited/contact-bearing images are flagged. Selected categories may support optional Verified Product workflow with listing/variant-level evidence, serial/IMEI/batch/warranty data, expiry/revocation and public badge state. | Object storage/CDN, moderation, search index. Seller ownership, media scanning, optimistic concurrency. **Accept:** oversell is prevented under concurrent checkout; prohibited listing is not public; Verified Product badge cannot show unless active evidence-backed verification exists for that listing/variant. |
| Search, recommendations & cart (FR-DISC-001–015) | Enables relevant discovery and conversion without compromising trust ranking. | Shall provide full-text/category/filter search by price, location and Trust Score; cart prices/inventory are revalidated at checkout. Phase 1 recommendations are rule-based and must disclose sponsored content. Product pages may show Trust Insights derived from measurable data such as similar-item delivery count, category delivery time, return rate and market-price range. | Search service/cache. P95 search ≤300 ms; no cross-user cart data. **Accept:** unavailable item cannot be paid for; featured products are labeled and do not replace primary trust ordering; Trust Insights include source/period and never use unsupported marketing claims. |
| Checkout, payment & escrow (FR-ESC-001–030) | Protects buyer funds and produces correct financial settlement. | Shall initiate M-Pesa STK Push; only signed successful callbacks create HELD funds in a double-entry immutable ledger. States: CREATED→PAYMENT_PENDING→HELD→RELEASE_PENDING→RELEASED; failure→PAYMENT_FAILED; dispute→FROZEN→REFUNDED/PARTIALLY_REFUNDED or release. Timeout is 5 minutes. Auto-release occurs 72 hours after delivered status absent dispute; delivery-miss refund/hold expiry follows the delivery commitment and finance risk policy. Fees/commission deduct only at release. | Daraja, ledger, reconciliation, orders, notifications. Idempotency keys, webhook signature/replay prevention, dual control for adjustments. **Accept:** duplicate callback creates one ledger posting; dispute blocks payout; balance reconciles to provider daily with zero unexplained variance. |
| Orders, delivery, OTP & tracking (FR-ORD-001–022) | Gives all parties an authoritative fulfilment lifecycle and delivery commitment record. | Shall manage placed, confirmed, shipped, in-transit, delivered, completed/cancelled states; store promised delivery window, expected delivery date, Smart Delivery Promise prediction/confidence/basis, release/pre-order date where applicable, valid pause/extension events and courier tracking evidence; accept GPS/time-stamped POD photo, signature or delivery OTP. High-value/risk orders may require tamper-evident seal/QR issuance, pickup scan and customer verification before opening. Courier sees only assigned deliveries and masked contact. Failed delivery requires reason/retry/return workflow. | Courier adapter, maps, media vault, notification. POD is tamper-evident; high-value order ≥KES100,000 has 7-day post-delivery confirmation. **Accept:** courier cannot mark unassigned order; valid POD triggers delivered notification; buyer cannot change delivery status; delivery-miss refund eligibility follows the commitment policy, not a fixed global deadline; seal mismatch blocks auto-release and opens evidence flow. |
| Disputes, reviews & ratings (FR-DSP-001–020) | Enforces buyer protection and reliable social proof. | Buyer may dispute within 7 days; system freezes escrow immediately, collects up to 10 files of 10MB, gives seller 48 hours, and resolves within 72 hours after response or initiation if no response. One 7-day appeal. Completed-order buyer may submit one review within 14 days and edit for 48 hours. | Order, escrow, evidence storage, support. Role/object checks, malware scan, immutable evidence chain. **Accept:** seller non-response defaults buyer-favorable; decision executes the correct ledger action; unpurchased review is rejected. |
| Trust Score & fraud detection (FR-TRUST-001–016) | Surfaces earned seller trust, Delivery Commitment Score, progressive level and suspicious activity for review. | Shall calculate Trust Score from verification 20%, delivery 25%, reviews 25%, disputes 15%, tenure 5%, response 10%; shall calculate Delivery Commitment Score from on-time rate, average delivery time, late percentage, seller-caused cancellation, courier handoff time, packaging quality and reliability trend. Scores update daily and on material events. Score <40 suspends listings for review; <25 suspends account. Level 5 eligibility requires high score/order history, low dispute rate and compliance review. Rules flag price, document, device, transaction and behavioural anomalies; a flag routes to review, never silently destroys evidence. | Event store, rules engine, later ML platform. Explainable decision metadata, access restriction and drift monitoring. **Accept:** lost dispute reduces score; late delivery without valid pause reduces Delivery Commitment Score; fraud rule can freeze transaction only through configured authorization; Level 5 is removed when eligibility fails. |
| Notifications, support & chat (FR-COM-001–018) | Provides timely multilingual status communications and help. | Shall send SMS/push/email for OTP, payment, order, delivery, escrow, KYB and dispute changes; retry safely and expose delivery status. Support must verify identity before disclosure. Phase-2 chat is not a Phase-1 release dependency; if enabled it must moderate content and redact contacts before purchase. | SMS, FCM, SES, CRM. Consent/preferences, template approval, no secrets in content. **Accept:** failed notification retries without duplicate critical payment message; support cannot view order before verification. |
| Wallet, finance, reports & analytics (FR-FIN-001–020) | Provides controlled seller balances, reconciliations, reporting and statutory records. | Phase 1 shall expose ledger/payout history, not transferable stored-value wallet. Finance shall reconcile daily, queue T+1 payouts, process authorized refunds within 48 hours and produce revenue/escrow/dispute/KPI reports. | Ledger, payment provider, warehouse, tax rules. Finance approval segregation, encrypted exports, seven-year records. **Accept:** no payout without RELEASED escrow; report totals trace to ledger entries. |
| Administration & operations (FR-OPS-001–022) | Enables moderation, policies, queues, user actions and safe configuration. | Shall provide moderation, user warning/suspension/ban, category configuration, verification queue, audit search, feature flags and reports. High-risk configuration and financial overrides require maker-checker approval. | All services, audit log. Least privilege, reason required, break-glass time-bounded. **Accept:** admin actions are attributable/immutable; a support agent cannot release escrow. |

## 4. Non-functional requirements

| ID | Requirement and measurable target |
|---|---|
| NFR-PERF-001 | Responsive-web/Android 3G median page load shall be ≤3 seconds; API P95 ≤500 ms and search P95 ≤300 ms, excluding external-provider latency disclosed to clients. |
| NFR-AVL-001 | Platform availability shall be ≥99.9%; payment path ≥99.95%. Degraded provider states shall preserve orders and permit safe retry. |
| NFR-SCALE-001 | Design capacity: 100,000 concurrent users and 1,000 TPM by Phase 2; horizontal scaling and queue back-pressure must be tested. |
| NFR-REL-001 | Financial writes shall be durable and idempotent; RPO ≤1 hour, RTO ≤4 hours; restore drills quarterly. |
| NFR-MOB-001 | Android is primary; low-end device testing, adaptive media, background work limits, offline read access to orders/tracking, battery-conscious location sampling and conflict-safe synchronization are mandatory. |
| NFR-NET-001 | Cache public catalog/search safely; never cache authenticated financial/PII responses in shared caches; use resumable uploads and exponential retry with jitter. |
| NFR-ACC-001 | Buyer/seller experiences shall meet WCAG 2.2 AA, keyboard/screen-reader use and minimum touch target requirements. |
| NFR-LOC-001 | English and Swahili UI, transactional templates, dates/currency and error text shall be localizable; user-generated content remains untranslated unless consented. |
| NFR-DATA-001 | Transaction/audit records retain at least seven years; KYB documents account duration + three years, subject to legal hold and deletion obligations. |

## 5. Security requirements

| ID | Requirement |
|---|---|
| SEC-001 | All traffic shall use TLS 1.3; sensitive data at rest shall use AES-256 with managed keys and separate encryption contexts for KYB, PII and finance. |
| SEC-002 | JWT access tokens shall be short-lived, audience/issuer-bound and signed with rotating keys; refresh tokens are hashed, rotated on use, device-bound and revoked on risk/logout. |
| SEC-003 | Passwords, if enabled, shall use an approved adaptive hash, minimum 12 characters, breach-password screening and no recoverable storage. OTPs are hashed, single-use and expire in configurable ≤10 minutes. |
| SEC-004 | MFA is mandatory for privileged roles; phone-number change, payout destination change, exports and privilege change require step-up authentication and cooling controls. |
| SEC-005 | APIs shall enforce schema validation, parameterized data access, output encoding, CSRF protection for cookie sessions, CSP/frame-ancestors, CORS allow-list, WAF, per-principal/IP/device rate limits and bot controls. |
| SEC-006 | Payment/courier webhooks shall validate signature, timestamp and nonce; handlers shall be idempotent and reject replay. Raw card data shall never enter TM systems. |
| SEC-007 | Secrets shall be stored only in managed secret storage, least-read access, rotation policy and no logs/client bundles. Keys rotate at least annually and immediately on compromise. |
| SEC-008 | Immutable audit events shall record actor, role, action, target, result, reason, request/correlation IDs, IP/device risk and timestamp; event payloads must minimize PII. |
| SEC-009 | Central monitoring shall alert on privilege escalation, excessive OTP/login failures, anomalous payouts, document access and integrity/reconciliation failure. Security incidents have tested triage, containment, evidence preservation, notification and post-incident review runbooks. |

## 6. User requirements and access boundaries

| Role | Responsibilities and accessible screens | Allowed / forbidden APIs |
|---|---|---|
| Customer | Profile, catalog, cart, checkout, own orders/tracking, disputes, reviews. | Own-account/order commands; forbidden: seller financials, admin, other-user records. |
| Seller | KYB, store/listings/inventory, own orders/payouts/dispute evidence. | Own-store APIs only; forbidden: approval, other sellers, ledger adjustment. |
| Courier | Assigned queue, pickup/status/POD, own performance. | Assigned delivery commands only; forbidden: prices, escrow, full buyer profile. |
| Verification Officer | Assigned KYB queue, documents, decision/evidence history. | Verification APIs; forbidden: listings, payout/release, system configuration. |
| Support Agent | Verified customer context, tickets, guided escalation. | Read scoped support APIs; forbidden: approval/refund/release/config. |
| Finance Officer | Ledger, reconciliation, approved payouts/refunds, finance reports. | Finance APIs under dual control; forbidden: KYB/listing/score override. |
| Admin | Moderation, user enforcement, category/campaign/rule configuration, reports. | Operations APIs; forbidden: direct disbursement and unrestricted infrastructure. |
| Super Admin | Controlled system/role configuration and final escalation. | Break-glass audited APIs; high-value disbursement needs dual control. |

## 7. Business rules

### 7.1 Verification and catalog (BR-V/L-001–030)

1. Only APPROVED KYB businesses may publish or sell. 2. KYB expires annually and suspends listings. 3. Rejection needs specific evidence. 4. Reapplication waits 30 days. 5. Request-info expires after 14 days. 6. An officer approves ≤25/day. 7. Electronics require supplier evidence. 8. Pharma requires PPB evidence. 9. Risk-flagged applications require enhanced review. 10. Every listing has image/title/description/KES price/stock. 11. Stock is non-negative. 12. Price is KES in Phase 1. 13. Contact details/external URLs are prohibited in images. 14. Illegal, weapon, counterfeit or unlicensed goods are prohibited. 15. AI/moderation flags create a review record. 16. Free tier has ≤50 active listings. 17. A seller owns only its store/catalog. 18. Category attributes are mandatory when configured. 19. Price changes do not alter an existing paid order. 20. Product claims must be accurate. 21. Images must pass malware/content checks. 22. Suspended sellers cannot alter public supply. 23. Admin removal needs a reason. 24. Seller receives moderation outcome. 25. Listing events are auditable. 26. Inventory reservation expires on payment failure. 27. No negative inventory adjustments. 28. Duplicate SKU policy is store-scoped. 29. Category changes preserve audit history. 30. Published content must have a current seller verification status. 31. Verified Product is optional, listing/variant-scoped and category-gated. 32. Verified Product badges expire/revoke with evidence, serial, warranty, category or seller-status changes. 33. AI Authenticity Score is advisory and must not be the only basis for product verification approval. 34. Trust Insights must be measurable, sourced and privacy-safe.

### 7.2 Orders, escrow and delivery (BR-E/O-001–035)

1. 100% buyer payments use escrow. 2. Direct seller payment is prohibited. 3. Minimum transaction is KES100. 4. Phase-1 maximum is KES500,000. 5. Payment callback alone confirms payment. 6. One callback posts one ledger transaction. 7. Held funds cannot be manually withdrawn. 8. Dispute freezes all release. 9. Normal auto-release is 72 hours after delivery. 10. High-value confirmation is seven days after delivery. 11. Delivery-miss refund eligibility is policy-driven by promised window, grace, valid tracking updates, pre-order/release date, buyer availability and force majeure; it is not a fixed global seven-day rule. 12. Smart Delivery Promise must show estimate window, confidence, basis count and reason history for material changes. 13. Tamper-evident shipments require seal/QR scan at pickup and buyer verification before opening, or approved exception. 14. Seal mismatch/broken seal blocks auto-release and starts evidence guidance. 15. Maximum financial hold is governed by finance risk policy and exception review. 16. Release queues payout T+1. 17. Fees deduct only at release. 18. Standard commission is 5%. 19. Escrow fee is 1.5%, min KES20/max KES500. 20. Seller payout minimum is KES100. 21. Refund completes ≤48 hours after decision. 22. Reconciliation is daily. 23. Ledger adjustments require dual control. 24. Orders follow valid state transitions only. 25. Courier status requires assignment. 26. Delivered status needs valid POD. 27. POD is immutable after submission. 28. Failed delivery includes reason. 29. Buyer/seller contact is masked to courier. 30. Cancellation rules cannot reverse released funds without an approved financial workflow. 31. Payout destination changes need step-up/cooling. 32. Every state change notifies participants. 33. Provider timeouts permit retry, never duplicate collection. 34. Provider outage exposes pending, not paid. 35. Partial refunds retain ledger trace. 36. No payout can exceed released seller entitlement. 37. All amounts use integer minor units. 38. Finance can view but not alter audit history. 39. Escrow discrepancies are critical incidents.

### 7.3 Dispute, review and trust (BR-D/R/T-001–030)

1. Buyer disputes within seven days. 2. Seller receives 48 hours to respond. 3. No response is buyer-favourable. 4. Decision SLA is 72 hours. 5. One appeal per party within seven days. 6. Appeal is final. 7. Evidence limit is 10 files/10MB each. 8. Outcome executes escrow action. 9. Seller loss reduces score 5–15. 10. Seller dispute rate >5% triggers review. 11. Buyer dispute rate >20% triggers fraud review. 12. Only delivered-order buyers review. 13. One review/order. 14. Review deadline is 14 days. 15. Edit window is 48 hours. 16. Sellers may respond, not edit/delete. 17. Prohibited review content is moderated. 18. Fake reviews are removed with reason. 19. Score updates daily/material event. 20. Score is never sold. 21. Initial approved score is 50. 22. Trusted is 70–84. 23. Excellent is 85–94. 24. Elite is 95–100. 25. Below 40 suspends listings pending review. 26. Below 25 suspends account. 27. Score calculation is versioned/explainable. 28. Score changes are auditable. 29. Fraud flags cannot suppress a legitimate appeal. 30. Official decisions include rationale.

### 7.4 Privacy, communications and access (BR-P/S-001–025)

1. Collect only necessary personal data. 2. Record purpose and consent. 3. Do not share full contacts pre-purchase. 4. Subject access/deletion requests follow statutory retention/legal hold. 5. KYB vault access is role-scoped/logged. 6. No PII in operational logs. 7. Marketing is opt-in. 8. Transactional notices are mandatory. 9. OTP is single-use/expiring. 10. MFA is mandatory for privileged roles. 11. Deny access by default. 12. Role change is auditable. 13. Shared privileged accounts prohibited. 14. Break-glass is time-bound/reviewed. 15. Export needs purpose, authorization, audit. 16. Support verifies identity. 17. Device/session revocation is available. 18. Excessive failed auth locks/risk-challenges. 19. Secrets never leave secret manager. 20. Test data cannot contain production KYB/financial data without approved masking. 21. Third parties receive minimum data. 22. Webhooks are signed. 23. Reports apply role filters. 24. Immutable logs retain seven years. 25. Security incidents trigger documented response.

## 8. Error handling

All errors use a stable code, HTTP status, safe user message, request ID and retryability; server logs add diagnostics but never secrets. Client messages are English/Swahili localizable.

| Code family | Examples | Recovery |
|---|---|---|
| AUTH-4xx | OTP_EXPIRED, OTP_INVALID, MFA_REQUIRED, SESSION_REVOKED | Re-authenticate/request new OTP; generic login response prevents enumeration. |
| VAL-4xx | INVALID_PHONE, REQUIRED_FIELD, INVALID_STATE, STOCK_UNAVAILABLE | Highlight field or refresh authoritative order/cart. |
| KYB-4xx/5xx | DOCUMENT_INCOMPLETE, KRA_VALIDATION_UNAVAILABLE, REVIEW_REQUIRED | Request information, queue retry, or manual review; never auto-approve outage. |
| PAY-4xx/5xx | PAYMENT_TIMEOUT, CALLBACK_INVALID, DUPLICATE_PAYMENT, PROVIDER_UNAVAILABLE | Query provider/reconcile by idempotency key; retry only safely; do not charge again blindly. |
| ESC-4xx/5xx | ESCROW_FROZEN, INVALID_TRANSITION, LEDGER_INTEGRITY_FAILURE | Block action; page finance/security for integrity failure; reconcile before release. |
| DEL-4xx/5xx | POD_INVALID, COURIER_UNAVAILABLE, DELIVERY_FAILED | Require valid evidence; retry/reassign or return workflow. |
| DSP-4xx | DISPUTE_WINDOW_EXPIRED, EVIDENCE_LIMIT, APPEAL_ALREADY_USED | Explain policy and route exceptional cases to support. |
| NET/SYS-5xx | RATE_LIMITED, DEPENDENCY_TIMEOUT, INTERNAL_ERROR | Exponential backoff only for idempotent requests; show pending state and request ID. |
| AI-5xx | RISK_ENGINE_UNAVAILABLE, MODEL_DECISION_UNAVAILABLE | Fail safe to configured manual review/rules; record outage and do not fabricate score. |

## 9. API requirements

APIs shall be REST/JSON at `/api/v1`, plural nouns, HTTPS only, UTF-8, ISO-8601 UTC timestamps and integer minor currency units. Use GET/POST/PATCH/DELETE correctly; mutations require `Idempotency-Key`; all responses carry `X-Request-ID` and propagate `X-Correlation-ID`. OAuth/JWT scopes plus RBAC/object checks authorize every endpoint. Cursor pagination uses `limit` (max 100) and opaque `cursor`; list endpoints allow documented sort/filter allow-lists. Breaking changes require `/v2`; deprecated fields have a published migration period. Default limits are 60 authenticated requests/minute/user and lower sensitive-action limits, with explicit partner contracts.

```json
{"error":{"code":"ESCROW_FROZEN","message":"This order is under dispute.","requestId":"uuid","retryable":false,"details":[{"field":"orderId","reason":"active_dispute"}]}}
```

## 10. Logging and retention

Application logs cover health/errors; security logs cover authentication/authorization; audit logs cover privileged and privacy actions; payment/escrow logs cover provider references, state and balanced entries; fraud logs cover features/model/rule version and disposition; notification logs cover template/channel/delivery result. Logs are structured, clock-synchronized, access-controlled, tamper-evident and redacted. Audit/transaction records retain ≥7 years; KYB retention follows Section 4; operational debug logs retain 90 days unless incident/legal hold requires longer.

## 11. Monitoring and alerting

Monitor CPU/memory/storage, API P50/P95/error rate, database saturation/replication/backups, cache, queue depth/age/DLQ, M-Pesa callback and payout success, ledger reconciliation, courier webhook lag, notification delivery, fraud decision latency/false-positive review, KYB/dispute SLA and mobile crashes. Critical alerts: ledger mismatch, unauthorized privileged action, payment success without ledger entry, queue age threatening SLA, encryption/key failure, backup failure, availability breach. On-call alerts shall include runbook, severity, correlation IDs and accountable service owner.

## 12. Testing requirements

| ID | Requirement / acceptance |
|---|---|
| TST-001 | Unit tests cover state machines, money math, validation, RBAC and score calculation; critical ledger/dispute paths require 90% branch coverage. |
| TST-002 | Contract/integration tests cover Daraja, SMS/push/email, KRA and courier callbacks, including duplicate, late, unsigned and failed callbacks. |
| TST-003 | E2E tests cover buyer registration→payment→POD→release and KYB→listing→dispute→refund/release for every role. |
| TST-004 | Load tests prove stated latency/capacity; chaos tests verify provider outage, queue retry, restore and idempotency. |
| TST-005 | Security tests include SAST, dependency/container scanning, DAST, authorization matrix testing, secrets scanning and quarterly external penetration testing. |
| TST-006 | Accessibility, low-end Android, 3G/network-loss, English/Swahili, battery and offline-sync tests are release gates. |
| TST-007 | Disaster recovery test demonstrates RPO≤1h/RTO≤4h; reconciliation test demonstrates no unexplained ledger discrepancy. |

## 13. Requirement traceability matrix

| PRD source | SRS requirements | Verification evidence |
|---|---|---|
| CF-001, SF-001–007 | FR-AUTH, FR-IAM, SEC-001–009 | auth/RBAC tests, audit review, pen test |
| CF-002, AF-004 | FR-KYB, BR-V/L, NFR-DATA | KYB workflow and vault-access tests |
| CF-003–005, 007 | FR-CAT, FR-DISC, FR-ORD | catalog/cart/order E2E tests |
| CF-006, FF-001–005 | FR-ESC, BR-E/O, NFR-REL | provider contracts, ledger/reconciliation tests |
| CF-008–010, MF-005 | FR-ORD, BR-E/O | courier/POD workflow tests |
| MF-003, MF-002 | FR-DSP, BR-D/R/T | dispute/refund/review E2E tests |
| BF-007, AI-001/007/009 | FR-TRUST | score/rules tests and audit evidence |
| NFR-001–022 | Section 4, 10–12 | performance, DR, accessibility/security reports |

**End of SRS**
