# Trust Market — Platform Engineering Handbook

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 31 July 2026 |
| Classification | Internal — Confidential |
| Reference deployment | AWS managed services; equivalent controls require architecture approval |
| Related docs | SAD, DDD, EFSED, OLED, TSED, CED, OCED, SRS |

## 1. Platform philosophy and service objectives

Trust Market runs a security-critical marketplace with payment protection, evidence, verification and audit obligations. Platform engineering provides repeatable, observable and recoverable infrastructure—not infrastructure novelty. The Phase-1 architecture is cloud-native in the sense of immutable containers, managed stateful services, API-driven provisioning, autoscaling and telemetry; it is deliberately not Kubernetes-first or multi-cloud-first.

Principles: managed HA services before self-hosted control planes; stateless, replaceable application containers; PostgreSQL as authoritative record; Redis/cache/queue never authoritative for money; immutable releases and IaC; least privilege and encrypted private networking; progressive scale driven by SLO/capacity evidence; and cost ownership without weakening resilience/security controls.

Service objectives: public API availability ≥99.9% monthly excluding approved maintenance; P95 standard API latency ≤500ms excluding partner waits; durable order/financial commands remain correct under retry; RPO ≤1 hour; RTO ≤4 hours. Financial consistency, reconciliation and security controls override a superficial availability target.

## 2. Environments and change promotion

| Environment | Purpose | Data / deployment rule |
|---|---|---|
| Local | developer feedback | synthetic data, local dependencies; no production secrets/data. |
| Development | shared integration | disposable/sanitised data; automatic deployment from protected integration branch. |
| Testing | repeatable integration/contract/security tests | resettable synthetic fixtures; no customer PII. |
| Staging | production-like release validation | masked/representative datasets only; isolated payment/courier sandboxes; required before production. |
| Production | customer workloads | separate accounts/projects, network, keys, secrets, logs and change approvals. |
| DR | alternate-region recovery | minimal warm control plane/IaC, replicated artifacts/data as policy permits; exercised, not assumed. |

Promotion is build-once/deploy-same-artifact. Source commit, image digest, IaC version, migration version, feature flags, approvers and smoke-test result form a release record. Production needs protected-environment approval; emergency changes require incident ID and retrospective review. No direct console mutation is accepted as configuration truth—reconcile or import it into IaC immediately under change control.

## 3. Phase-1 cloud and network architecture

```mermaid
flowchart TB
 Internet --> DNS[Route 53 / DNS]
 DNS --> CDN[CloudFront CDN]
 CDN --> WAF[AWS WAF + DDoS protection]
 WAF --> ALB[Public Application Load Balancer]
 ALB --> API[ECS Fargate API tasks\nprivate subnets, multi-AZ]
 API --> RDS[(RDS PostgreSQL Multi-AZ)]
 API --> Redis[(ElastiCache Redis Multi-AZ)]
 API --> S3[S3 private media/evidence]
 API --> SM[Secrets Manager / KMS]
 API --> Workers[ECS Fargate worker tasks]
 Workers --> RDS
 Workers --> Redis
 Workers --> S3
 API --> Ext[M-Pesa, SMS, email, push, courier adapters]
 Workers --> Ext
 API --> Obs[OpenTelemetry / logs / metrics / alerts]
 Workers --> Obs
```

Use one VPC per environment with at least two availability zones. Public subnets contain only ALB/NAT as justified; API/workers/RDS/Redis are private. Security groups deny by default: CDN/WAF to ALB 443; ALB to API service port; API/worker to RDS 5432 and Redis TLS port; controlled egress through NAT/firewall to approved providers; no public database/cache address. VPC flow logs, CloudTrail/control-plane audit, WAF logs and DNS query logs feed restricted security monitoring. Private endpoints are used for AWS services where cost/security justify them.

DNS uses health-checked records and controlled TTL. CDN caches only public, non-personal assets with explicit cache controls; authenticated/API/evidence responses are private/no-store. WAF enforces managed rules, application rate limits, bot/abuse controls and geo/IP restrictions only when legally/policy justified. API Gateway is optional at Phase 1; ALB plus application gateway is sufficient unless API product/throttling requirements prove otherwise.

## 4. Container and compute strategy

Docker images are multi-stage, reproducible, pinned by digest, minimal, non-root and free of build tools at runtime. Every build produces SBOM, provenance/attestation and vulnerability scan results; critical/high policy failures block promotion unless an approved, time-bounded exception exists. Images are signed and stored in ECR; tasks only pull approved immutable digests. Base images are reviewed and rebuilt on a defined cadence plus urgent CVE response.

Separate ECS services/tasks: API, critical finance/reconciliation worker, general domain worker, media/scan worker and scheduled/report worker. Worker queues have concurrency/resource isolation so image/report load cannot starve escrow/reconciliation. Tasks have CPU/memory requests/limits, health checks, graceful shutdown/drain, autoscaling bounds and least-privilege task roles. Secrets enter at runtime, never image/environment build logs; configuration is non-secret, versioned and validated.

Deployment is rolling for low-risk stateless changes; blue-green/canary for API, finance-worker, routing/auth and other high-risk changes. Readiness proves dependencies needed to accept traffic; liveness only proves process health. A failed migration, reconciliation alarm or smoke test stops promotion. Rollback deploys a prior compatible artifact/configuration; ledger data is never rolled back—use compensating financial entries and roll-forward database migration plans.

## 5. Database, object storage and cache operations

### 5.1 PostgreSQL

RDS PostgreSQL Multi-AZ is the primary transactional database. One primary accepts all writes; read replicas may serve explicitly lag-tolerant reporting/search projections, never ledger commands, financial reconciliation or state-transition decisions. Use TLS, KMS encryption, private subnets, IAM/secret-managed credentials, connection pooling (for example RDS Proxy/pgBouncer-compatible pattern), statement/connection timeouts and per-role least privilege.

Automated encrypted backups, WAL/PITR and snapshots meet RPO ≤1h. Retention, cross-region copy and legal/finance retention are policy approved. Test point-in-time restores quarterly at minimum against checks: schema/migration version, ledger balance/reconciliation checkpoint, audit/outbox continuity, role/access configuration and application smoke tests. Maintenance windows are announced and avoid finance settlement peaks; upgrades use tested replica/blue-green strategy. Failover pauses sensitive financial actions until health/reconciliation checks pass.

### 5.2 Object storage

S3 uses private buckets, SSE-KMS, bucket-owner enforcement, versioning, lifecycle tiers, object lock/legal hold where required, malware scan quarantine and checksum verification. Pre-signed URLs are short-lived, operation-bound and issued only after application authorization. CDN never exposes private evidence/KYB content. Replicate critical evidence/backups to DR region according to retention/legal policy; a failed integrity check blocks evidence-dependent decisions until restored/validated.

### 5.3 Redis and BullMQ

Managed Redis uses Multi-AZ/failover, TLS/auth, encrypted backups where supported, alarms and separate key prefixes/databases for cache, rate limiting, ephemeral session/OTP state and queue coordination. TTLs are explicit: OTP/rate limits minutes; API/search cache seconds-to-minutes with event invalidation; sessions follow identity policy; queue records follow job retention. Cache misses fall back safely. Redis loss never creates or changes financial state; the transactional outbox is replayed after queue recovery. BullMQ jobs use idempotency key, retry class, exponential backoff with jitter, maximum attempts, timeout, queue priority/concurrency and dead-letter queue (DLQ). Only operators using a runbook can replay DLQ after root-cause validation.

## 6. Jobs, observability and alerting

Job families include notifications, email/SMS, media scan/derivatives, search/index refresh, score/risk enrichment, report generation, cleanup/retention, delivery integrations, payment-status inquiry, reconciliation, eligible settlement/refund and scheduled backups/verification. Finance commands originate in durable domain records/outbox and must revalidate current state/authority at execution; a worker retry may never duplicate a provider command.

OpenTelemetry is mandatory for API, workers and critical adapters. Telemetry has correlation/trace IDs, redacted structured logs, metrics and traces; no secrets, OTPs, raw payment/KYB/evidence content or unrestricted message bodies are logged. Dashboards cover golden signals, RDS connections/failover/replication/backup, Redis memory/evictions, queue age/DLQ/retries, task saturation/restarts, storage scan/integrity, provider callbacks, notification delivery, financial reconciliation/escrow aging, courier lag, security events and business SLOs.

| Severity | Meaning | Response target / examples |
|---|---|---|
| SEV1 | material financial/security/safety integrity or broad outage | page immediately; incident commander; e.g. ledger mismatch, credential compromise, production data loss. |
| SEV2 | major domain degradation / approaching material harm | page on-call; mitigate within 1 hour; e.g. payment callbacks failing, critical queue backlog. |
| SEV3 | contained degradation/actionable trend | business-hours response; e.g. rising latency, noncritical provider delivery issue. |
| SEV4 | informational/planned work | ticket/dashboard review. |

Alerts are symptom- and SLO-based, deduplicated, routed to an owner, and include runbook/dashboard/correlation links. Key alerts: error-budget burn, P95/5xx, unavailable database/failover, backup/PITR failure, queue age/DLQ, payment/escrow anomaly/reconciliation variance, storage capacity/integrity, secret/key expiry, suspicious IAM action, WAF attack and notification/provider failure. Alert fatigue is reviewed monthly.

## 7. Security architecture

TLS 1.2+ (prefer 1.3) is enforced edge-to-service where supported; HSTS, CSP, secure headers, CSRF/origin controls and request limits are configured at edge/application. KMS encrypts RDS, S3, Redis/backups and secrets. Secrets Manager holds provider/database secrets; rotation has tested dual-credential procedure and no secret appears in IaC state, logs, image or client bundle. IAM uses SSO/federation, named roles, workload/task identity, permission boundaries, short-lived credentials, quarterly access review and break-glass audit.

Security baseline includes hardened account/org guardrails, CloudTrail/Config, vulnerability/dependency/container/secret scanning, patch SLAs, security groups/network ACL governance, EDR where hosts exist, WAF, DDoS controls, backup immutability, central security alerts and incident playbooks. Penetration tests occur before significant public launch and after material authentication/payment/routing changes. Findings have owner, severity, remediation date and risk-acceptance expiry.

## 8. Disaster recovery and failure runbooks

Recovery order: contain/declare → preserve audit/evidence → establish communication cadence → restore identity/edge/API read status → database/storage → workers/integrations → validate outbox/audit/ledger → reconcile providers → CFO/Finance approval before payout resumption → controlled customer messaging/failback. DR is active/passive in Phase 1; alternate-region IaC/artifacts and replicated recovery data are maintained but customer traffic is not dual-written across regions.

| Failure | Immediate safe state | Recovery validation |
|---|---|---|
| RDS/AZ failure | managed failover; pause sensitive commands if state unknown | database health, migrations, ledger checkpoint and provider reconciliation. |
| corruption/deletion | stop harmful writers; restore PITR to isolated environment | compare audit/outbox/ledger, approve controlled cutover. |
| regional outage | declare SEV1; DNS failover to DR after restore | smoke, security, backlog and external-provider reconciliation. |
| Redis/queue outage | serve cache-miss-safe reads; pause workers | restore HA service; replay outbox/DLQ with idempotency checks. |
| storage/evidence failure | restrict evidence decisions/uploads as needed | object version/checksum/scan/access validation. |
| provider outage | circuit-breaker; show pending truthfully | status queries/reconciliation; never blindly re-initiate payment/payout. |
| credential compromise | revoke/rotate/isolate; preserve forensic record | access review, scans, trusted deployment and notification assessment. |

Runbooks are versioned, accessible during outage, tested through quarterly restore exercises, annual regional failover tabletop, payment/ledger drills and role/contact validation. DR test results, actual RPO/RTO and corrective actions are reported to OCC.

## 9. CI/CD and infrastructure as code

GitHub Actions (or approved equivalent) pipeline: dependency lock verification → formatting/lint/type check → unit/integration/contract tests → SAST/dependency/secret/license scans → build SBOM/provenance → container build/scan/sign → IaC validate/plan/policy scan → deploy development → staging smoke/integration/security/load gates → protected production approval → deploy/canary → production smoke/SLO watch → release record. Failed gates cannot be bypassed except documented emergency process.

Terraform is the desired-state source for accounts/VPC/network, managed services, IAM, observability, DNS/WAF, secrets references and DR foundations. State is remote, encrypted, versioned, locked, access-restricted and backed up. Separate state/workspaces/accounts limit blast radius. Modules are versioned and reviewed; policy-as-code rejects public data stores, overly broad IAM, missing encryption/logging/tags and unsafe network paths. Ansible is optional only for unavoidable host configuration, not a substitute for immutable container/service configuration.

Database changes follow expand → deploy compatible code → backfill/throttle/observe → validate → contract later. Every migration includes owner, estimate, lock-risk, rollback/roll-forward plan and production approval; destructive migrations never share a release with their code removal.

## 10. Cost, capacity and platform evolution

Tag every resource with environment, owner, service, cost centre, data class and retention. Set account/service budgets, anomaly alerts and weekly cost review. Right-size Fargate/RDS/Redis from observed utilisation; autoscale API by requests/latency and workers by queue age/concurrency; lifecycle/archive cold objects/logs; use CDN/cache responsibly; schedule non-production shutdown only where it cannot affect integration needs. Reserved/savings capacity is a later finance-approved commitment after stable utilisation. Cost reduction cannot reduce backup retention, Multi-AZ, telemetry, encryption, security scanning or critical queue isolation without risk approval.

### 10.1 Resilience and cloud evolution

Trust Market starts with one approved cloud provider (AWS reference), one primary region, multi-AZ managed state, automated/tested backups and Terraform-managed infrastructure. This is resilient enough for Phase 1 while keeping operational ownership clear. Provider abstractions are used only at genuine integration boundaries (object storage, notification/payment adapters, telemetry export); they must not simulate a multi-cloud control plane.

| Phase | Infrastructure posture | Exit evidence before advancing |
|---|---|---|
| 1 — foundation | one cloud, one primary region, multi-AZ services, IaC, encrypted backups/PITR and restore drills | RPO/RTO and recovery runbooks tested; operational ownership/on-call established. |
| 2 — scale | regional read replicas for approved reads, CDN/cache optimisation, worker/API autoscaling and capacity testing | measured latency/load/cost evidence; replica lag and cache invalidation controls validated. |
| 3 — DR maturity | alternate-region active/passive DR, replicated critical recovery data/artifacts, controlled DNS failover and annual regional exercise | full recovery, provider reconciliation and controlled failback complete within target. |
| 4 — multi-cloud | only for a documented regulatory, customer-residency, concentration-risk or business-continuity need | board/architecture approval, total-cost model, data/identity/security design, operational staffing and repeated failover proof. |

Multi-cloud does not automatically improve availability: it introduces consistency, identity, observability, network, provider-contract and incident-response failure modes. Until its Phase-4 evidence exists, resilience investment prioritises tested backups, reliable recovery, provider diversification at external-adapter boundaries, strong monitoring and rehearsed operational procedures.

### 10.2 Infrastructure should be invisible

Infrastructure is successful when it enables product teams and customers without requiring routine manual intervention: safe repeatable deployments, proactive SLO/financial-integrity monitoring, tested restores instead of assumed backups, rehearsed recovery procedures and clear ownership/runbooks. Platform dashboards measure these outcomes—deployment change-failure/rollback rate, mean time to detect/recover, backup-restore success, DR exercise results, alert actionability and error-budget health—rather than rewarding infrastructure complexity or tool count.

Kubernetes becomes a migration option—not a target—when ECS limits, workload diversity, tenant isolation, custom scheduling, multi-region portability and a staffed platform team justify its operational burden. Migration keeps container/IaC contracts portable: namespaces per environment/domain, network policies, workload identity, resource quotas, HPA, probes, rolling/canary updates, external secrets and managed ingress. Run it first in non-production; move stateless non-financial services before API/workers; retain RDS/managed Redis as external managed state; prove observability, rollback, cost and DR before production cutover.

## 11. Testing and operational checklists

Required: capacity/load tests for checkout, callbacks, WebSocket/notification and queue spikes; chaos tests for task/AZ/Redis/provider failure; quarterly backup/PITR restore; annual regional DR tabletop; security scans and independent penetration tests; failover/rollback/migration rehearsals; alert-routing/runbook exercises; and cost/capacity forecasts before significant campaigns. Never chaos-test production financial writes without an approved experiment and compensating-control plan.

Release checklist: approved artifact digest/IaC plan/migration; all gates green; change/rollback/runbook owner; feature flags; backup/reconciliation health; smoke plan; alert/dashboard watch. Daily checklist: RDS/backup/PITR, reconciliation, queue/DLQ, provider status, task health, certificate/secret expiry, security alerts and cost anomalies. Monthly checklist: restore sample, IAM/access review, patch/vulnerability posture, alert quality, capacity and lifecycle/retention review.

## 12. Non-negotiable invariants

1. PostgreSQL ledger/audit facts are never replaced by Redis, queue or analytics state.
2. Production state changes are traceable to reviewed IaC, approved pipeline or audited emergency action.
3. Sensitive data stores are private, encrypted, access-logged and never exposed through CDN/public buckets.
4. A recovery is not complete until ledger/outbox/provider reconciliation is validated.
5. Rollback never deletes or rewrites financial/audit history.
6. Every service/job has an owner, health signal, alert route, retry/DLQ policy and recovery runbook.
7. Platform cost optimisation cannot silently weaken trust, security or recovery controls.
