# Trust Market — Trust & Safety Engineering Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 31 July 2026 |
| Classification | Internal — Confidential |
| Related docs | PRD, SRS, SAD, DDD, SBVED, EFSED, OLED, DLS, MEH |

## 1. Purpose and trust philosophy

Trust Market is a trust platform that enables commerce; Trust & Safety (T&S) is therefore a product-control plane, not a moderation afterthought. It protects legitimate participants, detects abuse, resolves cases fairly, and makes public trust claims verifiable. It does not promise that every transaction is risk-free.

### 1.1 Principles

1. **Evidence over assertion.** A badge, score, decision, restriction, payment hold, and public insight must be traceable to versioned evidence and policy.
2. **Fairness to both parties.** Buyer protection never means accepting unsupported claims; seller protection never permits ignoring credible harm.
3. **Least irreversible action.** Automation may queue, throttle, hold, or require review. It may not permanently suspend an account, make a final dispute decision, or release/refund escrow without the applicable authority and policy control.
4. **Privacy by design.** Public Trust Passports expose aggregate, privacy-safe facts. Raw IDs, risk features, reporter identity, exact GPS, officer notes, and confidential case material are never public.
5. **Human accountability.** Models recommend; authorised humans make high-impact decisions and every override has a reason.
6. **Continuous, recoverable trust.** Trust changes with verified behaviour. Where safe and lawful, users understand the issue, remedy it, and regain trust through sustained compliance.
7. **Abuse-resilient operation.** Rate limits, idempotency, immutable audit trails, dual control for sensitive actions, and adversarial testing are required from day one.

### 1.2 Trust lifecycle

```mermaid
flowchart LR
 A[Identity & eligibility] --> B[Earned behaviour]
 B --> C[Measurement & risk signals]
 C --> D[Public trust signals\nPassport, score, badges]
 C --> E[Case / investigation]
 E --> F[Decision & enforcement]
 F --> G[Recovery / re-verification]
 G --> B
 D --> H[Buyer decision]
 H --> B
```

*Buyer trust* is created by verified sellers/products, escrow, clear delivery commitments, evidence-led help and accessible resolution. *Seller trust* is created by verified payment, fair defence rights, transparent performance metrics and predictable enforcement. *Marketplace trust* is created when neither ratings, badges, delivery proof, nor payment state can be cheaply fabricated.

Trust is evaluated after material events and in daily reconciliation. It decays only for time-sensitive evidence or staleness; it must not punish inactivity merely because a business has low order volume.

## 2. Architecture and ownership

```mermaid
flowchart TB
 Apps[Buyer, Seller, Officer & Admin apps] --> API[T&S API / authorization]
 API --> Review[Review integrity]
 API --> Cases[Complaints & resolution]
 API --> Trust[Score, passport & badges]
 API --> Enforce[Enforcement]
 Events[Outbox domain events] --> Risk[Risk rules & model scoring]
 Events --> Trust
 Events --> Cases
 Review --> Queue[Moderation queue]
 Risk --> Queue
 Cases --> Vault[Evidence vault]
 Cases --> Finance[Escrow command contract]
 Cases --> Commerce[Order/delivery/POD facts]
 Queue --> Officer[Authorised human reviewer]
 Officer --> Audit[Immutable audit & decision log]
 Trust --> Public[Privacy-safe public projections]
```

T&S owns reviews, review moderation, trust calculations, badges, complaints, fraud signals/cases, enforcement recommendations, and public projections. Support & Resolution owns case workflow and authorised decisions. Finance alone posts holds, releases and refunds; Commerce remains authoritative for order/delivery/POD facts; Business owns verification facts. Cross-domain calls use explicit contracts and outbox events, never direct table writes.

### 2.1 Minimum event catalogue

| Producer event | T&S reaction |
|---|---|
| `seller.verified`, `seller.level-changed`, `kyb.expired` | Update verification component, badges and eligibility. |
| `order.completed`, `order.cancelled`, `shipment.delivered`, `delivery.promise-missed` | Update performance features and score. |
| `escrow.frozen`, `dispute.opened/resolved`, `refund.settled` | Protect funds, update case/score projections. |
| `review.created/reported/moderated` | Run integrity pipeline and recalculate review component. |
| `risk.flagged`, `risk.case-resolved` | Queue review, apply reversible controls where authorised. |

Every consumer deduplicates on `event_id`; it records source event, policy/model version and processing result. Failed events retry with backoff and enter a monitored dead-letter queue.

## 3. Trust Score, passport and badges

### 3.1 Score contract

The seller Trust Score is a 0–100, evidence-backed, versioned reputation measure. It is not a credit score, insurance decision, identity guarantee, or automatic approval. It begins at **50** only when a Level 3 seller is approved; Levels 0–2 have no public merchant score. New sellers display “Building history” alongside the score and confidence/coverage band.

```
raw = 20V + 25D + 20R + 15C + 8S + 7T + 5Q - P
score = clamp(round(raw), 0, 100)
```

| Component | Weight | Measurement | Safeguard |
|---|---:|---|---|
| V — verification | 20 | identity, business, location/physical and active-document state | No score uplift from expired/revoked evidence. |
| D — delivery | 25 | on-time promise performance, valid pause rules, courier handoff, successful delivery | Exclude documented force majeure and buyer-unavailability pauses. |
| R — review quality | 20 | verified-purchase ratings, recency, integrity confidence and sample coverage | No unverified reviews; dampen low sample size. |
| C — case outcomes | 15 | confirmed seller-fault dispute/complaint rate, severity and resolution timeliness | Open allegations alone do not reduce score. |
| S — service | 8 | first-response and resolution responsiveness in business hours | Exclude periods where platform outages block contact. |
| T — tenure | 7 | compliant active platform tenure and stable completed-order history | Cap benefit; longevity cannot erase serious harm. |
| Q — quality | 5 | verified return, packaging and product-quality performance | Category-normalised. |
| P — penalties | variable | confirmed policy violations, substantiated fraud, repeated manipulation | Severity/versioned; no opaque model penalty. |

Each component normalises to `[0,1]`; category, region and order-value comparisons must use cohort baselines. A score is shown with: calculation version, coverage (orders/period), last material update, and up to three understandable drivers. Internal risk features, reporter identity and investigation details never appear in public explanations.

### 3.2 Updates, decay and recovery

| Trigger | Action |
|---|---|
| Material verification, delivery, completion, review, case or enforcement event | Recalculate affected components asynchronously; publish a new immutable snapshot. |
| Daily job | Recalculate active sellers and expire stale eligibility/badges. |
| 90 days without current verification evidence | Decay only the relevant verification component; prompt re-verification. |
| Old reviews/performance | Exponentially reduce influence after 180 days; preserve history and maintain minimum sample rules. |
| Confirmed violation | Apply policy-specific penalty immediately after decision; notify seller with appeal route where permitted. |
| Recovery | Re-verification, corrective action, resolved root cause and sustained compliant performance earn recovery gradually; no paid restoration. |

No score change is announced for a negligible movement (default under 2 points) unless a permission, badge, hold, or ranking eligibility changes. Scores below 40 trigger review of listing eligibility; below 25 trigger account review. These are queues, not an irreversible automated ban.

### 3.3 Badges

| Badge | Qualification | Removal/review trigger |
|---|---|---|
| Verified Identity | Active Level 2 identity/liveness evidence | Expiry, revocation or mismatch. |
| Verified Business | Active approved Level 3 KYB | Document expiry/revocation. |
| Verified Location | Approved physical/location verification | Evidence expiry, relocation or failed recheck. |
| Verified Product | Listing/variant-specific approved evidence | Evidence expiry, changed listing, failed audit or revocation. |
| Top Seller | Policy threshold for score, volume, complaint and compliance over defined period | Daily eligibility failure. |
| Fast Responder | Response SLA percentile with sample minimum | Rolling period failure. |
| Excellent Delivery | Delivery Commitment Score threshold and sample minimum | Rolling period failure. |
| Trusted Merchant | Level 5 policy, no unresolved material risk | Any eligibility failure; never purchasable. |
| Low Return Rate | Category-adjusted compliant return rate | Rolling period failure. |
| Customer Favorite | Integrity-filtered rating/volume/recency policy | Insufficient sample or review manipulation. |

Badge policy versions define thresholds, minimum samples, calculation window, category exclusions and public label. A badge is an eligibility projection, never stored as an unexplained boolean.

### 3.4 Seller Rating is not Trust Score

The **Seller Rating** is a customer-satisfaction measure: the integrity-filtered average of verified-purchase seller ratings, shown as 1–5 stars with review count and rating period. The **Trust Score** is a 0–100 platform-confidence measure that also includes verification, delivery, confirmed case outcomes, compliance and service reliability. Neither is converted into the other or used as a substitute.

For example, a seller can have a 4.9-star rating for product quality and customer service while receiving a lower Trust Score because verified delivery performance is weak. Conversely, a recently verified seller can have a high early Trust Score component from verification but display “not enough ratings yet.” Public surfaces must label the measures separately, present each calculation window/sample count, and never imply that a customer star rating guarantees safety.

### 3.5 Public Trust Timeline

The Trust Passport includes a chronological **Trust Timeline** of meaningful, policy-approved events that explains how a business earned or maintained trust. Candidate public events are business verification, physical inspection, re-verification, order milestones, badge earned/lost, and concluded cases only where the outcome can be expressed accurately and publication is policy-permitted.

Timeline entries contain event date (month/year where precision would create a safety or privacy concern), event type, neutral label, public-safe explanation, source/policy version and current/revoked state. They do not include private documents, exact inspection address/GPS, buyer identity, case evidence, raw allegation, internal risk assessment, financial amount, or an unresolved dispute. A resolved case is shown only as a neutral, aggregated or seller-favourable verified outcome according to policy—for example, “One delivery dispute resolved in the seller’s favour, November 2027”—never as a marketing claim or retaliation tool. Expired/revoked events remain historically accurate with a clear status where public policy requires it.

## 4. Reviews and review integrity

Only a buyer linked to a completed eligible order may submit one primary review per order-line within the configured review window (default 30 days after completion). Reviews cover seller/service and product separately; edits are permitted for 14 days, preserve prior revisions, and cannot be used to add new media after a final case decision without moderation.

### 4.1 Review workflow

```mermaid
sequenceDiagram
 participant B as Verified buyer
 participant R as Review API
 participant O as Orders
 participant M as Integrity / moderation
 participant S as Seller
 B->>R: Rating, text, optional media
 R->>O: Validate completed order-line + one-review rule
 R->>M: Scan media/text/behaviour
 alt clear and low risk
  M-->>R: Publish
  R-->>S: Notify; seller may respond once
 else uncertain/high risk
  M-->>R: Hold or limit visibility
  R-->>B: Explain review is under review
 end
```

Rules: text/media must relate to the order; prohibited content is removed or redacted according to policy; seller responses are one public response plus a moderated correction path; helpful votes are one per verified account and are rate-limited; review reports never reveal reporter identity; deletion preserves a tombstone and audit reason. Reviews under a dispute may be labelled “case pending” rather than suppressed merely because a seller contests them.

### 4.2 AI-assisted review analysis

The pipeline detects spam, duplicate/copy-paste text, synthetic/bot patterns, review farms, incentive/coercion indicators, coordinated voting, off-topic content, offensive language, threats and harassment. It may produce sentiment/topics for analytics but sentiment never determines moderation or score impact by itself.

For each result record `{classification, confidence 0..1, policy_version, model_version, feature_snapshot_ref, explanation_codes, action}`. Actions are:

| Confidence/action | Permitted result |
|---|---|
| Low | Publish; retain telemetry. |
| Medium | Rate-limit, downrank from aggregates, or queue human sampling. |
| High policy violation | Quarantine pending expedited human review; emergency hide only for clearly unlawful/safety-critical content under policy. |
| Confirmed human decision | Publish, edit/redact, remove, restore, or enforce. |

Models are calibrated per English/Swahili and other supported languages before enforcement use. They must be tested for disparate error rates, adversarial paraphrasing, and false positives against legitimate low-literacy reviews.

## 5. Complaints, disputes and evidence

A **complaint** is a report that may concern an order, seller, listing, safety incident, review, or platform conduct. A **dispute** is a time-bound order-linked claim that can affect escrow, return/refund, or delivery outcome. A complaint can become a dispute only when eligibility criteria are met; both may run beside a fraud investigation without exposing it.

### 5.1 Complaint categories and routing

| Category | Initial evidence | Default owner | Immediate control |
|---|---|---|---|
| Wrong product / missing accessories / misleading listing | order, photos, listing snapshot | Resolution | Preserve listing snapshot; escrow hold if eligible. |
| Counterfeit / unsafe product | photos, serial/lot/warranty, listing | T&S + Resolution | Quarantine listing; escalate category specialist. |
| Damaged / poor packaging / tamper seal mismatch | unboxing/POD photos, seal scan | Resolution + Logistics | Preserve delivery/seal telemetry. |
| Late / non-delivery | tracking, promised window, buyer availability | Logistics + Resolution | Evaluate Delivery Promise policy. |
| Abusive seller / harassment | messages, call metadata where lawful | T&S | Safety review; protect reporter identity. |
| Account/payment fraud | account/payment context | Fraud Operations | Risk case; Finance determines hold. |

### 5.2 Dispute state machine and SLAs

```mermaid
stateDiagram-v2
 [*] --> Open: buyer submits eligible dispute
 Open --> EvidenceRequested
 EvidenceRequested --> SellerResponseDue
 SellerResponseDue --> CourierResponseDue: logistics evidence needed
 SellerResponseDue --> Assessment
 CourierResponseDue --> Assessment
 Assessment --> HumanReview
 HumanReview --> DecisionIssued
 DecisionIssued --> AppealOpen: eligible appeal
 AppealOpen --> FinalResolution
 DecisionIssued --> FinalResolution: no/expired appeal
 FinalResolution --> [*]
 Open --> ClosedIneligible
```

Opening a financially eligible dispute requests an immediate escrow freeze through the Finance contract; no refund/release occurs until an authorised decision. Target operational SLAs, configurable by category/value and published policy:

| Stage | Target | Escalation |
|---|---:|---|
| Acknowledge/eligibility | within 2 hours | Queue lead at 4 hours. |
| Buyer evidence completion | 48 hours | Reminder at 24 hours; close only after clear warning. |
| Seller response | 48 hours | Proceed on available evidence; repeated misses affect service metrics. |
| Courier response | 24 hours | Escalate partner; absence is not assumed buyer/seller fault. |
| Standard decision | 72 hours after evidence window | Senior queue when breached. |
| High-value/counterfeit/safety | 5 business days target | Specialist/legal escalation. |
| Appeal filing | 7 calendar days | One appeal per party except material new evidence/procedural error. |
| Appeal decision | 7 business days | Independent reviewer, not original decider. |

Decisions may be full/partial refund, release, return-for-refund, replacement settlement, no financial change, listing action, re-verification, or external escalation. A decision records policy, factual findings, evidence references, financial command requested, reviewer, and appeal rights. It does not disclose internal fraud intelligence.

### 5.3 Evidence management

Evidence may include photos, videos, receipts, invoices, chat extracts, POD, delivery scan/OTP, tamper-seal events, privacy-filtered GPS telemetry, inspection reports and structured statements. The evidence vault stores original encrypted object, SHA-256 digest, MIME validation, malware scan result, metadata extraction status, uploader, capture/received time, retention class and immutable access log.

Uploads use pre-signed, short-lived URLs bound to case and actor; server-side finalisation validates size/type/digest and creates an evidence record. Original files are retained; derivatives for review are clearly labelled. AI image analysis produces an advisory finding with confidence and model version; it cannot alone decide authenticity, damage, location, or fault.

Access uses case membership and purpose-based permissions. GPS is reduced to necessary route/zone evidence for most reviewers. Legal holds suspend ordinary deletion. Retention and deletion schedules are approved by legal/privacy policy; deletion replaces usable content with a non-sensitive tombstone while preserving audit metadata where permitted.

## 6. Fraud detection and risk operations

### 6.1 Risk decision model

Risk is entity- and action-specific: account, session, listing, order, payment, shipment, review, device, business and network cluster may each have a separate assessment. The initial production system is deterministic rules plus analyst review, with calibrated models introduced only after labelled data, monitoring and governance exist.

```
risk = calibrated(rule_features + behaviour_features + relationship_features + document/media_features)
band = LOW | MEDIUM | HIGH | CRITICAL
```

| Risk family | Illustrative signals | Allowed initial control |
|---|---|---|
| Account takeover | new device, changed recovery path, impossible travel, unusual payout change | step-up verification, session revoke, review queue. |
| Fake seller / identity fraud | document mismatch, reused identity/device, KYB inconsistency | stop publish/payout pending review. |
| Fake buyer / velocity | repeated failed payments, address/order bursts, promotion abuse | rate limit, payment verification. |
| Collusion / review farms | graph clusters, repeated counterparties, correlated timing/text | remove from aggregates pending review. |
| Money-laundering indicators | unusual value/velocity, circular trade, rapid refund patterns | file internal alert; Finance/AML authority determines hold/report. |
| Counterfeit | serial/IMEI conflicts, visual/listing mismatch, anomalous price | quarantine listing and specialist review. |
| GPS/delivery anomaly | implausible route/scan speed, repeated POD/device patterns | require corroborating delivery evidence. |
| Document fraud | template reuse, metadata/visual inconsistencies, liveness mismatch | re-verification/review; never expose method. |
| Communication abuse | confirmed scam/contact-bypass, harassment, repeated policy violations, scoped response/SLA patterns | use Communication Trust Indicator to prioritise review; never as sole enforcement basis. |

Risk band alone is not a fraud finding. The decision log must identify contributing *reason codes* at a level safe to disclose internally, input freshness, model/rule version, evaluator, action and outcome. Prohibited features include protected characteristics and proxies not necessary for security. Actions must be proportional, time-limited and reviewable.

### 6.2 Investigation playbook

1. Triage signal severity, affected value, user safety and potential ongoing harm.
2. Preserve relevant account/order/evidence snapshots and restrict access; do not tip off suspected organised fraud where that would compromise an investigation.
3. Apply only policy-authorised reversible controls and involve Finance for fund controls.
4. Corroborate using independent facts; model output is one input.
5. Assign a case owner, document findings and decide under the enforcement matrix.
6. Notify affected parties with a meaningful, safe explanation and appeal route where applicable.
7. Measure outcome (confirmed/not confirmed, loss prevented, false positive, recovery) and feed only quality-controlled labels back to models.

Potential imminent harm, child safety material, credible threats, or legal compulsory requests use the incident/legal escalation path, with counsel and authorised leadership. Law-enforcement disclosure occurs only where legally required or approved under documented policy.

### 6.3 Buyer Trust assessment

Buyer Trust is an **internal, action-specific risk assessment**, not a public profile, rating, badge or general-purpose consumer score. Its only purpose is to protect sellers, couriers and the marketplace against demonstrated abuse: repeated fake orders, confirmed delivery refusal, return/refund abuse, harassment, payment fraud and coordinated manipulation.

It uses only relevant, auditable behaviour and validated case outcomes. A missed delivery with a documented safety issue, courier failure, product defect, disability/accessibility need, force majeure, or unresolved allegation must not be treated as buyer misconduct. Identity characteristics, location proxies unrelated to fulfilment, protected traits, browsing activity and inferences about income are prohibited inputs.

| Band | Permitted response | Safeguards |
|---|---|---|
| Low | No restriction; ordinary anti-abuse controls | Assessment expires and is periodically recalculated. |
| Medium | Additional confirmation for unusually risky action, education, monitored support review | No purchase denial solely from model output. |
| High | Temporary order/return/payment review, supported alternative fulfilment path | Human review before sustained restriction; safe reason and expiry. |
| Critical confirmed abuse | Policy-authorised account/action restriction or Finance/AML review | Evidence-backed decision, independent appeal and periodic review. |

Buyer assessment data is access-restricted, versioned, time-limited and separated from public seller-facing data. Sellers may receive only the operational outcome necessary to fulfil an order (for example, “additional confirmation required”), never a buyer score, risk reason or history. Where a decision materially restricts an account, the buyer receives a meaningful explanation that does not disclose exploitable fraud controls, a correction route for mistaken identity/data, and an appeal process. Automated assessment alone cannot deny statutory rights, permanently suspend an account, or decide a financial dispute.

## 7. Enforcement, appeals and seller health

### 7.1 Enforcement ladder

| Action | Use | Authority / control |
|---|---|---|
| Education / warning | low-severity first breach | automated template allowed; audited. |
| Listing restriction/removal | unsafe, prohibited, misleading or unverified listing | moderator; preserve snapshot. |
| Temporary feature/account restriction | repeated/moderate risk or non-cooperation | T&S lead; expiry/review date. |
| Re-verification | stale/inconsistent identity, business or location evidence | authorised verification workflow. |
| Financial hold | credible finance/fraud/case condition | Finance control only; reason and periodic review. |
| Permanent suspension | severe/repeated confirmed misconduct | two-person approval except emergency safety control. |
| External escalation | legal/safety obligation | Legal/authorised officer only. |

Enforcement is policy-versioned, proportionate, non-retaliatory and segregated from commercial incentives. Emergency actions are reviewed by a second authorised person within 24 hours. Appeals use new material evidence, demonstrable procedural error, incorrect identity linkage, or disproportionality; they do not relitigate dissatisfaction. The appeal reviewer is independent of the original decision whenever practical.

### 7.2 Seller Health Dashboard

The seller receives actionable, privacy-safe aggregates: Trust Score and coverage, verification expiry, order completion, promised/on-time delivery, response time, refund/return and complaint/dispute rates, policy status, customer satisfaction, revenue trends, and tailored improvement recommendations. It distinguishes confirmed outcomes from open cases and displays calculation windows. It must never reveal reporter identities, fraud thresholds, investigation notes, or competitor data.

## 8. Buyer protection experience

Buyer protection combines escrow, published return/refund policy, verified seller/business/location/product evidence, Trust Passport, delivery promise/seal evidence, accessible complaint/dispute assistance, and safety education. The UI states eligibility and limitations before payment, gives a direct path to help from order status, and provides evidence guidance without coaching a false claim. No badge or score substitutes for escrow policy, statutory consumer rights or safe shopping advice.

## 9. Data design

The authoritative data model is PostgreSQL schema `trust`, with Support & Resolution as the application owner of case workflows; binary evidence is object storage with immutable metadata in PostgreSQL. IDs are UUID/UUIDv7, money is integer minor units, timestamps are `timestamptz`, and all mutable operational rows have actor/time/version audit fields.

| Entity | Core fields / constraints |
|---|---|
| `trust.trust_scores` | subject business, score, component JSONB, policy version, calculated at, coverage; unique `(business_id, calculated_at, version)`. |
| `trust.trust_score_history` | immutable component/penalty deltas, source event/case, reason codes; index `(business_id, occurred_at DESC)`. |
| `trust.seller_rating_snapshots` | integrity-filtered verified-purchase seller rating, distribution, review count, calculation window/version; distinct from Trust Score. |
| `trust.trust_timeline_events` | seller, public event type/label/date precision, source ref, policy version, visibility/revocation state; chronological Passport projection. |
| `trust.badge_awards` | badge type, subject, policy version, effective window, status, evidence refs; partial unique active badge per subject/type. |
| `trust.reviews` | order-line, reviewer, seller/product, rating dimensions, body, state, revision; unique `(order_line_id, reviewer_id)`. |
| `trust.review_media` | review, evidence/object ref, digest, sequence, moderation state. |
| `trust.review_votes` | review, voter, value; unique `(review_id, voter_id)`. |
| `trust.review_reports` | review, reporter, reason, state; reporter private; rate-limit indexes. |
| `trust.moderation_decisions` | target type/id, queue, decision, policy/model versions, reviewer, reason, appeal link. |
| `trust.customer_complaints` | reporter, subject, category, order/listing refs, severity, status, routing/SLA timestamps. |
| `trust.disputes` | order, claimant/respondent, category, state, policy snapshot, escrow freeze ref, decision/appeal deadlines; one active dispute per order-line/category policy. |
| `trust.case_parties` / `trust.case_messages` | role-scoped membership and immutable communication. |
| `trust.dispute_evidence` / `trust.evidence_access_log` | case ref, object ref, digest, scan/integrity, retention/legal-hold, every view/download. |
| `trust.fraud_signals` | entity ref, family, source, confidence, observed at, feature snapshot ref; indexes `(entity_type, entity_id, observed_at DESC)` and open status. |
| `trust.risk_assessments` | subject/action, score/band, rules/model versions, reasons, expiry, reviewer outcome; immutable assessment. |
| `trust.buyer_trust_assessments` | internal action-specific buyer risk band, validated input references, expiry, policy version, human-review/appeal outcome; no public or seller-facing projection. |
| `trust.risk_cases` | linked signals, owner, state, controls, findings, outcome. |
| `trust.enforcement_actions` | subject, action, policy, authority, effective/expiry, reason, appeal/status; non-null review date for temporary controls. |
| `trust.dispute_appeals` | decision/action, appellant, grounds, new-evidence refs, independent reviewer, outcome. |

Foreign keys point to the owning domain’s stable identifiers; cross-domain snapshots (listing/order/policy) preserve the facts used at decision time. Partition high-volume immutable signal/audit tables by month. Encrypt sensitive columns, use row-level access policies for case data, and restrict production evidence access to purpose-bound service roles.

## 10. API contracts

All endpoints require authenticated actor, object-level authorization, request ID and idempotency key for creation/upload finalisation. Responses never leak internal risk features, another party’s private evidence, or unredacted operational notes.

| Endpoint | Contract |
|---|---|
| `POST /v1/orders/{orderId}/reviews` | `{orderLineId, productRating, sellerRating, body?, mediaIds?}` → `201 {reviewId,status,eligibility}`; rejects ineligible/duplicate review. |
| `POST /v1/reviews/{reviewId}/reports` | `{reason, details?}` → `202 {reportId,status}`; rate limited. |
| `GET /v1/businesses/{businessId}/trust-profile` | `200 {score,coverage,lastUpdated,drivers,badges,verification,delivery,passport}`; public-safe projection only. |
| `GET /v1/businesses/{businessId}/trust-score-history` | paginated, authorised projection; seller sees own detailed history, public sees limited trend policy. |
| `POST /v1/complaints` | `{category, subject, orderId?, listingId?, narrative, evidenceIds?}` → `201 {complaintId,status,nextAction}`. |
| `POST /v1/orders/{orderId}/disputes` | `{orderLineIds, category, narrative, evidenceIds}` → `201 {disputeId,state,deadlines,escrowStatus}`. |
| `POST /v1/cases/{caseId}/evidence/uploads` | `{filename,mimeType,sizeBytes,sha256}` → `201 {evidenceId,uploadUrl,expiresAt}`; finalise via `POST .../{evidenceId}/complete`. |
| `POST /v1/cases/{caseId}/appeals` | `{grounds, narrative, evidenceIds?}` → `201 {appealId,status,deadline}`; one active appeal rule. |

Officer/admin APIs use distinct scopes, maker-checker where required, pagination, export controls and mandatory reason fields. Webhooks/events carry event ID, subject ID, state, occurred time, correlation ID and policy/model version—not raw confidential evidence.

## 11. Notifications and communications

| Event | Recipient | Minimum message |
|---|---|---|
| Review received / response | seller / reviewer | Status, response link; no reviewer private data. |
| Complaint/dispute opened | relevant parties | Category, next action, deadline, escrow state where applicable. |
| Evidence requested | case party | Specific needed evidence, secure upload route, due time. |
| Decision/appeal outcome | case parties | Outcome, high-level rationale, financial next step, appeal status. |
| Badge earned/lost | seller | Badge, effective date, understandable eligibility reason. |
| Meaningful trust change | seller | Change band/driver and dashboard route; avoid noisy point alerts. |
| Restriction/security event | affected user | Safe reason, action, expiry, recovery/appeal path; avoid revealing detection logic. |

Notifications are preference-aware except legal/security/transactional notices. Delivery retries do not reveal confidential case content on lock screens, shared email, or SMS.

## 12. Testing, model governance and operations

### 12.1 Verification strategy

| Area | Required tests |
|---|---|
| Unit/contract | score formulas, floors/ceilings, eligibility, state transitions, idempotency, authorization, Finance command contracts. |
| Workflow | review edit/report/moderation; buyer/seller/courier dispute paths; appeals; evidence retention/legal hold; enforcement expiry/recovery. |
| Adversarial | review rings, referral/discount abuse, duplicate media, prompt injection in text, GPS spoofing, account takeover, document replay, race conditions. |
| Security/privacy | malware uploads, MIME/digest bypass, broken object authorization, PII leakage, access-log coverage, rate limits and privilege escalation. |
| Performance/resilience | review/dispute spikes, outbox replay, model timeout/fallback, evidence upload failure/resume, worker retry/DLQ replay. |
| Model evaluation | precision/recall/calibration by language/category/cohort, false-positive cost, drift, label leakage, explainability and human-overturn rate. |

No model proceeds from shadow to enforcement unless an accountable owner approves a documented evaluation, rollback plan, thresholds, monitoring and appeal/human-review process. Model outputs time out safely to deterministic policy or queue; they never silently fail open for high-risk money movement.

### 12.2 Operational playbooks and metrics

Daily: review critical queues, overdue cases, expiring holds, high-risk clusters, score/badge job failures and evidence scan failures. Weekly: audit enforcement samples, model overrides, complaint/dispute SLA, false positives and cohort impacts. Monthly: recalibrate policy thresholds, test recovery paths, review retention/legal holds and conduct access review.

Core metrics: confirmed fraud loss and prevented loss, false-positive rate, review publication/moderation latency, case median/p95 resolution, appeal overturn rate, escrow-hold age, score recalculation freshness, badge accuracy, evidence-access anomalies, model calibration/drift and seller recovery success. Metrics are segmented safely to find inequitable outcomes without using protected traits for decisions.

## 13. Implementation roadmap

| Phase | Deliverable | Exit criteria |
|---|---|---|
| 0 — policy foundation | taxonomy, role matrix, data retention, score/badge policies, dispute playbooks | Legal/compliance/operations approval; owners and escalation contacts defined. |
| 1 — core protection | verified reviews, complaint/dispute flow, evidence vault, escrow freeze contract, manual queues, immutable audit | End-to-end simulation with buyer/seller/courier and Finance reconciliation passes. |
| 2 — reputation | score v1, Passport projections, seller dashboard, badges, event recalculation | Explainability, score-versioning and recovery tests pass; no unsupported public claims. |
| 3 — risk controls | rules engine, device/velocity signals, investigation cases, enforcement/appeals | Adversarial tests and false-positive monitoring pass. |
| 4 — assisted intelligence | review/evidence analysis in shadow mode, calibrated risk models, drift/quality monitoring | Human override, rollback, safety and model-governance gates pass. |
| 5 — optimisation | cohort-normalised metrics, trusted merchant policy, advanced fraud graph analysis | Measurable benefit without material fairness/privacy regression. |

## 14. Non-negotiable invariants

1. No user can review an order they did not complete.
2. No AI score alone can permanently suspend, decide a dispute, or move funds.
3. No financial hold/release/refund bypasses Finance’s ledger and authority controls.
4. No evidence file becomes accessible without case/purpose authorization and access logging.
5. No score, badge, enforcement action, review decision or case decision overwrites its history.
6. No public trust surface exposes confidential verification, risk, case, financial or location data.
7. Every automated decision has a policy/model version, input trace, safe fallback and human escalation path.
