# Trust Market — Governance, Risk & Compliance Handbook

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 1 August 2026 |
| Classification | Internal — Confidential |
| Related docs | PRD, SRS, SAD, DDD, EFSED, TSED, CED, OCED, PEH, AIEH, QEH |
| Legal status | Engineering/operational blueprint; not legal advice |

## 1. Purpose, governance philosophy and accountability

Trust Market governance turns its trust promise into accountable, repeatable decisions. Corporate governance sets oversight and risk appetite; operational governance owns day-to-day controls; technology governance protects architecture/change; financial governance protects ledger, escrow and reconciliation; data/privacy governance protects people’s information; AI governance constrains automated assistance; and risk governance measures residual exposure and remediation.

Principles: an accountable owner for every decision/control; evidence before assertion; least privilege and segregation of duties; policy-as-code/configuration where practical; transparent customer treatment; independent challenge/audit; proportionate risk response; and continuous improvement from incidents, complaints, audit and control testing. A committee may delegate execution but cannot delegate accountability.

### 1.1 Governance model

| Body / role | Accountability | Cadence / escalation |
|---|---|---|
| Board / governing body | risk appetite, material risk, financial/AI/privacy oversight and critical policy approval | quarterly; immediate SEV1/material issue escalation. |
| Executive Risk & Compliance Committee | enterprise risk, compliance plan, control exceptions and remediation | monthly. |
| Product/Marketplace Policy Council | seller/buyer/listing/returns/dispute policy and customer impact | monthly/change-driven. |
| Finance & Escrow Control Committee | ledger, reconciliation, provider risk, refunds/payout controls | weekly/monthly; immediate variance escalation. |
| Security & Privacy Council | security posture, DPIA/PIA, incidents, access and data rights | monthly; incident-driven. |
| AI Governance Review | intended use, data/model risk, evaluation, release/retirement | before each material model change; quarterly monitoring. |
| Independent Risk Committee | material fraud/safety/security/consumer-protection, high-impact dispute themes and AI risk challenge | quarterly and ad hoc for material events; reports to Board/governing body. |
| Control owners / internal audit | operate controls / independently assess effectiveness | continuous / risk-based audit plan. |

The Independent Risk Committee has a written charter, member eligibility/conflict rules, quorum, minutes, access boundaries and escalation route. Its standing agenda reviews major fraud trends, high-impact or systemic dispute themes, AI model risks/overrides, platform safety, material security incidents, consumer-protection outcomes, unresolved risk acceptances and overdue corrective actions. It does not replace independent case/finance decision authority or directly adjudicate individual cases; it challenges policy/control adequacy and may require remediation, external advice, audit or Board escalation. Members with a relevant conflict declare it and recuse; executives accountable for a reviewed control cannot be the sole decision maker on its adequacy.

## 2. Policy architecture

Policies are versioned, readable, locale-aware where user-facing, mapped to controls and owner-approved. Procedures/runbooks implement policy; product terms/user notices are not silently changed by an internal procedure. Every policy states purpose, scope, definitions, prohibitions, control/evidence, exceptions, owner, approver, effective date, review date, training and enforcement. Each published policy includes version number, effective date, concise change summary, approval record and a link to prior published versions; historical versions remain immutable and discoverable for audit/case interpretation. A change that affects customer obligations or rights identifies its transition treatment and required customer notice.

| Policy family | Accountable owner | Minimum review | Approval / legal-review gate |
|---|---|---:|---|
| Acceptable Use / Marketplace / Seller / Buyer | Marketplace Policy | annual + material change | Policy Council; **legal review** for user terms/enforcement. |
| Business Verification / Listing / Product Safety | Verification & T&S | annual + category change | Policy Council; **legal/regulatory review** for restricted categories. |
| Returns / Refunds / Disputes / Consumer communications | Customer Protection | annual + material change | Policy Council; **legal review** for consumer rights/fairness. |
| Escrow / Payments / Fraud / AML escalation | Finance & Compliance | quarterly + provider/regulatory change | Finance Committee; **legal/regulatory/partner review required**. |
| Privacy / Data Retention / Data Rights | Privacy Officer | annual + processing change | Security & Privacy Council; **privacy counsel review required**. |
| Security / Access / Incident Response / BCP | Security / Platform | annual + incident/material architecture change | Security Council; counsel review for notification/reporting obligations. |
| AI / Model / Content Moderation | AI Governance & T&S | quarterly + model/policy change | AI Review; privacy/counsel review for high-impact uses. |
| Third-party / Procurement | Vendor Risk | annual + vendor change | Compliance/Finance/Security sign-off; **contract/legal review required**. |

Emergency policy changes require incident/change record, time-bound effective period, accountable executive approval and retrospective committee/legal review. Expired policy exceptions automatically close or re-enter approval; no standing undocumented exception exists.

## 3. Privacy and data governance

Maintain a living data inventory and record of processing: data subject/category, field/classification, source, purpose/lawful-basis decision, owner, processor/recipient, location/transfer, retention, security controls, rights handling and deletion/hold behaviour. This is reviewed before any new data collection, material vendor/model integration, cross-border transfer or product purpose change.

| Classification | Examples | Minimum handling |
|---|---|---|
| Public | published catalog/public seller facts | integrity/moderation controls; no implied unrestricted reuse. |
| Internal | aggregate operations metrics | role-scoped access and approved retention. |
| Confidential personal/business | profile, contacts, orders, support | purpose/role controls, encryption, masking, access audit. |
| Restricted | KYB/biometric evidence, payment/provider refs, raw risk/case data | strict need-to-know, encryption/KMS, purpose logging, export/legal-hold controls. |

Engineering requirements: collect only needed fields; bind each use to a documented purpose; separate consent/preferences from mandatory transactional/security processing; provide authenticated, accessible intake/tracking for access/correction/deletion/export/objection requests; verify requester identity proportionately; enforce legal/financial/fraud hold before deletion; return machine-readable exports through secure short-lived delivery; and record every decision/timeline/extension. Training, analytics and AI use anonymised/minimised data unless an approved purpose, access and retention basis exists.

**Qualified privacy/legal counsel must review before production:** privacy notice/terms/cookie or marketing consent, legal basis/rights deadlines, retention schedules, biometric/liveness processing, children/vulnerable-person handling, cross-border/data-residency transfers, regulator/reporting obligations, automated-decision disclosures, law-enforcement requests and processor agreements. This handbook does not determine any jurisdiction-specific obligation.

## 4. Enterprise risk and compliance management

The risk register contains unique risk ID, domain, statement/cause/event/impact, inherent likelihood/impact, appetite/tolerance, controls, owner, key risk indicators, residual likelihood/impact, treatment/action/date, dependency, assurance result and escalation status. Likelihood and impact use approved 1–5 scales; residual risk is reviewed after control effectiveness, not assumed from a policy’s existence.

| Risk domain | Example risk / primary treatment |
|---|---|
| Strategic/reputation | loss of buyer confidence from inconsistent promises → transparent metrics, support, governance review. |
| Marketplace/fraud | fake seller/buyer, counterfeit, collusion → verification, escrow, T&S evidence/risk controls. |
| Financial | payment/provider failure, ledger/reconciliation error → idempotent ledger, daily reconciliation, provider contingency. |
| Operational | courier outage, staffing/SLA backlog → partner monitoring, capacity/runbooks, escalation. |
| Cyber/privacy | account takeover, data breach, excessive access → MFA, segmentation, monitoring, privacy controls. |
| Third party | provider insolvency/security/performance failure → due diligence, contracts, exit/continuity plan. |
| AI/model | bias, drift, hallucination, unsafe automation → model governance, human review, rollback. |
| Legal/compliance | policy/consumer/data/financial obligations change → legal register, counsel review, control mapping. |

Compliance management maps each applicable obligation/contract/policy to owner, control, evidence, testing frequency, exception and remediation. The compliance register deliberately records “legal applicability pending confirmation” rather than guessing. Internal audit independently samples controls; findings have severity, owner, corrective action, due date, validation and committee reporting. Material overdue actions require residual-risk acceptance/escalation.

## 5. Marketplace, consumer and verification governance

Customer protection is engineered through all-in price/fee disclosure before payment, clear seller identity/verification state, accurate delivery/return/dispute terms, escrow explanation, accessible help and timely material notifications. Refund/return/dispute policy must align with approved category rules, evidence, statutory rights and finance authority; UX cannot use dark patterns, misleading urgency, hidden fees or unsupported safety claims.

Verification governance sets required evidence, provider/manual review standard, risk-tier escalation, decision reason, document/evidence retention, re-verification triggers, suspension and independent appeal. Documents are immutable evidence with role/purpose access and are never published in the Trust Passport. AI/OCR findings assist a qualified verifier only. Restricted product/category approvals, regulated sellers and physical inspections require category-specific legal/compliance confirmation before launch.

## 6. AI, third-party and security governance

AI governance classifies use cases by impact: low (internal aggregation/quality), medium (ranking/moderation assistance), high (fraud/KYB/dispute/financial-adjacent recommendations). High-impact AI requires model/data card, intended/prohibited use, human decision owner, explainability, privacy/bias/error evaluation, monitoring/drift/incident route, rollback/retirement and AI Review approval. It cannot make the outcomes prohibited in AIEH. Significant model errors, data leakage, prompt attack or unfair-impact signal open incident/risk records.

Third parties include payment/courier/cloud/identity/notification/AI providers. Before onboarding: business/security/privacy/financial due diligence; data-flow and subprocessor review; service/SLA and incident-notification expectations; BCP/exit/data-return plan; contract and liability review; and named owner. Continuous monitoring tracks availability, security attestations, incidents, performance, data changes, concentration risk and renewal/termination. **Legal/procurement/compliance review is required for contracts, payment/escrow arrangements, processor terms, international transfers and regulated integrations.**

Security governance enforces named access, MFA/privileged access, segregation/maker-checker, secure SDLC, vulnerability remediation, patch/change governance, awareness training, logging/monitoring, incident reporting and periodic access recertification. Security exceptions have business owner, compensating control, expiry and risk acceptance; they are not permanent configuration.

## 7. Audit, continuity and incident governance

Audit coverage includes financial/ledger and reconciliation, operational/SLA, marketplace/moderation, security/access, privacy, vendor, AI and compliance controls. Evidence is sourced from immutable audit/events, approved reports, control attestations, test results, samples and signed decisions; screenshots alone are not adequate evidence where an authoritative record exists. Audit access is independent, read-only and purpose-logged.

Business continuity prioritises: (1) people/safety/security containment; (2) ledger/payment reconciliation and customer funds; (3) identity/access and core order truth; (4) support/dispute communication; (5) verification/catalog/search/reporting. PEH is authoritative for technical RPO ≤1h/RTO ≤4h and DR mechanics; business continuity adds staff/vendor communication, manual-workaround limits, customer/regulator communication assessment and recovery acceptance. Exercises include payment/provider disruption, fraud surge, cyber incident, courier disruption, data unavailability and regional outage.

Incidents follow detect/report → triage/severity → command/contain → investigate/preserve evidence → recover/validate → notification/regulatory assessment → post-incident review/actions. Counsel determines notification/reporting duties; incident communications are accurate, minimal and approved. No incident may disable audit logging or bypass ledger reconciliation to restore speed.

### 7.1 Quarterly Trust Report

Trust Market publishes a quarterly, privacy-safe **Trust Report** after Finance, T&S, Support, Security, Privacy and the Independent Risk Committee validate definitions and disclosure risk. The report may include verified-business count, completed-order volume, refund/return rate, average/median dispute-resolution time, fraud attempts detected or prevented (with methodology caveat), policy-enforcement aggregates, and average customer-satisfaction measure. It presents calculation period, definitions, material limitations and comparable prior-period trend; it avoids marketing certainty or unsupported causal claims.

Publication never reveals personal data, precise locations, small cohorts, investigation methods/thresholds, individual seller/buyer outcomes, raw financial balances, security vulnerabilities or data that could assist evasion. Metrics use approved aggregation thresholds/suppression, disclosure review and reconciliation to authoritative source data. Where a metric is not comparable because policy/definition changed, the report says so. **Legal/privacy/compliance review is required before public release** to confirm disclosure, consumer/advertising, financial, regulatory and incident-reporting implications.

## 8. Governance data, APIs, monitoring and training

| Entity | Core constraints |
|---|---|
| `governance.policies`, `policy_versions`, `policy_change_summaries`, `policy_approvals`, `policy_reviews`, `policy_exceptions` | owner/approver/effective/review, immutable published version/change summary/approval chain and time-bound exception evidence. |
| `governance.risk_register`, `risk_assessments`, `risk_treatments`, `risk_indicators` | inherent/residual score, owner/control/action/acceptance; risk-review cadence. |
| `governance.controls`, `control_mappings`, `control_tests`, `compliance_reviews`, `corrective_actions` | obligation/policy/control/evidence/test/finding/remediation lineage. |
| `governance.vendor_assessments`, `vendor_reviews`, `third_party_incidents` | provider/data/service/BCP/security/contract review and outcome. |
| `privacy.processing_inventory`, `privacy_requests`, `privacy_request_events`, `data_holds` | purpose/classification/retention and authenticated rights/hold lifecycle. |
| `governance.committees`, `committee_memberships`, `committee_decisions`, `committee_conflicts`, `training_assignments`, `training_completions` | charter/member/quorum/decision/conflict-recusal and role-required training evidence. |
| `governance.trust_report_definitions`, `trust_report_runs`, `trust_report_metrics`, `trust_report_approvals` | versioned public-report definition/source/aggregation, generated metric snapshot and disclosure/approval history. |

Representative APIs are authenticated, scoped, auditable and do not determine legal validity:

| Endpoint | Contract |
|---|---|
| `GET /v1/policies/{key}` | published locale/version/effective policy and acknowledgement metadata. |
| `POST /v1/privacy/requests` | authenticated `{type, details}` → `{requestId,status,nextStep}`; identity/hold workflow follows. |
| `POST /v1/privacy/exports` / `POST /v1/privacy/deletion-requests` | authenticated request → secure tracked workflow, not immediate deletion/export. |
| `GET /v1/admin/compliance/dashboard` | scoped risk/control/finding/policy-review metrics with freshness. |
| `GET /v1/admin/audit-events` | immutable authorised audit projection. |
| `POST /v1/admin/risks/{id}/assessments` | authorised assessment/treatment; residual acceptance invokes required approval. |

Dashboards monitor open/overdue risks and corrective actions, control-test/compliance status, privacy-request age/holds, audit findings, upcoming policy/vendor reviews, security/AI incidents, training completion and BCP/DR exercise readiness. Training is role-based at onboarding and annually, plus change/incident refreshers: security/privacy, fraud/T&S, consumer protection, marketplace/verification, incident response, financial controls, AI governance and staff data handling. Completion, assessment and overdue escalation are recorded.

## 9. Testing and implementation roadmap

Governance assurance includes policy/control design reviews; evidence sampling; privacy-rights/export/deletion/hold tests; access/segregation/maker-checker tests; financial reconciliation and audit-trail tests; vendor incident/tabletop; security incident tabletop; BCP/DR drills; AI model-governance/release tests; and annual independent audit planning. A control “passes” only when its evidence, owner, operation and failure response are demonstrable.

| Phase | Delivery | Exit criteria |
|---|---|---|
| 1 | committee/owner model, policy register, risk/compliance register, data inventory, basic privacy/security/escrow controls | accountable owners, legal-review tracker and evidence system established. |
| 2 | rights workflows, vendor risk, audit/control testing, consumer-policy UX validation | control evidence and exception/remediation lifecycle operating. |
| 3 | mature AI governance, scheduled internal audits, BCP exercises and management reporting | independent assurance, drills and management review demonstrate effectiveness. |
| 4 | external assurance/certification as strategically appropriate | counsel/regulator/customer requirements and cost/benefit approved. |

## 10. Mandatory pre-production legal-review checklist

Before launch, qualified legal counsel must review and approve/advise on: entity/corporate and marketplace terms; consumer/return/refund/dispute disclosures; payment/escrow flow and regulated-provider responsibilities; AML/sanctions/reporting obligations; privacy notice, lawful basis, consent, rights, retention, biometric/liveness and data transfer arrangements; restricted product/category rules; advertising/Trust Passport/AI claim language; employment/contractor and verification-officer operations; vendor/data-processing/payment/courier contracts; intellectual-property/content policy; incident/breach/law-enforcement processes; and any country-specific licensing, tax, financial-services or consumer-protection requirements. Engineering must retain the resulting decisions, implementation owner and verification evidence.

## 11. Non-negotiable invariants

1. Policy, dashboard or AI recommendation never overrides the authoritative ledger, law or authorised decision maker.
2. Every material policy/control/risk exception has owner, evidence, expiry and review.
3. Privacy rights and deletion are balanced against documented legal/financial/fraud holds, not silently denied or automatically erased.
4. User-facing trust, verification, price, protection and AI claims are factual, evidence-backed and legally reviewed where required.
5. Audits and incidents preserve evidence; urgency never authorises deletion of logs, ledger facts or decision history.
6. Third-party convenience never transfers Trust Market’s accountability for customer-facing outcomes.
7. Counsel determines jurisdiction-specific legal obligations; this handbook records the controls needed to implement approved advice.
