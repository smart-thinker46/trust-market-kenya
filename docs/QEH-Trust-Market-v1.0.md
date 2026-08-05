# Trust Market — Quality Engineering Handbook

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 31 July 2026 |
| Classification | Internal — Confidential |
| Related docs | PRD, SRS, SAD, DDD, EFSED, OLED, TSED, CED, PEH, AIEH |

## 1. Quality philosophy and release confidence

Quality is designed into requirements, architecture, code, operations and release decisions. It is a shared engineering responsibility, with Quality Engineering providing standards, automation, risk evidence and independent challenge. Every functional requirement has acceptance criteria and tests; every sensitive state transition has invariant/negative/retry tests; every release has recorded evidence proportional to its risk.

Shift left through threat/model/data review before implementation, testable acceptance criteria, code review and automated checks; shift right through telemetry, canaries, synthetic probes, incident learning and escaped-defect analysis. The test pyramid favours fast deterministic unit/component/contract tests, fewer real-service integration tests, and a small stable set of critical end-to-end journeys. Coverage is a signal, not proof: high-risk code requires behaviour, mutation/boundary and failure-path confidence.

Definition of Done: reviewed/traceable requirement; unit/component tests; appropriate integration/contract/e2e coverage; secure/error/accessibility behaviour; observability/audit; data migration/rollback considerations; localisation; documentation/runbook where operational; and passing required pipeline/release gates. No known critical financial, security, privacy, data-loss, access-control or safety defect may ship without a formally approved risk decision and mitigation.

## 2. Test architecture and scope

```mermaid
flowchart TB
 U[Unit & component\nfast, many] --> I[Integration & contract\nreal dependencies]
 I --> S[System/API\nowned environments]
 S --> E[Critical E2E\nsmall, stable journeys]
 E --> R[Staging release, performance, security, accessibility, DR]
 R --> P[Canary/synthetic production verification]
```

| Level | Purpose / release expectation |
|---|---|
| Unit/component | pure business rules, validation, state guards, serialisation, UI states, error/boundary paths; required per change. |
| Integration | real PostgreSQL/Redis/object-storage adapters or approved equivalents; transactions, jobs, outbox and provider sandbox behaviour. |
| API/contract | OpenAPI/consumer/provider compatibility, auth/object scope, idempotency, error/version/pagination/filter/sort/rate-limit semantics. |
| System/E2E | role journeys across deployed services; critical paths block release, broad regression runs nightly/RC. |
| Non-functional | performance, security, accessibility, compatibility, resilience/DR, observability and AI evaluation gates. |

Tests use behaviour-oriented names (`given_held_escrow_when_duplicate_callback_then_one_balanced_posting`), arrange/act/assert structure, deterministic clocks/IDs, dependency injection and explicit fakes for remote failures. Mocks do not replace real integration coverage for money, database constraints, queues, storage, auth or provider adapters.

## 3. Trust-critical test charter

| Domain | Must prove |
|---|---|
| Identity/access | OTP/session rotation, MFA/step-up, object/role/tenant checks, revocation, anti-enumeration and no privilege escalation. |
| KYB/verification | progressive-level gates, expiry/re-verification, evidence access, officer segregation and immutable decision trail. |
| Catalog/inventory | publish eligibility/moderation, stock reservation/concurrency, price snapshot and product-verification revocation. |
| Orders/delivery | authoritative transitions, courier scope, POD/seal integrity, commitment pauses, return/exchange and offline retry policy. |
| Payments/escrow | signed callback/idempotency, balanced immutable journal, duplicate/out-of-order callbacks, freeze/release/refund/payout authority, reconciliation and provider ambiguity. |
| Trust/T&S | verified-review rule, score/rating separation, timeline privacy, evidence chain, dispute/appeal SLA, risk/AI advisory-only limits. |
| Communication | conversation scope, attachment scan, contact/payment scam controls, notification dedupe/aggregation and assistant citations. |
| Operations | maker-checker, export scope, audit append-only, dashboard source/freshness and incident/break-glass controls. |

For every state machine, test allowed, prohibited, concurrent, expired, duplicate, out-of-order, partial-failure and recovery transitions. Finance properties include journal line sum = zero, immutable prior postings, idempotency, no release while frozen, and reconciliation mismatch blocking payout. Property-based/fuzz tests are required where rules have large input spaces (fee boundaries, order state, dates, permissions and idempotency).

## 4. API, integration and E2E strategy

API suites validate TLS/authentication, role/object permission, schema/validation, stable error code/request ID, idempotency, version compatibility, pagination cursor, filtering/sorting allow-list, rate limits, localisation and no PII/secrets in response/log. Contract tests run provider callbacks against signed fixtures and consumer contracts against versioned OpenAPI; breaking changes require a deprecation/migration plan.

Critical E2E release journeys:

1. Buyer registration/OTP, browse trust signals, checkout and M-Pesa sandbox payment.
2. Seller identity/KYB → Level 3 approval → publish eligible listing → receive/fulfil order.
3. Payment confirmation → ledger hold → courier/POD → inspection → release/payout reconciliation.
4. Delivery issue → evidence → dispute freeze → response/decision/appeal → authorised refund/release.
5. Support ticket/help route and notification/deep-link with scoped identity.
6. Suspicious login/account action → alert/session control → safe recovery.

E2E uses isolated synthetic accounts/provider sandboxes, stable selectors/test IDs, API setup/cleanup and assertion on authoritative state—not timing/screenshot coincidence. Flaky tests are quarantined with owner/expiry; they do not become silently ignored release evidence.

## 5. Performance, resilience and disaster testing

Establish baselines and SLO-derived targets before launch: API P95 ≤500ms for standard internal work; search P95 ≤300ms where SRS applies; no checkout/ledger correctness loss under load; bounded queue age by job class; mobile cold-start/crash budgets from product telemetry. Load tests model realistic reads/writes, payment callbacks, checkout bursts, delivery tracking, notifications, search and report contention. Stress/spike tests identify graceful degradation; soak tests expose leaks/connection exhaustion; concurrency tests target stock, payment callback, ledger and state transitions. Results include throughput, p50/p95/p99, errors, saturation, cost and recovery.

Resilience exercises simulate task/AZ/database failover, Redis/queue outage, network partition, object-storage/evidence failure, payment/courier/notification provider outage, bad deployment, credential rotation and rate-limit attack. Quarterly PITR/backup restore validates data, audit/outbox/ledger continuity; annual regional DR tabletop validates RPO ≤1h/RTO ≤4h. Chaos tests use isolated environments by default; production experiments require approved hypothesis, blast radius, stop condition, rollback and finance safeguards.

## 6. Security, privacy and accessibility testing

Security testing covers OWASP web/API/mobile risks: authentication/session fixation, broken object/function authorization, injection, XSS/HTML rendering, CSRF/origin, SSRF, unsafe deserialisation, file upload/MIME/malware/signed URL, secrets, rate-limit/abuse, dependency/container/IaC vulnerabilities, logging/PII, encryption and staff privilege. SAST/SCA/secret/IaC/container scans run in CI; DAST and independent penetration testing occur before public launch and after material auth/payment/edge changes. Findings have severity, owner, due date, verification and risk-acceptance expiry.

Accessibility validates WCAG 2.2 AA using automated checks plus manual screen-reader (TalkBack/VoiceOver), keyboard/focus, text scaling/reflow, contrast/non-colour cues, touch targets, reduced motion, voice control where applicable and English/Swahili content. Mobile testing covers supported Android/iOS matrices, form factors, slow/offline/reconnect, background/foreground, push/deep links, camera/location/media permission denial/revocation and secure-storage/logout behaviour. Browser/API/database compatibility is defined by supported-version policy and tested in CI/staging.

## 7. Automation, test data and quality metrics

CI executes fast unit/component/API-contract suites in parallel on pull request; integration suites on merge; nightly broad regression/security/accessibility; staging E2E/performance/smoke for release candidates. Reports retain test name, commit/artifact/environment, duration, trace/log links, retry/flaky classification and defect link. Only controlled retries distinguish infrastructure failure from product regression.

Test data is synthetic by default: deterministic fixtures, builders/factories, seeded edge cases and per-test isolated namespaces/transactions. Anonymised production data requires approved masking, minimisation, re-identification testing, retention and access controls; raw production PII/KYB/payment/evidence is prohibited in development/testing. Reset/teardown is automated, idempotent and audited; secrets/provider sandbox accounts are isolated per environment.

| KPI | Meaning / guardrail |
|---|---|
| requirement/risk coverage | critical requirement and invariant mapped to automated/manual evidence; not line count alone. |
| defect escape/change failure | production defect severity, rollback/hotfix and root cause by release. |
| test health | pass/fail/flaky rate, time-to-triage, suite duration and quarantine age. |
| reliability | MTTD/MTTR, SLO/error-budget, crash-free sessions and synthetic success. |
| security/accessibility | open findings/age, critical scan status, WCAG defects and remediation time. |
| quality outcomes | customer-reported bugs, dispute/support symptom trends, payment/reconciliation correctness. |

## 8. Release engineering and governance

Trunk-based or short-lived feature branches use protected review, required checks and conventional/versioned release metadata. Feature flags decouple deployment from exposure; high-risk flags are owner/expiry/audit controlled. A release candidate is immutable by artifact digest and has tested migration, configuration, dependency and rollback plan. Deploy through development → staging → production canary/blue-green according to risk; verify smoke, business/financial health, error budget and alerting before expansion. Hotfixes use the same minimum traceability, test and post-release review; urgency does not justify direct unreviewed production mutation.

### 8.1 Defect severity is not delivery priority

**Severity** measures the actual or potential impact if a defect occurs; **priority** measures the order in which the business should address it, considering user reach, launch timing, workaround, risk and dependency. Both are recorded separately and may change independently as facts change.

| Severity | Priority | Example |
|---|---|---|
| Critical | High | Escrow releases an incorrect amount. |
| Low | High | Login entry point is missing from the public home page after release. |
| High | Medium | Admin report export formatting is materially incorrect but has a safe workaround. |
| Low | Low | Typographical error in a Help Center article. |

Severity definitions: Critical = financial/security/privacy/data-integrity/safety failure or broad service outage; High = material core-flow degradation with limited workaround; Medium = significant but contained defect; Low = cosmetic/minor functional issue. Priority is set by product/domain/release owners, while Severity is independently validated by QA/security/engineering when needed. A defect’s severity must never be lowered merely to meet a release date.

### 8.2 Marketplace Simulator

The **Marketplace Simulator** is an internal, isolated workload and scenario environment that exercises realistic marketplace behaviour before launch and major scale changes. It uses synthetic identities, catalog, funds/provider sandboxes and courier fixtures—never production customer data or live payment endpoints. Deterministic scenario seeds make failures reproducible; randomised variants find emergent concurrency and ordering defects.

Scenario libraries model at least 100,000 buyers, 10,000 sellers, thousands of concurrent orders, successful/failed/ambiguous payment callbacks, escrow holds/releases/refunds, delivery/POD/tamper events, disputes/appeals, courier delay/buyer-unavailability/force-majeure pauses, fraud/review abuse, provider outages, offline/slow/mobile network and retry/replay behaviour. Workload profiles include ordinary traffic, campaign spike, malicious velocity and recovery backlog.

Simulator assertions verify more than throughput: inventory never oversells; journal entries balance; duplicate/out-of-order messages are idempotent; no release occurs while a dispute is frozen; SLA/queue/alert thresholds behave; data access remains scoped; recovery/replay does not duplicate money movement; and user-facing state remains truthful. Runs publish seed, version, environment, load, result, traces, resource/cost, defects and remediation. It is capacity evidence, not a substitute for backup restoration, security testing or real production monitoring.

### 8.3 Production release readiness checklist

Each production release has a signed, immutable readiness record. A required `No`, `Unknown`, failed result or expired approval blocks promotion unless a time-bound risk exception is approved by the accountable owner.

| Check | Required evidence |
|---|---|
| Automated quality | required unit/API/integration/E2E/regression suites passed for the immutable artifact. |
| Security | SAST/SCA/secret/container/IaC scans completed; no unaccepted blocking finding. |
| Database/data | migrations rehearsed/validated, lock/backfill plan reviewed, backup/reconciliation health confirmed. |
| Rollback | compatible rollback/roll-forward plan rehearsed for release risk; feature flags and owner available. |
| Observability | dashboards, SLOs, traces and business/financial health checks updated for the change. |
| Alerting | thresholds, routing, runbook and on-call acknowledgement tested; no alert blind spot. |
| Customer operations | release notes, support/operations briefing, Help Center/communication changes and incident contacts prepared. |
| Approval | product/domain, QA, security/release and change-control approvals appropriate to risk; artifact/config/IaC versions recorded. |

Post-deploy confirmation records smoke results, error/SLO/reconciliation observation window, customer-impact check, canary expansion decision and final release status. Failed or rolled-back releases feed defect/PIR learning rather than being erased from release metrics.

Release blockers: failed trust-critical invariant/contract/E2E; critical/high unaccepted vulnerability; failed migration/backup/reconciliation health; SLO/capacity breach; missing approval/audit; unresolved accessibility blocker; unreviewed AI/model/feature change; or missing rollback/runbook. Quality, security, product/domain and release owners may halt a release within their authority. Exceptions are time-bounded, written, approved by accountable risk owner and tracked to closure.

## 9. Quality data model and roadmap

| Entity | Core constraints |
|---|---|
| `quality.test_cases`, `test_suites`, `test_runs`, `test_results` | versioned requirement/risk mapping, artifact/environment/time/result/trace; immutable completed result. |
| `quality.defects`, `defect_links`, `release_quality_gates`, `release_readiness_checks`, `release_history` | separately tracked severity/priority/owner/state/root cause, source links, immutable gate/check evidence and artifact/config/migration/approval history. |
| `quality.performance_runs`, `security_findings`, `accessibility_findings`, `dr_exercises` | scenario/baseline/result, finding verification/expiry, recovery evidence/RPO/RTO. |
| `quality.simulator_scenarios`, `simulator_runs`, `simulator_assertions` | versioned synthetic workload/seed/fault profile, execution/resource/trace result and invariant assertions. |
| `quality.metrics_snapshots`, `quality_audit_events` | derived KPI definitions/values and immutable action/access history. |

| Phase | Delivery | Exit criteria |
|---|---|---|
| 1 | test framework, fixtures, unit/API/critical integration, PR checks, SRS traceability | finance/auth/order invariant suite and release evidence working. |
| 2 | staging E2E, mobile matrix, accessibility/security scans, release dashboard | critical journeys, risk gates and defect workflow stable. |
| 3 | load/soak, provider fault simulation, DR/restore drills, canary verification | SLO/capacity/recovery evidence meets targets. |
| 4 | property/fuzz expansion, controlled chaos, mature quality analytics | trend-based improvement and low flaky-suite debt. |

## 10. Non-negotiable invariants

1. Passing tests never substitute for financial reconciliation, audit or human approval.
2. Production evidence names the exact artifact, configuration/migration, environment and test result.
3. Test data never leaks production secrets, payment data, raw identity evidence or private messages.
4. Every critical state transition has negative, retry and recovery tests.
5. Flaky/quarantined tests have an owner and expiry and cannot silently count as release confidence.
6. A release rollback never rewrites ledger/audit history.
7. Quality gates are risk-based and may block delivery when trust or safety evidence is insufficient.
