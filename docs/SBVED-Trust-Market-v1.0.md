# Trust Market - Seller & Business Verification Engineering Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft - Foundation Phase |
| Date | 30 July 2026 |
| Classification | Internal - Confidential |
| Related docs | PRD, SRS, BRD, SAD, DDD, DLS, MEH, AIED |

## 1. Purpose and philosophy

The verification engine is the foundation of Trust Market's promise: buyers should know who they are buying from, sellers should be able to prove legitimacy, and operations should have evidence strong enough for disputes, fraud investigations and regulatory review.

Verification is necessary because informal commerce fails at identity, accountability, payment protection and evidence. Trust Market solves this with layered checks: individual identity, business legitimacy, location proof, physical inspection, ongoing performance and continuous risk monitoring. Verification is not a one-time badge; it is a lifecycle.

Core principles:

1. Trust is earned by evidence, not claimed by marketing.
2. Verification is progressive: Level 0 visitor, Level 1 verified customer, Level 2 basic seller, Level 3 business verified, Level 4 physically verified, Level 5 trusted merchant.
3. Publishing and order acceptance require Level 3 or higher.
4. Physical verification increases confidence and limits, but does not bypass escrow, dispute rules or compliance.
5. Fraud signals route to review; AI does not independently approve, reject, suspend or release funds.
6. All sensitive actions create immutable audit events.
7. Verification data is minimized on public surfaces and protected in private operations tools.

Risk-based verification increases scrutiny based on category, expected GMV, regulated products, address mismatch, payout mismatch, document anomalies, prior associations, complaint history and officer/AI signals. Continuous verification monitors document expiry, seller behavior, disputes, delivery quality, buyer complaints, relocation, ownership changes and repeated operational anomalies.

## 2. System context

```mermaid
flowchart LR
 Seller[Seller App] --> API[Verification API]
 Officer[Officer App] --> API
 Admin[Admin Portal] --> API
 API --> IAM[Identity & Authorization]
 API --> BIZ[Business/KYB Domain]
 API --> Vault[Encrypted Evidence Vault]
 API --> Risk[AI/Risk Engine]
 API --> Trust[Trust Domain]
 API --> Notify[Notifications]
 BIZ --> Outbox[Domain Outbox]
 Outbox --> Commerce[Commerce/Catalog]
 Outbox --> Audit[Audit & Analytics]
```

Primary domain events: `seller.level-changed`, `verification.request-submitted`, `verification.info-requested`, `verification.approved`, `verification.rejected`, `inspection.scheduled`, `inspection.completed`, `document.expiring`, `document.expired`, `badge.awarded`, `badge.revoked`, `risk.flagged`.

## 3. Seller onboarding flow

```mermaid
flowchart TD
 A[Download app / open web] --> B[Create account]
 B --> C[Phone verification]
 C --> D[Email verification]
 D --> E[Level 1 Verified Customer]
 E --> F[Choose seller mode]
 F --> G[National ID or Passport]
 G --> H[Selfie/liveness]
 H --> I[Level 2 Basic Seller]
 I --> J[Business information]
 J --> K[Business location + GPS]
 K --> L[Business documents]
 L --> M[Save draft or submit]
 M --> N[Pending review]
 N --> O{Decision}
 O -->|Approve| P[Level 3 Business Verified]
 O -->|Request info| Q[Seller corrects]
 O -->|Reject| R[Rejected with reason]
 P --> S[Physical inspection if required/eligible]
 S --> T[Level 4 Physically Verified]
 T --> U[Level 5 Trusted Merchant when earned]
```

Onboarding business rules:

| Area | Rules |
|---|---|
| Account | Phone and email must be verified before Level 1 purchase/report/review permissions. Seller mode requires current account in good standing. |
| Identity | National ID/passport and liveness are required for Level 2. Failed identity checks can be retried within policy or routed to manual review. |
| Drafts | Level 2 may save business profile, KYB documents and product drafts. Draft data expires after 90 days of inactivity after warning. |
| Submission | A verification request cannot be submitted until all required fields for legal type/category are complete. |
| Publishing | Product publishing and order acceptance require Level 3+. Level 2 draft products remain private. |
| Reuse | A user cannot create multiple seller profiles with the same identity/business/payout destination unless explicitly approved as authorized owner. |
| Consent | GPS, document upload, liveness and field visit require explicit purpose-specific consent. |
| Expiry | Expired documents block approval and trigger renewal if already approved. |

Required vs optional fields:

| Stage | Required | Optional |
|---|---|---|
| Identity | Phone, email, National ID/passport, selfie/liveness, terms acceptance | Alternate phone, recovery email |
| Business profile | Legal name, trading name if different, category, business type, description, business phone/email | Website, social media, banner, operating hours |
| Location | Address, county/city/area, GPS capture, map pin, landmark, location consent | Building name, floor, shop number, 360 images |
| Documents | Registration certificate where applicable, KRA PIN where applicable, licenses for regulated categories, proof of address, payout evidence | Supplier invoices, association memberships, product authorization letters |
| Inspection | Entrance/signboard/interior/inventory photos, officer checklist, owner interview, GPS/time proof | Video, 360 images, secondary witness signature |

Progress tracking shows percentage complete, missing requirements, server validation errors, saved-at timestamp, expiry warnings and next action. Progress is stored server-side; the app may cache only non-sensitive draft metadata locally.

## 4. Business profile requirements

| Field | Validation |
|---|---|
| Business name | Required for Level 3; normalized; 2-160 characters; cannot contain misleading regulated terms without license. |
| Trading name | Optional unless different from legal name; shown publicly after approval. |
| Business category | Required; drives document/licensing rules and risk tier. |
| Business type | Sole proprietor, partnership, company, informal trader, NGO/other as policy permits. |
| Registration number | Required for registered entities; format by entity type; uniqueness checked with legal name/KRA PIN. |
| KRA PIN | Required where applicable; format validation; uniqueness and name consistency checks. |
| Description | 40-1000 characters; no off-platform payment/contact evasion. |
| Operating hours | Structured weekday/timezone fields; 24h allowed only when plausible. |
| Business phone/email | Must be verified before public display; anti-enumeration on lookup. |
| Website/social media | URL/handle validation; checked for brand mismatch, suspicious redirects and prohibited categories. |
| Years in operation | Integer 0-100; high claims may require evidence. |
| Employees | Range bands preferred; unusually high claims may require review. |
| Payout details | Bank/M-Pesa/till/paybill ownership must match business/authorized owner; changes require step-up and cooling period. |
| Logo/banner | Image type/size scan; no third-party trademarks unless authorized; no contact/payment bypass text. |

## 5. Location verification

Location workflow:

1. Seller enters structured address.
2. Seller captures GPS from device with consent.
3. Seller confirms map pin manually if GPS is inaccurate.
4. Seller adds landmark, building name, floor/shop number where applicable.
5. Seller uploads entrance, signboard, interior and inventory photos.
6. System compares GPS, address, metadata, prior submissions and image signals.
7. Officer/admin reviews location evidence.
8. Field visit is scheduled for Level 4 or high-risk Level 3 cases.

Anti-fraud checks:

| Signal | Check |
|---|---|
| GPS spoofing | Device integrity, impossible movement, emulator/root indicators, repeated exact coordinates, location provider confidence. |
| Duplicate location | Same GPS/address used by unrelated businesses; shared malls allowed with shop/floor evidence. |
| Map mismatch | Pin far from entered county/area or known landmark. |
| Image reuse | Perceptual hash, EXIF consistency, reverse stock-image indicators, prior evidence match. |
| Fake storefront | Signboard text mismatch, inconsistent lighting/angles, missing inventory, image manipulation artifacts. |
| Residential/high-risk site | Allowed for some businesses but triggers extra evidence and lower transaction limits until physically verified. |

Precise GPS and interior evidence are private. Public location should show approximate area, verified location status and verification date, not exact coordinates unless the seller opts into storefront address display.

## 6. Document verification

Required document classes:

| Document | When required | Validation |
|---|---|---|
| National ID/passport | Level 2 owner identity | Format, expiry where applicable, name match, document quality, duplicate identity. |
| Business registration certificate | Registered business Level 3 | Registry format, legal name match, registration number uniqueness, issue date. |
| Business license | Regulated/local permit categories | Issuer, category scope, expiry, location/category consistency. |
| Tax certificate/KRA PIN | Where legally applicable | PIN format, name consistency, duplicate use. |
| Utility bill/lease/proof of address | Location confidence or field-visit alternative evidence | Date recency, address match, name/entity relation. |
| Bank/M-Pesa/till/paybill evidence | Payout activation | Owner/business match, account status, duplicate payout risk. |

Document rules:

1. Uploads use pre-signed scoped URLs into private encrypted storage.
2. Store metadata, hash, OCR result, scan result and review decision; never store sensitive images in logs.
3. Documents can be accepted, rejected, expired, replaced or under review.
4. Expiring documents trigger notifications at 60, 30, 14 and 7 days.
5. Expired required documents suspend new publishing and payout-destination changes; existing buyer obligations continue.
6. Replacement creates a new version; old evidence remains retained under policy.

## 7. Physical verification workflow

```mermaid
sequenceDiagram
 participant S as Seller
 participant V as Verification API
 participant O as Officer
 participant A as Admin/Risk
 S->>V: Request/accept inspection
 V->>O: Assign nearest eligible officer
 O->>S: Appointment proposal
 S->>V: Confirm/reschedule
 O->>V: Check in with GPS/time
 O->>V: Complete checklist and capture evidence
 V->>A: Calculate risk and queue review
 A->>V: Approve/reject/request re-inspection
 V->>S: Notify outcome
 V->>V: Emit seller.level-changed if Level 4 awarded
```

Step rules:

| Step | Requirement |
|---|---|
| Request created | Seller is Level 3 or a high-risk applicant requiring inspection; consent recorded. |
| Officer selection | Officer must be active, trained, unconflicted, within service area and under daily workload limit. |
| Appointment | Seller confirms time window; reschedule limits prevent avoidance. |
| Travel/check-in | Officer check-in requires GPS, timestamp and assignment match. |
| Location check | Address, signage, premises and nearby landmarks compared with submitted evidence. |
| Inventory check | Officer samples visible stock, supplier evidence and category-risk items. |
| Owner interview | Officer confirms identity/authority, operating model, fulfilment method and payout ownership. |
| Evidence capture | Photos/video/signature/checklist stored privately with hashes and upload status. |
| Report | Officer submits findings, score, discrepancies, recommendation and safety notes. |
| Admin review | Required for high-risk, regulated, adverse or random QA cases. |
| Outcome | Approved Level 4, rejected, request more info, re-inspection, investigation or suspension. |

## 8. Verification officer app

The officer app is an operations tool, not a marketplace app. It must work in low-connectivity field conditions while protecting sensitive evidence.

| Screen | Purpose and requirements |
|---|---|
| Dashboard | Today visits, pending uploads, route summary, SLA alerts, daily stats, offline sync status. |
| Assigned visits | Queue by priority/time/location; shows masked seller contact and appointment state. |
| Visit detail | Business summary, risk flags permitted for officer, checklist, map, evidence requirements, safety instructions. |
| Maps/route planning | Route to appointment, offline map cache where available, no public exposure of sensitive seller data. |
| Appointment management | Confirm arrival window, reschedule with reason, no-show, seller unavailable, safety escalation. |
| Check-in | GPS/time/device integrity, QR code or seller code verification, selfie/identity step-up if required. |
| Inspection checklist | Structured criteria, required photos, conditional questions by category, blockers and notes. |
| Camera/video | In-app capture, compression, watermark metadata, scan queue, no gallery-only evidence for required fields unless policy allows. |
| Digital signatures | Seller/owner acknowledgement, officer attestation and refusal reason. |
| Evidence upload | Resumable encrypted upload, hash check, malware scan status, retry and pending queue. |
| Report submission | Completeness validation, risk score preview, officer recommendation, final attestation. |
| Daily statistics | Completed visits, pending uploads, SLA risk, QA feedback, rejection/rework rate. |

Offline mode allows assigned visit viewing, checklist completion and encrypted evidence queueing only after prior authenticated sync. It must not allow new assignment creation, approval decisions, seller status changes or publishing permissions offline.

## 9. Inspection checklist and scoring

| Criterion | Weight | Pass examples | Fail/red flag examples |
|---|---:|---|---|
| Identity matches applicant | 15 | Owner/authorized agent matches ID/application | Different person, refusal, forged authority |
| Business sign visible | 8 | Signboard/trading name plausible | No signage for claimed retail premises |
| Products available | 15 | Sample inventory present and matches category | Empty premises, unrelated goods |
| Business operating | 10 | Staff/process/fulfilment active | Dormant or staged location |
| Address correct | 10 | GPS/address/landmarks consistent | Wrong location or hidden entrance |
| Contact works | 5 | Business phone/email reachable | Number disconnected or unrelated |
| Owner present/authorized | 8 | Owner or authorized manager confirms | No authority evidence |
| Inventory quality | 8 | Goods appear genuine/handled safely | Counterfeit/safety concerns |
| Safety/compliance | 8 | No critical safety/legal issue | Unsafe site, regulated goods without license |
| Suspicious behavior | 13 | Cooperative, consistent answers | Coaching, bribery attempt, evasion, hostility |

Score bands: 85-100 approve Level 4 if no critical blocker; 70-84 admin review; 50-69 request more information or re-inspection; below 50 reject or investigate. Critical blockers override numeric score.

## 10. AI fraud analysis

The AI/rules engine produces recommendations with reasons, confidence and evidence references.

| Fraud type | Signals |
|---|---|
| Fake documents | OCR mismatch, altered pixels, template anomalies, reused hash, inconsistent registry fields. |
| Duplicate businesses | Same owner, phone, payout, address, device, registration number or logo across unrelated profiles. |
| Duplicate IDs | Same ID used across multiple sellers without ownership relationship. |
| Duplicate GPS | Same coordinates used by many unrelated sellers; impossible distance from submitted address. |
| Image similarity | Perceptual hash match against prior uploads; stock/AI-generated image indicators. |
| Fake storefront | Signboard text mismatch, image manipulation, no inventory, repeated backgrounds. |
| High-risk patterns | New seller plus high-value category, unusual pricing, rapid draft changes, payout mismatch, complaint cluster. |
| Suspicious officer behavior | Excess approvals, repeated low-quality evidence, impossible visit timing, association with rejected sellers. |

Risk score inputs are versioned. Suggested bands: 0-29 low, 30-59 medium/manual review, 60-79 high/senior review, 80-100 fraud investigation. AI output must never be the only reason for adverse action; a human decision records final rationale.

## 11. Admin review and decisioning

Admin workflow:

1. Review application summary, required fields and timeline.
2. Review identity, liveness, business documents and payout evidence.
3. Review location proof, officer report and inspection evidence if present.
4. Review AI/risk analysis and prior associations.
5. Decide: approve, reject, request more information, request re-inspection, suspend/revoke, escalate to fraud.
6. Record reason, policy reference, evidence references and notification copy.
7. Emit event and update seller trust level/capabilities.

Decision rules:

| Decision | Rules |
|---|---|
| Approve Level 3 | Required business evidence complete, risk within approval threshold, no unresolved critical flags. |
| Approve Level 4 | Field visit complete, checklist pass, admin/QA requirements satisfied. |
| Reject | Evidence materially fails requirements; provide lawful reason and reapplication path. |
| Request info | Missing/unclear evidence that seller can reasonably correct within 14 days. |
| Re-inspection | Visit evidence incomplete, location changed, officer concern or QA failure. |
| Escalate FIU | Forgery, identity abuse, collusion, bribery, regulated-product risk or fraud pattern. |

Maker-checker is required for high-risk categories, staff override, revocation reversal, Level 5 exceptional grant/removal disputes and any action affecting payout eligibility.

## 12. Verification statuses

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> PendingDocuments
 PendingDocuments --> PendingReview
 PendingReview --> PendingInspection
 PendingInspection --> InspectionScheduled
 InspectionScheduled --> InspectionCompleted
 InspectionCompleted --> PendingReview
 PendingReview --> Approved
 PendingReview --> Rejected
 PendingReview --> UnderInvestigation
 UnderInvestigation --> Approved
 UnderInvestigation --> Rejected
 Approved --> Suspended
 Approved --> Expired
 Suspended --> Approved
 Suspended --> Revoked
 Expired --> PendingDocuments
 Rejected --> Draft
 Revoked --> [*]
```

Status meanings:

| Status | Meaning and transition rules |
|---|---|
| Draft | Seller can edit; not submitted; private only. |
| Pending Documents | Required evidence missing/invalid; seller action needed. |
| Pending Review | Submitted and awaiting automated/officer/admin review. |
| Pending Inspection | Inspection required but not scheduled. |
| Inspection Scheduled | Appointment confirmed or awaiting seller confirmation. |
| Inspection Completed | Officer report submitted; admin review pending if needed. |
| Under Investigation | Fraud/compliance review; publishing/payout changes may be restricted. |
| Approved | Level 3 or Level 4 active, depending on evidence. |
| Rejected | Application failed; reason and reapply window recorded. |
| Suspended | Temporary restriction due to risk, expiry, complaint or compliance issue. |
| Revoked | Verification removed for serious/material issue; reactivation requires senior approval. |
| Expired | Required document/inspection has lapsed; renewal required. |

## 13. Trust badges

| Badge | Qualification | Public display rule |
|---|---|---|
| Verified Identity | Level 2 identity/liveness complete | Internal or seller onboarding only; not a public selling badge. |
| Verified Business | Level 3 KYB approved | Public product/seller surfaces. |
| Verified Location | Location evidence approved | Public as area/location verified, not exact GPS. |
| Physically Verified | Level 4 on-site inspection approved | Public badge with verified date and explanation. |
| Trusted Merchant | Level 5 earned | Public premium badge while eligible. |
| Top Seller | High sales plus policy compliance | Public only if not overriding trust ranking. |
| Fast Delivery | Sustained delivery SLA performance | Public, calculated from completed orders. |
| Excellent Service | High rating/response/low complaint pattern | Public, with calculation explanation. |

Badges cannot be purchased. Sponsored placement must be labeled and cannot hide lower trust status.

## 14. Trust Passport

The Trust Passport is the public verification and performance record for every Level 3+ seller. It converts verification from a badge into a transparent evidence product.

Trust Passport contents:

| Section | Public fields | Source |
|---|---|---|
| Verification | Current level, date verified, verified since, last physical inspection, verification history, public timeline | Business/KYB and inspection records. |
| Performance | Total completed orders, Delivery Commitment Score, on-time delivery rate, average delivery time, late delivery percentage, cancellation rate, courier handoff time, packaging quality, reliability trend, response time, return rate, dispute rate, customer rating | Commerce, delivery, courier, disputes and reviews. |
| Trust | Trust Score, score tier, score drivers, active badges, renewal/expiry state | Trust score snapshots and badge assignments. |
| Protection | Escrow protection and future protected-merchant coverage when active | Finance/escrow and future insurance policy service. |
| Product-specific trust | Verified Product badge, AI authenticity score, warranty verification and Trust Insights for eligible listings | Catalog/product verification, AI, orders, delivery, returns and price aggregates. |

Public timeline events include Level 3 approval, Level 4 physical verification, re-verification, badge awards/removals, physical inspection renewal and public suspension/expiry where policy requires disclosure. Private evidence remains hidden: raw documents, exact private GPS, payout details, officer notes, internal risk model features, buyer identities and investigation details.

Trust Passport rules:

1. Only Level 3+ sellers have a public Trust Passport.
2. Metrics must include calculation period, last updated time and definition.
3. New sellers show "Performance data is still being established" instead of inflated defaults.
4. Negative public events must be policy-driven and legally reviewed where reputational harm is possible.
5. The passport is a derived read model and can be rebuilt from domain events.
6. Every metric source must be traceable to an authoritative domain.
7. A badge tap/click opens the relevant Trust Passport section.

Future program: **Trust Market Protected Merchant** is an insurance-backed trust tier for eligible sellers/products. It requires Level 5 status, excellent Trust Score, strong delivery performance, low dispute/return rates, compliance approval, active underwriting and defined coverage terms. It may be displayed only when coverage is active for the specific product/order. It supplements escrow; it never replaces escrow, dispute workflows, consumer rights or seller accountability.

## 15. Re-verification

| Trigger | Workflow |
|---|---|
| Annual verification | Notify 60/30/14/7 days; collect updated documents; review; suspend affected permissions if expired. |
| Triggered verification | Ownership, payout, category, location or high-risk profile change creates review case. |
| Random inspection | Risk-weighted sample; schedule field visit; QA and officer independence required. |
| Customer complaint | Complaint cluster or serious allegation opens investigation; may freeze publishing/level benefits. |
| High-risk inspection | Regulated/high-value/category anomaly requires senior review and possible Level 4 validation. |
| Document expiry | Renewal case with expiry countdown; old document retained. |
| Business relocation | New location evidence required; physical badge suspended until revalidated where applicable. |

Re-verification must not interrupt existing buyer obligations; orders already accepted must be fulfilled or resolved under support/dispute policy.

## 16. Customer trust experience

Customers should see enough to evaluate trust without exposing private documents or exact sensitive data.

Public:

- Current seller trust level and plain-language meaning.
- Trust Passport summary and link from every badge/score/trust panel.
- Verification timeline: identity/business/location/physical verification dates where applicable.
- Verified since year.
- Approximate store area or seller-chosen public storefront address.
- Trust Score, score band, last updated and component explanation.
- Successful deliveries, Delivery Commitment Score, on-time delivery, average delivery time, delivery performance trend and response rate.
- Return rate and total completed orders with calculation window.
- Complaint/dispute summary as aggregate indicators, not case details.
- Active badges and badge explanation.
- Future Protected Merchant coverage only when active and product/order-specific.
- Product-specific signals such as Verified Product, AI Authenticity Score, Warranty Verified and Trust Insights only when tied to the current listing/variant.

Private:

- National ID/passport, raw documents, KRA certificate images, exact GPS unless seller opts in, bank/payout evidence, officer notes, fraud signals, buyer/seller private contact data, investigation details, internal risk score features and staff names where disclosure creates safety risk.

## 17. Database design

| Entity | Key relationships and constraints |
|---|---|
| `business.businesses` | One primary owner; current trust level; status; unique registration/KRA where applicable. |
| `business.business_locations` | Many per business; type, GPS, address, verification status; exact coordinates restricted. |
| `business.verification_requests` | One active per business/type; status, SLA, risk tier, assigned reviewer. |
| `business.verification_documents` | Many per request/business; document type, version, hash, expiry, review state. |
| `business.inspection_visits` | Many per business; officer, appointment, check-in/out GPS, result. |
| `business.inspection_reports` | One or more versions per visit; score, checklist, recommendation, rationale. |
| `business.verification_officers` | Staff profile, territory, capacity, training, status, conflict flags. |
| `business.verification_evidence` | Photo/video/signature/object refs; hash, scan status, parent entity. |
| `business.trust_badges` | Badge catalog, qualification policy, active status. |
| `business.business_badges` | Active/expired/revoked badge assignments with evidence and effective dates. |
| `business.verification_history` | Append-only state/level changes with actor, reason, rule version. |
| `trust.trust_passports` | Current public read model per Level 3+ seller: level, metrics, badges, timeline summary, protection flags and last recalculated time. |
| `trust.trust_passport_history` | Versioned passport snapshots for audit, disputes and public-metric reconstruction. |
| `trust.delivery_commitment_scores` | Versioned seller delivery-performance snapshots: on-time delivery, average delivery time, late percentage, cancellation rate, courier handoff time, packaging quality, reliability trend, exclusions and calculation window. |
| `trust.protected_merchant_policies` | Future insurance-backed protection eligibility, coverage scope, policy reference, effective dates and status. |
| `trust.risk_scores` | Versioned risk outputs by subject and model/rule version. |

Indexes and constraints:

- Partial unique index for one active verification request per business and request type.
- `(status, sla_due_at)` for review queues.
- `(assigned_officer_id, scheduled_at)` for officer workload.
- `(business_id, changed_at DESC)` for history.
- Unique active badge per business/badge type.
- Unique active Trust Passport per Level 3+ business.
- Trust Passport snapshots append-only by business/version/time.
- Protected Merchant coverage must reference active underwriter/policy and qualifying business/product/order scope.
- Hash indexes for duplicate document/evidence detection.
- Geospatial index for location review and officer assignment, with restricted access.
- Append-only constraints on history, reports and evidence metadata.

Audit is mandatory for document view, evidence download, assignment, decision, override, badge grant/revoke, Trust Passport recalculation, protected-merchant grant/revoke, level change, payout-detail review and status transition.

## 18. API design

All endpoints are versioned, authenticated where required, idempotent for mutations and return correlation IDs. Sensitive errors are generic externally and specific in audit/support tools.

### Seller onboarding

`GET /v1/seller-verification/progress`

Response:

```json
{
  "trustLevel": 2,
  "status": "draft",
  "completionPercent": 64,
  "missing": ["business_registration_certificate", "business_location_photos"],
  "capabilities": ["business_profile.write", "product_draft.write"]
}
```

`PATCH /v1/seller-verification/business-profile`

Body includes legal name, trading name, category, type, registration number, KRA PIN, description, hours, contacts, website, social links, employees, payout reference and media references. Requires Level 2 seller. Validates field formats, category rules, duplicate identity/business and payout ownership state.

### Document upload

`POST /v1/seller-verification/documents/upload-url`

Returns scoped upload URL and required metadata. Requires document type, MIME, size, checksum and verification request context. Errors: unsupported type, too large, missing permission, duplicate pending document.

`POST /v1/seller-verification/documents/{documentId}/submit`

Marks upload ready for scan/review. Requires checksum match and malware scan result or queued scan.

### Verification request

`POST /v1/seller-verification/requests`

Creates/submits verification request. Requires complete profile, required documents, location and payout evidence. Returns request ID, status, SLA and next actions.

`POST /v1/seller-verification/requests/{id}/submit-info`

Seller responds to request-more-info with fields/documents.

### Appointments and officer assignment

`POST /v1/admin/verification/requests/{id}/assign-officer`

Admin/system assigns eligible officer. Requires operations/admin permission. Validates conflict, capacity, territory and training.

`POST /v1/seller-verification/inspections/{visitId}/appointment`

Seller confirms/reschedules appointment. Enforces reschedule limits and reason codes.

### Officer inspection

`GET /v1/officer/visits`

Lists assigned visits with minimal seller data.

`POST /v1/officer/visits/{visitId}/check-in`

Requires officer role, assignment, GPS, timestamp, device integrity and optional QR/seller code.

`POST /v1/officer/visits/{visitId}/report`

Submits checklist, evidence IDs, score, findings, recommendation and attestation. Rejects incomplete required evidence.

### Admin decision

`POST /v1/admin/verification/requests/{id}/decision`

Body:

```json
{
  "decision": "approve_level_3",
  "reasonCode": "evidence_complete_low_risk",
  "policyVersion": "verification-policy-2026.07",
  "notes": "Reviewed registry, location and payout evidence.",
  "evidenceIds": ["ev_123", "doc_456"]
}
```

Allowed decisions: approve Level 3, approve Level 4, reject, request information, request re-inspection, suspend, revoke, escalate fraud. Requires maker-checker for configured decisions.

### Trust Passport, badge and trust profile

`GET /v1/sellers/{sellerId}/trust-passport`

Public response:

```json
{
  "sellerId": "seller_123",
  "trustLevel": 4,
  "trustLevelLabel": "Physically Verified Business",
  "dateVerified": "2026-07-30",
  "lastPhysicalInspection": "2026-07-30",
  "businessAgeOnPlatformDays": 220,
  "completedOrders": 12483,
  "deliveryCommitmentScore": {
    "value": 99.3,
    "label": "Excellent",
    "periodDays": 180,
    "averageDeliveryDays": 1.8,
    "lateDeliveryRate": 0.7,
    "cancelledOrderRate": 0.3,
    "courierHandoffMedianHours": 4.2,
    "packagingQualityRating": 4.8,
    "trend": "stable"
  },
  "deliverySuccessRate": { "value": 98.2, "periodDays": 180 },
  "disputeRate": { "value": 0.4, "periodDays": 180 },
  "returnRate": { "value": 1.8, "periodDays": 180 },
  "customerRating": { "value": 4.8, "count": 2190 },
  "trustScore": { "value": 94, "tier": "Excellent", "lastUpdated": "2026-07-30T08:00:00Z" },
  "responseTime": { "medianMinutes": 18, "periodDays": 90 },
  "activeBadges": ["Verified Business", "Physically Verified", "Fast Delivery"],
  "timeline": [
    { "date": "2026-01-14", "label": "Business verified" },
    { "date": "2026-07-30", "label": "Physical inspection completed" }
  ],
  "protectedMerchant": {
    "active": false,
    "message": "Protected Merchant coverage is not active for this seller."
  }
}
```

Excludes private documents, exact private GPS, payout, officer notes, fraud details and buyer identities. Returns `404` or restricted profile for Level 0-2/non-public sellers.

`GET /v1/sellers/{sellerId}/trust-profile`

Public response includes level, public badges, verified since, approximate location, Trust Score summary and performance aggregates. It is a compact version of the Trust Passport and excludes private documents, exact GPS, payout, officer notes and fraud details.

`GET /v1/sellers/{sellerId}/badges`

Returns active public badges and explanations.

## 19. Notifications

| Event | Channels | Strategy |
|---|---|---|
| Verification submitted | Push, in-app, email | Confirm receipt, SLA and next step. |
| Appointment scheduled | Push, SMS, in-app, email | Include time window, preparation checklist and reschedule link. |
| Officer assigned | In-app/admin/officer push | Officer receives visit details; seller sees appointment, not officer private data. |
| Reminder | Push, SMS | 24h and 2h before inspection; document expiry reminders at policy intervals. |
| Inspection completed | Push, in-app | Explain review pending, no immediate promise of approval. |
| More information requested | Push, SMS, email, in-app | List required corrections and deadline. |
| Approved | Push, email, in-app | Show new level, capabilities and badge meaning. |
| Rejected | Email, in-app, optional SMS | Lawful reason, appeal/reapply path and support route. |
| Re-verification due | Push, SMS, email, in-app | Countdown and consequences of expiry. |
| Trust Passport updated | In-app, optional email | Notify seller when public passport metrics/badges materially change. |
| Protected Merchant status changed | Push, email, in-app | Future program only; explain eligibility, coverage status and appeal/support path. |

SMS is short and action-oriented; email contains detail; push drives app return; in-app is the system of record for user-facing status history. No notification includes raw ID, payout, full document numbers or fraud-sensitive rationale.

## 20. Security model

| Control | Requirement |
|---|---|
| Authorization | Role + object ownership + trust level + capability flag checked on every command. |
| MFA/step-up | Required for officers/admins and seller payout/contact changes. |
| Evidence security | Private encrypted object storage, scoped upload/download URLs, malware scan, hash, watermark metadata. |
| Data minimization | Public trust profile is a derived projection; raw evidence remains private. |
| Passport privacy | Trust Passport exposes only approved public metrics and aggregated history; raw evidence and fraud features stay private. |
| Audit | Immutable audit for every sensitive read/write/decision. |
| Anti-collusion | Officer conflict checks, route/time plausibility, QA sampling, workload limits and anomaly detection. |
| Privacy | Purpose-specific consent for GPS, liveness, documents and field visit. |
| Incident response | Fraud/security/legal escalation paths for forged docs, bribery, staff abuse and data exposure. |

## 21. Operational procedures

Daily operations:

- Review pending SLA queues and high-risk cases.
- Monitor officer workload, missed appointments, pending uploads and QA failures.
- Review AI high-risk queue and duplicate identity/business alerts.
- Sample at least 10% of approvals for quality review.
- Produce daily dashboard: submitted, approved, rejected, info requested, inspection scheduled/completed, Level 2-to-Level 3 conversion, false approval indicators and backlog age.
- Monitor Trust Passport metric freshness and investigate stale/incorrect public passport data.

Escalation:

- Forgery or identity abuse goes to Fraud Investigation Unit.
- Regulated category uncertainty goes to Compliance/Legal.
- Staff/officer misconduct goes to Security/People/Legal.
- System outage affecting submissions, uploads or decisions becomes an incident with status page/internal comms.

## 22. Testing strategy

| Test type | Coverage |
|---|---|
| Unit | Field validators, status transitions, level/capability policy, score bands, document expiry, badge rules. |
| Passport | Metric aggregation, privacy redaction, stale data handling, badge links, timeline reconstruction. |
| Integration | Upload URL flow, scan callbacks, request submission, officer assignment, decision events, notifications. |
| Security | IDOR, privilege escalation, token/session misuse, evidence URL leakage, audit completeness, PII redaction. |
| Offline | Officer checklist/evidence queue, retry, conflict, expired session, partial upload recovery. |
| GPS spoofing | Emulator/root, impossible movement, duplicate GPS, provider confidence, check-in mismatch. |
| Image upload | MIME spoof, oversized files, malware, duplicate/perceptual hash, interrupted upload, metadata stripping. |
| Fraud simulation | Fake documents, duplicate IDs, duplicate businesses, stock images, staged storefront, officer collusion. |
| End-to-end | Level 1 to Level 5 progression, rejection/reapply, request-info, re-inspection, expiry/renewal, suspension/revocation. |

Acceptance criteria:

1. Level 2 seller can save drafts but cannot publish or receive orders.
2. Level 3 approval emits events and enables category-scoped publishing.
3. Level 4 badge cannot be granted without completed inspection evidence.
4. Level 5 cannot be granted when dispute/compliance thresholds fail.
5. Expired required documents restrict publishing and payout changes.
6. Every decision has actor, reason, policy version, evidence and audit record.
7. Duplicate/spoofed evidence routes to manual or fraud review.
8. Public trust profile exposes only approved, non-sensitive facts.
9. Trust Passport metrics are traceable, timestamped and privacy-safe.
10. Protected Merchant messaging is absent unless active coverage exists.

## 23. Implementation roadmap

| Phase | Outcome |
|---|---|
| 1. Domain contracts | Finalize level model, statuses, events, APIs, capability flags and audit requirements. |
| 2. Data foundation | Create verification, document, location, evidence, inspection, badge and history tables. |
| 3. Seller onboarding | Build Level 1/2/3 guided flow, drafts, uploads, progress tracking and validation. |
| 4. Admin review | Build review queues, decisions, request-info, rejection, approval and event emission. |
| 5. Officer app | Build assigned visits, offline checklist, camera/GPS evidence, report submission and sync. |
| 6. AI/rules | Implement deterministic duplicate/risk rules first, then model-backed image/document analysis. |
| 7. Trust Passport and public trust profile | Build badges, timeline, Trust Passport read model, Trust Evidence panel data and privacy-safe seller profile APIs. |
| 8. Re-verification | Implement expiry, renewal, triggered inspections, random QA and downgrade workflows. |
| 9. Future Protected Merchant program | Define insurer/underwriter integration, coverage rules, claims process, eligibility and public display controls. |
| 10. Hardening | Security testing, fraud simulation, load tests, operational runbooks and staged rollout. |

Do not begin code generation for a phase until its API contract, database migration, authorization tests, audit expectations and rollback plan are accepted.
