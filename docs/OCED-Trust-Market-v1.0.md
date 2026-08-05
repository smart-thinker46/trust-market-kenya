# Trust Market — Operations Command Center Engineering Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 31 July 2026 |
| Classification | Internal — Confidential |
| Related docs | PRD, SRS, SAD, DDD, TSED, EFSED, OLED, SBVED, CED |

## 1. Purpose and operating philosophy

The Operations Command Center (OCC) is the governed internal platform for running Trust Market safely: visibility over marketplace health, work queues for authorised teams, evidence-led decisions, reporting, incident response and audit. It is not a back door into domain data or a generic administrator console.

Principles:

1. **Operational transparency.** Dashboards expose current definitions, calculation windows, freshness, source domain and drill-down path; they never hide uncertainty behind a single green number.
2. **Least privilege and need to know.** Roles receive the smallest permitted data/action set. Sensitive PII, evidence and finance data use purpose-based access and masking.
3. **Separation of duties.** An initiator cannot approve their own high-risk financial adjustment, enforcement outcome, role grant, policy change or production break-glass action.
4. **Authoritative domains remain authoritative.** OCC issues commands to Finance, Trust, Support, Business, Commerce or Identity; it never writes ledger, order, score, KYB or case tables directly.
5. **Auditable decisions.** Every action has actor, reason, source state/version, target, result, approval chain, correlation ID and immutable audit event.
6. **Data-informed, not dashboard-driven harm.** Metrics and risk scores prioritise work; adverse outcomes require applicable policy, evidence and authorised review.
7. **Safe incident response.** Emergency access is time-bound, recorded, alerting-enabled and retrospectively reviewed.

## 2. Architecture and control boundaries

```mermaid
flowchart LR
 Staff[Authorised staff browser] --> SSO[Admin IAM, MFA & device policy]
 SSO --> OCC[Operations Command Center]
 OCC --> Policy[RBAC / ABAC / approval workflow]
 OCC --> Read[Read-model APIs & analytics warehouse]
 OCC --> Cmd[Audited command gateway]
 Read --> Domains[Commerce • Finance • Trust • Support • Business • Identity]
 Cmd --> Domains
 Domains --> Outbox[Outbox / event stream]
 Outbox --> Proj[Operational projections / metrics]
 OCC --> Audit[Immutable audit store]
 OCC --> Incident[Incident & runbook service]
```

OCC read models may be eventually consistent and visibly state `asOf`, lag and source. The owning domain’s detail view is used for actionable decisions. Commands require re-authentication/MFA according to sensitivity, server-side authorisation, idempotency, reason and policy version; high-risk commands create an approval request rather than execute immediately.

## 3. Roles, permissions and emergency access

| Role | Primary modules | May do | May not do |
|---|---|---|---|
| Super Administrator | role/policy administration | manage delegated admin roles, approve exceptional access | direct finance movement; self-approve grants; routine case decisions. |
| Operations Manager | global/order/seller operations | assign queues, approve routine operations policy actions | approve own high-risk action or ledger correction. |
| Customer Support Manager | support/quality | manage agents, SLA, QA and non-financial escalation | view unscoped KYB/finance details; resolve own escalated case. |
| Verification Manager | KYB/inspection | assign/review verification; approve under policy | access full ledger; approve own re-verification exception. |
| Finance Officer | finance/reconciliation | review ledger, reconciliation, initiate eligible refunds/payout review | self-approve threshold-controlled action; change Trust/KYB outcomes. |
| Fraud Investigator | fraud/T&S | investigate signals, impose permitted temporary controls, recommend action | move funds; permanently suspend without approval. |
| Content Moderator | content queues | approve/remove/redact listings/reviews/media under policy | inspect unrelated financial/KYB data or final fraud action. |
| Data Analyst | reporting/analytics | approved aggregate reports and exports | raw evidence/PII, live operational commands or identity decisions. |
| System Administrator | health/configuration | deploy/configure approved infrastructure, view health | read customer content/ledger by default or self-approve production change. |

All roles are composable only where conflict-of-interest rules allow it. Staff use named accounts, phishing-resistant MFA, managed-device/session constraints for privileged operations, and periodic access recertification. Break-glass access requires incident ID, reason, short expiry, elevated approval where possible, enhanced recording and post-use review within one business day. It cannot bypass immutable ledger controls or erase audit history.

## 4. Dashboards and operational workspaces

### 4.1 Global executive dashboard

| Area | Metrics | Drill-down / action boundary |
|---|---|---|
| Growth | total/active/new users; verified businesses | cohort/location/time definitions; no individual PII without scope. |
| Commerce | orders today, conversion, completion/cancellation, delayed/returned/exchanged orders | order operations; order state remains Commerce-owned. |
| Finance | escrow liability, payment success, settlements, fees/revenue, refunds, reconciliation variance | Finance Center; amounts are ledger-derived, never mutable widgets. |
| Trust & safety | score/verification distribution, disputes, fraud alerts, moderation backlog | T&S queues; no raw risk details on executive view. |
| Support | ticket volume, SLA, CSAT, reopen, assistant handoff | Support operations; sampled quality only with authority. |
| Platform | availability, latency, error rate, queue age, notification delivery | System health/runbooks; no customer action from health tile. |

Every tile names numerator, denominator, timezone, date range, exclusions, source and freshness. Users can filter only authorised scopes; exports retain the same row/column rules.

#### Marketplace Health Score

The **Marketplace Health Score (MHS)** is an explainable 0–100 executive indicator, not a financial, safety or enforcement decision. It summarises operational health and directs drill-down; each component remains visible and authoritative in its owning domain.

```
MHS = 22C + 18D + 18E + 14S + 12F + 10U + 6L
```

| Component | Weight | Definition / guardrail |
|---|---:|---|
| C — order completion | 22 | completed eligible orders ÷ eligible orders; excludes still-open orders and policy-approved cancellations. |
| D — on-time delivery | 18 | deliveries meeting Smart Delivery Promise after valid pause/force-majeure rules. |
| E — escrow release success | 18 | eligible releases/refunds settled and reconciled correctly; any material unreconciled variance caps score status. |
| S — customer satisfaction | 14 | integrity-filtered post-resolution/order satisfaction with sample coverage; not raw stars alone. |
| F — fraud trend | 12 | confirmed-fraud rate, prevented-loss trend and false-positive safeguards, cohort-normalised. |
| U — platform uptime | 10 | user-impacting SLO availability, excluding planned approved maintenance only when disclosed. |
| L — support SLA compliance | 6 | priority-weighted acknowledgement/update/resolution SLA performance. |

Components normalise against approved targets and carry coverage/confidence; missing or stale critical data yields `insufficient`/`degraded` rather than a fabricated score. Display shows current score, status band, week-over-week change, calculation/version, `asOf`, coverage and the largest positive/negative drivers. A material ledger reconciliation failure, security incident, or critical safety event raises a prominent exception banner and prevents an “Excellent” status regardless of the arithmetic score. Historical scores are immutable snapshots; target/weight changes require metric-definition versioning and executive/Finance/T&S approval.

### 4.2 Domain workspaces

**User & seller management:** authorised search by stable ID, masked phone/email, business/order/case reference; profile, trust level, device/login history, warnings, policy action, audit and re-verification scheduling. Search is rate-limited, purpose-logged and returns minimal data by default. Suspend/restore/ban actions go through T&S/Identity policy and cannot be applied from a search result without evidence, reason and required approval.

**Order operations:** live order queue, delivery-risk/delay queue, cancellation/return/exchange queue, escrow state projection, courier tracking/POD, package-seal status and authoritative order timeline. Staff can assign or escalate work but cannot rewrite order history or release escrow from this workspace.

**Finance Center:** escrow and settlement aging, ledger explorer, reconciliations, payment/refund/payout exception queues, fee/commission/tax reports and revenue analytics. Ledger explorer is read-only; a financial command displays balanced posting preview, authority, threshold, source case/order and approval state. Unknown/reconciliation-mismatched funds block payout/refund release actions.

**Fraud Center:** high-risk accounts, duplicate identity/business links, velocity/payment/GPS/document anomalies, review manipulation and active investigations. It presents signal provenance, confidence, rule/model version, evidence links, outcome and false-positive feedback—not secret detection thresholds. Investigators triage → preserve evidence → apply reversible control where authorised → investigate → recommend → independent decision → outcome/label.

#### Fraud Investigation Workspace

Each investigation has one authorised, case-scoped workspace rather than a collection of unrelated searches. It provides a chronological, source-linked view of user and business profile; associated businesses/owners; managed devices and login history; orders/shipments; payment attempts and ledger/escrow projections; reviews; complaints/disputes; moderation actions; and AI risk summary. Where case policy, purpose and role allow, it also offers protected message and attachment access with all views logged. It includes investigator notes, evidence, controls, assignments, deadlines, linked cases and final decision/approval history.

The workspace is a composed read model. It labels each fact’s source, time, freshness and access classification, preserves original source records, and does not permit editing a source domain’s history. AI risk summaries distinguish verified facts, allegations, signals and uncertainty; cite source records; and never recommend a final enforcement or financial outcome. Every investigation step follows: create/triage → scope and preserve → collect/corroborate → apply permitted reversible control → findings/recommendation → independent decision → notify/appeal where appropriate → outcome/feedback. Cross-case linking and bulk graph views require additional investigator authority, a recorded purpose and periodic access review.

#### Live Operations Map

The Live Operations Map is a role-scoped operational layer, not a consumer map or employee-surveillance tool. It shows aggregates and authorised operational entities: verified-business presence, active assigned courier coverage, orders in transit, verification visits, delivery-delay clusters, support-demand hotspots and risk-region indicators derived from approved platform data. It supports region/time/category filters, incident overlays, queue drill-down and safe actions such as assign/escalate a delivery, schedule a verification visit or open an incident.

Exact current courier location is visible only to authorised logistics staff for an active assignment and only while operationally necessary. Executives and general operations see coarsened region/zone aggregates. Buyer addresses, seller private addresses, home locations, raw GPS trails, individual risk scores, and sensitive/low-volume hotspots are never displayed. High-risk regions use minimum-count thresholds, time aggregation, suppression/noise and an explanation of what the signal means; they must not be used as a proxy for protected characteristics or create automatic adverse action. Map tiles show last location/update time, confidence and provider status; stale/no-signal data is marked, never inferred.

**Content Moderation:** separate queues for listings, reviews, images, video, documents, seller responses, knowledge-base content and reports. Queue priority considers safety, reach, repeat abuse and time sensitivity. Decisions are publish, redact, remove, restrict, escalate or restore, each with policy version/reason; reviewer cannot alter original evidence or self-review assigned content.

**Support Operations:** ticket volume, priority/SLA queues, agent workload, escalation, CSAT/reopen, authorised conversation history, AI case summary with citations, QA sampling and knowledge-base gaps. Agent and manager views never expose private risk features, staff notes outside scope or decision authority they do not hold.

The read-only AI Operations Assistant is available inside authorised OCC workspaces. It composes only approved metric/query templates under the caller’s existing scope, shows sources/as-of/filter logic, and logs each request/result. It cannot execute operational commands or turn natural-language access into broader data access.

## 5. Analytics and reporting

The operational warehouse/projection layer is derived from domain events and reconciled against authoritative databases for finance/trust reporting. It supports customer/seller growth, revenue, conversion funnel, order completion, delivery performance, refund/return/complaint/dispute trends, Trust Score/rating trends, retention and lifetime-value reports. Finance reports reconcile to ledger totals before distribution; counts explicitly state late-event/reversal handling.

| Report | Cadence | Owner / control |
|---|---|---|
| Daily operations | daily | Operations; queue/SLA/exception and platform-health review. |
| Weekly executive | weekly | Operations/Finance/T&S; trend, risk, action owners. |
| Monthly finance | monthly | Finance; reconciled ledger, revenue, fees, refunds, taxes. |
| Quarterly trust | quarterly | T&S; fraud, appeals, score/badge quality, fairness/false positives. |
| Annual business | annual | Leadership/Finance; governed aggregate statements. |
| Custom/scheduled | approved schedule | data classification, recipient, expiry, export audit and revocation. |

Exports use least data, watermark/classification, encryption, expiry, recipient allow-list and immutable export audit. Raw PII/evidence exports require a documented purpose and enhanced approval. No dashboard query may become an ungoverned bulk-download tool.

## 6. Audit, approval and incident management

### 6.1 Audit contract

Each audit event records: immutable ID/time, actor and effective role, action, target type/ID, purpose/reason, request/correlation/session/device and IP reference where lawful, source version/previous/new value (redacted or hashed where sensitive), policy/rule version, result/error, approval request/chain and linked incident/case. Audit logs are append-only, access-restricted, integrity-monitored, time-partitioned and retained by the stricter of legal, finance, security or case-hold requirements. No administrative user may edit/delete them.

High-risk workflow: initiate with evidence/reason → validate state/policy → independent approver receives immutable diff/posting preview → approve/reject/expire → owning domain executes idempotently → audit result and notifications → periodic sample review. Maker-checker is mandatory for manual financial adjustments/refunds above threshold, payout destination changes, permanent suspension, role grants, high-impact policy/configuration and emergency access where an approver is available.

### 6.2 Incident workflow

```mermaid
stateDiagram-v2
 [*] --> Reported
 Reported --> Triaged
 Triaged --> Investigating
 Investigating --> Mitigating
 Mitigating --> Resolved
 Resolved --> PostIncidentReview
 PostIncidentReview --> Closed
 Triaged --> FalsePositive
```

Severity is impact/urgency based: **SEV1** safety, material financial integrity, security breach or major outage; **SEV2** serious feature/domain degradation or high-risk fraud campaign; **SEV3** contained operational degradation; **SEV4** minor issue/request. Incident creation assigns commander, technical/domain owner, communications owner and scribe; mitigation actions are separately audited. Closure requires customer/regulatory notification assessment, evidence preservation, recovery verification and a post-incident review with timeline, root/contributing causes, actions, owners and due dates. PIRs focus on system improvement, not blame.

## 7. Data model and API contracts

| Entity | Constraints / purpose |
|---|---|
| `iam.admin_assignments`, `iam.admin_role_grants`, `iam.admin_access_reviews` | named staff/role/scope/effective window, approver and recertification; cannot self-approve. |
| `ops.dashboard_definitions`, `dashboard_widgets`, `metric_definitions`, `metric_snapshots` | versioned authorised dashboards; metric source/formula/freshness/classification; snapshots are derived. |
| `ops.marketplace_health_snapshots`, `marketplace_health_component_snapshots` | versioned 0–100 MHS, component/coverage/driver/exception snapshots and calculation timestamp. | derived-only; explicit metric/policy version and `as_of`; stale/insufficient state required; append-only history. |
| `ops.saved_reports`, `report_schedules`, `report_runs`, `export_requests` | query template/scope/recipient/expiry/result and approval/audit; sensitive exports gated. |
| `ops.approval_requests`, `approval_steps`, `operational_commands` | maker-checker request, immutable command payload hash, status, domain result/idempotency reference. |
| `ops.incidents`, `incident_updates`, `incident_actions`, `post_incident_reviews` | severity/owner/timeline/mitigation/PIR action tracking. |
| `trust.investigation_workspaces`, `investigation_links`, `investigation_notes`, `investigation_access_log` | case-scoped fraud workspace projection, source links, immutable notes/findings and every sensitive view/export. | investigator role/purpose/case membership checks; source facts remain owned by their domain; final decision links required. |
| `ops.map_layers`, `map_region_snapshots`, `map_access_log` | versioned authorised layer definition, privacy-reduced regional operational snapshot and sensitive-map access trail. | role/layer/region/time access policy; minimum aggregation threshold/suppression; exact live location only for active authorised assignment. |
| `audit.admin_events`, `audit.export_events`, `audit.system_events` | immutable privileged-action, data-export and system-health audit streams; monthly partition/index by actor/target/time. |
| `ops.operational_metrics`, `system_health_snapshots` | time-series API/database/queue/storage/worker/notification metrics and status; short-retention raw, longer aggregate. |

Representative APIs use staff authentication, scope checks, correlation ID and explicit reason. Mutating routes require idempotency key and applicable approval request.

| Endpoint | Contract |
|---|---|
| `POST /v1/admin/session` | MFA/device-bound login → scoped session; every privileged role activation audited. |
| `GET /v1/admin/dashboards/{id}` | → definition, authorised metrics, `asOf`, source/freshness and drill-down links. |
| `GET /v1/admin/marketplace-health` | → `{score,status,components,coverage,drivers,exceptions,asOf,metricVersion}`; derived executive projection only. |
| `GET /v1/admin/users?query=` | scoped/masked search → minimal records; purpose/access logged. |
| `POST /v1/admin/sellers/{id}/verification-decisions` | `{decision,reason,evidenceRefs}` → command/approval state; Business module owns result. |
| `POST /v1/admin/fraud-cases/{id}/reviews` | `{finding,recommendedAction,reason}` → decision/review workflow, not direct fund movement. |
| `GET /v1/admin/fraud-cases/{id}/workspace` | case-authorised source-linked profile/order/payment/risk/evidence projection; each sensitive access logged. |
| `GET /v1/admin/operations-map` | role-scoped `{layers,regions,asOf,privacyMode}`; exact courier location requires active assignment scope. |
| `POST /v1/admin/approval-requests/{id}/decisions` | `{decision,reason}` → approval result; rejects self-approval/conflict. |
| `GET /v1/admin/audit-events` | authorised filtered/paginated immutable event projection. |
| `POST /v1/admin/reports` | `{reportId,parameters,format}` → gated asynchronous run/export link. |
| `GET /v1/admin/system-health` | component status, SLO, lag and active incident links; no secrets. |

## 8. System health and operational resilience

OCC combines API/database/replication, queue/DLQ, worker/background job, storage/media scan, cache, notification-provider, CPU/memory/disk, latency/error and domain-specific financial reconciliation/courier callback health. Health state distinguishes `healthy`, `degraded`, `critical`, `unknown` and source freshness. A green UI cannot override ledger inconsistency, missed backup, security-control failure or unprocessed critical queue.

Alert routing has severity, owner, runbook, correlation/dashboard links and escalation timeline. OCC remains read-only/degraded if an analytics projection fails; authoritative domain APIs and audited commands retain independent failure modes. Disaster recovery exercises validate restore, audit continuity, notification suppression/fallback, finance reconciliation and privileged-access recovery.

## 9. Testing and implementation roadmap

Required tests: role/scope/segregation and break-glass tests; API/command approval/idempotency tests; audit append-only/integrity/retention tests; analytics formula/late-event/reconciliation tests; dashboard/export authorization and PII leakage tests; finance posting-preview/reconciliation tests; workload/load/latency and queue failure tests; security tests for session fixation, IDOR, privilege escalation, injection and secret exposure; accessibility tests for keyboard/screen-reader/data visualisations; and incident tabletop/restore drills.

| Phase | Deliverable | Exit criteria |
|---|---|---|
| 1 | Admin IAM, immutable audit, global health/queue dashboard, core support/KYB/order queues | role/approval/audit and authoritative-source acceptance tests pass. |
| 2 | Finance/Fraud/Moderation centers, saved reports, approval workflows | maker-checker, reconciliation, export and evidence-access drills pass. |
| 3 | Warehouse metrics, executive dashboards, scheduled reports, incident module | metric definitions/reconciliation and SEV exercise pass. |
| 4 | Advanced forecasting/AI assistance | shadow evaluation, decision governance, rollback and fairness controls approved. |

## 10. Non-negotiable invariants

1. OCC dashboards and exports are derived views; they do not become financial, order, verification or trust truth.
2. Every privileged action is attributable, reasoned, immutable and queryable by authorised audit staff.
3. No role may self-approve a high-risk command or grant itself greater privilege.
4. Finance remains the sole authority for journal, refund, release, payout and reconciliation decisions.
5. An alert, score, dashboard metric or AI recommendation alone cannot create a final adverse outcome.
6. Every export observes its data classification, scope, expiry and access audit.
7. Emergency access expires automatically and is reviewed; audit history is never disabled during an incident.
