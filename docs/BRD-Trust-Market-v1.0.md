# Trust Market — Business Requirements Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 30 July 2026 |
| Classification | Internal — Confidential |
| Market | Kenya, Nairobi launch; regional expansion thereafter |

## Executive summary

Trust Market (TM) is a verified marketplace with delivery-conditioned escrow, built to make online buying in Kenya safe and legitimate selling more valuable. The operating model has three mutually reinforcing controls: only verified businesses may sell, TM holds every buyer payment until delivery is evidenced and accepted, and an independent dispute process applies the financial outcome. This BRD specifies the business, people, operating processes, controls, metrics and growth strategy required before and during the MVP launch.

The launch objective is not merely volume. It is repeatable trust: 100 vetted anchor sellers in Nairobi, a reliable M-Pesa-native purchase flow, one accountable courier network, a 72-hour dispute-resolution median, and auditable custody of every escrow shilling. Growth that compromises verification, financial integrity, or fair redress is explicitly out of strategy.

## Contents

1. Business overview · 2. Company structure · 3. Departments · 4. Seller verification · 5. Customer purchase · 6. Disputes · 7. Trust Score · 8. Support · 9. Finance · 10. Risk · 11. Marketing & partnerships · 12. Metrics, expansion & recommendations

## 1. Business overview

### 1.1 Summary, vision and mission

TM is a Kenyan marketplace and trust-infrastructure business. It verifies sellers, presents verifiable trust signals, protects payment in escrow, manages delivery evidence, and decides disputes using documented policy. Its vision is to become Africa’s most trusted digital commerce layer. Its mission is to protect buyers, empower legitimate businesses, and make online shopping scams economically unviable.

### 1.2 Values and strategic objectives

| Value | Operating meaning |
|---|---|
| Integrity | No verification shortcut, undisclosed conflict, or ledger adjustment without evidence and approval. |
| Trust & transparency | Explain verification status, score, fees, delivery evidence and dispute decisions plainly. |
| Customer fairness | Protect both buyer and legitimate seller through evidence, consistent policy and timely resolution. |
| Security & privacy | Minimise sensitive data, restrict access and retain evidence lawfully. |
| Accountability | Every high-impact decision has an owner, rationale, audit trail and appeal path. |
| Inclusion | Serve SMEs and mobile-first customers through simple, English/Swahili, low-bandwidth operations. |

| Objective | Year-1 business target | Strategic rationale |
|---|---:|---|
| Verified supply | 5,000 approved sellers; 3,000 active | Creates trusted selection and a defensible verification dataset. |
| Buyer adoption | 250,000 MAU | Validates consumer trust and marketplace liquidity. |
| GMV | KES 2B cumulative | Demonstrates commercial demand. |
| Trust performance | ≤0.3% confirmed fraud; ≥97% escrow success | The brand promise and primary moat. |
| Operations | ≤72h median disputes; ≥95% KYB within 48h | Converts the promise into a repeatable service. |
| Economics | Positive unit economics by month 18 | Funds durable verification and buyer protection. |

### 1.3 Opportunity, advantage and growth thesis

Kenyan commerce is mobile-money-native but much online trade occurs through unverified social channels, where a buyer cannot distinguish a genuine merchant from an imitation and prepayment is hard to recover. TM bridges that gap with local payment rails, Kenya-specific KYB, transparent logistics, and binding redress. Unlike ad-led or listing-only platforms, its revenue is trust-aligned: transaction commission, escrow fee, verification fee, then seller tooling and verified-only promotion.

The defensible advantage is an operating system—not a badge: verified legal/entity evidence, delivery and dispute history, Trust Scores earned through behaviour, financial reconciliation, and regulatory/courier partnerships. Expected growth sequence is Nairobi category density → national Kenya coverage → escrow/verification APIs and Uganda → Tanzania/Rwanda → pan-African expansion only after country-specific legal, payments and fulfilment readiness.

## 2. Company structure

```mermaid
flowchart TD
 B[Board of Directors]-->CEO
 CEO-->COO
 CEO-->CTO
 CEO-->CFO
 CEO-->CMO
 CEO-->GC[General Counsel / Compliance]
 COO-->OPS[Marketplace Operations]
 COO-->VER[Verification & Field Operations]
 COO-->CX[Customer Experience]
 COO-->LOG[Logistics Partnerships]
 COO-->FIU[Fraud Investigation Unit]
 CTO-->ENG[Engineering & Product]
 CTO-->SEC[Security, SRE & Data]
 CTO-->AI[Analytics & AI]
 CFO-->FIN[Finance, Treasury & Internal Control]
 CMO-->MKT[Marketing, Growth & Sales]
 CEO-->HR[People & HR]
 GC-->DPO[Compliance, Privacy & Regulatory Affairs]
```

| Function | Accountability and reporting |
|---|---|
| Board | Approves strategy, risk appetite, senior appointments, annual plans; Audit/Risk Committee independently oversees escrow, security and compliance. |
| CEO | Owns mission, P&L, capital, regulator and board relationships; resolves cross-functional priorities. |
| COO | Owns seller lifecycle, delivery quality, CX, fraud operations and operational SLAs. |
| CTO | Owns product delivery, engineering, reliability, data, AI and technical security controls. |
| CFO | Owns treasury, ledger integrity, reconciliation, tax, reporting and financial control. |
| CMO | Owns brand, buyer/seller acquisition, lifecycle growth and commercial sales. |
| General Counsel/DPO | Owns legal interpretation, contracts, privacy, consumer protection and regulatory engagement; independently escalates material non-compliance. |

No person may both approve a seller and release its funds, create and approve a financial adjustment, or deploy and approve a high-risk production configuration. The Fraud Investigation Unit may recommend freeze/review; it may not unilaterally disburse or alter the ledger.

## 3. Department operating model

| Department | Purpose, daily work and core KPIs | Interfaces / principal systems |
|---|---|---|
| Operations & logistics | Assure fulfilment, courier SLA, exceptions and marketplace quality. Daily: order/delivery exception review, courier capacity, POD audits. KPIs: on-time rate, first-attempt success, delivery time, cost/order. | Courier portal, tracking dashboard; works with CX, finance, fraud, sellers. |
| Verification | Advance legitimate sellers through progressive trust levels and monitor continued eligibility. Daily: identity/liveness review, KYB triage, document checks, field visits, risk escalation, re-verification. KPIs: 48h SLA, false approval ≤1%, quality-review pass rate, Level 2-to-Level 3 conversion. | KYB vault/queue; works with compliance, fraud, field ops. |
| Finance & treasury | Safeguard escrow, settle funds, reconcile providers, tax/report. Daily: opening/closing ledger, exception investigation, payout/refund approval. KPIs: zero unexplained variance, payout accuracy 100%, refund SLA. | Ledger, M-Pesa reports, ERP/BI; works with legal, operations. |
| Customer experience | Resolve buyer/seller needs empathetically and accurately. Daily: chat/email/phone tickets, identity verification, policy guidance/escalation. KPIs: response time, CSAT ≥4.5/5, resolution time, reopen rate. | CRM/knowledge base; works with dispute, operations, product. |
| Fraud investigation | Detect, investigate and prevent seller, buyer, courier, collusive and AML abuse. KPIs: confirmed fraud, detection precision, investigation SLA, loss recovery. | Risk queue, cases, audit events; works independently with verification/finance/security. |
| Engineering, product & AI | Provide safe, reliable services and decision support. Daily: delivery, incident response, quality/risk review. KPIs: uptime, latency, escaped defects, model/rule quality. | Product analytics, CI/CD, observability; serves all departments. |
| Security & SRE | Protect systems/data and operational resilience. KPIs: critical remediation time, detection/response time, backup/DR success. | SIEM, IAM, cloud controls; partners with DPO and CTO. |
| Legal, compliance & DPO | Ensure CBK/CAK/ODPC/KRA/AML and consumer-policy alignment; manage contracts and complaints. KPIs: audit findings, regulatory deadlines, privacy request SLA. | Legal register, contract/consent systems. |
| Marketing, sales & partnerships | Build trusted demand/supply and partner channels. KPIs: CAC, conversion, qualified seller pipeline, partner revenue, brand trust. | CRM, campaign analytics; works with COO and product. |
| People & HR | Hire, train and retain trusted operators; background-check sensitive roles. KPIs: time-to-hire, completion of training, regretted attrition. | HRIS/LMS; supports all teams. |

Each department produces a weekly KPI and risk report. COO runs daily operating review; CEO runs weekly business review; Board Audit/Risk Committee receives monthly escrow, fraud, security, compliance and material-incident reporting.

## 4. Seller verification business process

### 4.0 Progressive trust operating model

Seller onboarding is staged so legitimate businesses can start setup work before full business approval while buyers remain protected. Level 0 visitors can browse only. Level 1 verified customers can buy, review completed orders and report suspicious listings. Level 2 basic sellers complete phone/email, National ID and liveness checks; they may create a business profile and product drafts but cannot publish. Level 3 business verified sellers can publish, receive orders and build Trust Score. Level 4 physically verified sellers earn an on-site verification badge and higher trust-based limits. Level 5 trusted merchants earn premium benefits through sustained performance, compliance and low dispute rate.

Operations must measure conversion, abandonment, false approval, review backlog and fraud by level. Trust levels are downgraded or suspended when documents expire, inspections fail, adverse events occur, dispute rate exceeds policy, or compliance review requires restriction. No commercial team may sell a trust level; levels are evidence-based operational states.

### 4.1 Operating workflow

```mermaid
flowchart TD
 A[Level 1 verified customer chooses seller mode]-->B[National ID + liveness]
 B--pass-->C[Level 2 basic seller: profile and drafts]
 B--fail-->D[Request correction or risk review]
 C-->E[Submit business documents, location and payout evidence]
 E--missing/invalid-->F[Request information: 14 days]
 E--complete-->G[ID, KRA and business-registry validation]
 G-->H[Risk score and officer assignment]
 H-->I{Decision authority}
 I--standard approve-->J[Level 3 business verified]
 I--reject/request info-->K[Decline or request information]
 I--high risk/category-->L[Senior review or field visit required]
 L-->M[GPS/time evidence, premises and inventory inspection, owner interview]
 M-->N[Level 4 physically verified if approved]
 J & N-->O[Monitor for Level 5 trusted-merchant eligibility]
```

### 4.2 Controls and decisions

1. Application intake confirms the actor's current level, legal type, authorized owner, category, address, contact, payout destination and required documents. The system/agent rejects incomplete submissions but preserves a draft.
2. Documentary checks validate National ID, business registration (BN-2/certificate/CR12/deed as applicable), KRA PIN, director/partner authority, and recent bank/M-Pesa evidence. Failures are classified as missing, inconsistent, unverifiable or suspected forged.
3. Risk tier is based on category, transaction value, entity age, address/payout match, prior associations, document anomalies and external signals. It prioritizes review; it never alone approves a business.
4. Physical verification is mandatory for micro-enterprises, high-risk categories, adverse/ambiguous signals, and periodic sampling. An officer collects consented GPS/time evidence, externally visible premises evidence, inventory/supplier evidence, owner interview and safety observations. No visit may involve coercion or public disclosure of sensitive evidence.
5. Officer report has checklist results, evidence links, discrepancies, risk recommendation and explicit decision rationale. Standard cases use one authorized officer; high-risk, pharma/electronics or adverse cases require senior second review.
6. Level 3 approval activates permitted categories and a Trust Score of 50. Rejection gives a specific, lawful reason and reapplication path after 30 days. Request-information cases expire after 14 days. Material fraud is referred to FIU/legal.
7. Level 4 requires approved field evidence. Level 5 requires strong order history, low dispute rate, high ratings and compliance review; benefits are removed when eligibility falls below policy.
8. Re-verification occurs annually; enhanced categories and high-risk sellers receive periodic/surprise inspection as policy permits. Expiry suspends public listings and payout changes until resolved; existing buyer obligations remain managed.

**Verification SLAs:** completeness confirmation ≤4 business hours; standard decision ≤48 hours; field visit scheduling ≤5 business days; high-risk decision ≤5 business days. Quality assurance samples at least 10% of approvals weekly; an officer may not approve more than 25/day.

## 5. Customer purchase process

```mermaid
flowchart TD
 A[Register with OTP]-->B[Search/filter verified products]
 B-->C[Review verification, score, policies and reviews]
 C-->D[Cart and address]
 D-->E[M-Pesa payment]
 E-->F[Escrow HELD; seller notified]
 F-->G[Seller packs; courier pickup and tracking]
 G-->H[POD and customer inspection]
 H-->I{Accept / no action / reject}
 I--accept or 72h-->J[Release to seller T+1]
 I--reject/dispute within 7d-->K[Freeze escrow and investigate]
 K-->L[Refund, partial result, or release]
```

The buyer sees the seller’s verification level, Trust Score drivers, review quality, price, delivery estimate, return/dispute terms and all fees before payment. Successful M-Pesa collection creates HELD escrow—not seller revenue. Seller must fulfil within the shown handling commitment. Courier receives only necessary delivery details and captures POD. Buyer may confirm receipt; if inactive, escrow auto-releases 72 hours after delivery. A buyer who identifies an eligible problem has seven days to open a dispute; service staff must not ask the buyer to settle off-platform.

## 6. Dispute management

### 6.1 Case types and decision standard

Eligible claims: non-delivery/late delivery, wrong or missing item, material mismatch, damage/defect, counterfeit allegation, courier misconduct, seller fraud and buyer fraud. The question is not who complains first; it is what admissible evidence and policy show. The default bias is buyer-favourable for non-delivery without valid POD and seller-favourable for a documented delivery where buyer fraud is established; quality cases are evidence-based.

### 6.2 Workflow and SLAs

1. Buyer submits category, explanation and evidence within seven days. Escrow freezes immediately and a case owner is assigned.
2. Case intake preserves the listing snapshot, order timeline, payment/ledger state, tracking/POD, communications and uploaded evidence. Files are malware-scanned and chain-of-custody logged.
3. Seller has 48 hours to submit a response/evidence. Non-response defaults buyer-favourable unless abuse evidence exists.
4. Dispute officer assesses objective evidence, may request courier/seller/buyer clarification, and consults FIU for fraud/counterfeit allegations. Officer has no financial conflict with the parties.
5. Decision within 72 hours of seller response (or initiation without response) is full refund, partial refund/release, release to seller, replacement/return process where appropriate, or fraud escalation. Finance executes authorized refund within 48 hours; release follows normal payout control.
6. Parties receive written rationale, outcome, Trust Score consequence and one appeal right within seven days. A different senior officer decides appeal; it is final internally. Repeated patterns trigger seller/buyer/courier investigation.

## 7. Business Trust Score

The Trust Score is a transparent 0–100 business-performance signal, not a paid advertising product. Approved sellers start at 50. Daily calculation and material-event recalculation use a versioned, auditable formula:

`Score = 0.20V + 0.25D + 0.25R + 0.15H + 0.05T + 0.10S − P`

| Factor | Calculation concept | Governance |
|---|---|---|
| V: verification depth | standard/enhanced/enterprise evidence and current status | 20%; no score for expired/failed KYB |
| D: delivery performance | on-time, successful POD-backed orders, weighted recency | 25%; adjusts for proven courier fault |
| R: customer ratings | verified-purchase rating, volume and review integrity | 25%; fake/removed reviews excluded |
| H: dispute/refund history | rate, severity and upheld outcomes | 15%; partial outcomes weighted |
| T: tenure | sustained compliant months and order consistency | 5%; no benefit for inactive account age |
| S: responsiveness | enquiry/dispute response-time compliance | 10% |
| P: penalties | confirmed fraud, material policy breach, repeated late delivery | versioned; human review for large penalties |

Tiers: New Verified 50; Trusted 70–84; Excellent 85–94; Elite 95–100. Score below 40 suspends listings pending review; below 25 suspends account. Rewards include featured-placement eligibility at ≥70 and commercially approved fee benefits—not preferential dispute treatment. Every material score change has a seller-visible explanation and an appeal path for factual data errors.

## 8. Customer support

TM operates authenticated in-app/live chat, phone, email and a searchable English/Swahili knowledge base. A ticket records identity verification, category, order/case link, owner, actions, consent and outcome. Agents never approve KYB, release escrow or expose another user’s record.

| Priority | Examples | First response / target resolution | Escalation |
|---|---|---|---|
| P0 Critical | ledger/payout breach, active fraud, safety threat, major outage | 15 min / incident-managed | Security, finance, FIU, legal, executive incident lead |
| P1 High | payment held incorrectly, no delivery, account takeover | 15 min chat / 24h | Ops/dispute/security |
| P2 Normal | tracking, listing, standard verification query | 4h / 48h | Functional team |
| P3 Low | education, feedback, feature request | 1 business day / 5 business days | Knowledge base/product |

Support quality assurance samples tickets weekly; root-cause themes feed product/operations changes monthly.

## 9. Finance operations

### 9.1 Financial model and controls

Revenue comprises seller commission (standard 5%), buyer escrow fee (1.5%, KES20–500), KYB fees, then subscriptions/promotions only for eligible verified sellers. These fees never alter the obligation to resolve disputes fairly.

Escrow funds are segregated from operating funds and represented in an immutable double-entry ledger. On payment, a liability to buyer/escrow is recorded; on release, seller payable, commission and escrow-fee entries are recognized; on refund, liability is settled to buyer. Finance reconciles provider reports, bank positions and ledger balances daily; any unexplained variance is a P0 finance/security incident and blocks affected payouts.

| Process | Owner/control | SLA |
|---|---|---|
| Payment collection and callback matching | Automated process; finance exception review | Same day |
| Escrow balance reconciliation | Finance preparer + independent approver | Daily |
| Seller payout | Release-triggered; payout batch under maker-checker | T+1 business day |
| Refund | Approved dispute outcome; maker-checker threshold controls | ≤48 hours |
| Tax | VAT/withholding assessment, KRA-compliant invoices/reports, CPA review | Monthly/filing schedule |
| Reporting/audit | GMV, revenue, escrow, aged holds, fraud loss, payout exceptions | Daily/monthly/quarterly audit |

No manual journal, refund, payout-destination change or financial override may be both initiated and approved by the same individual. Maintain statutory records for at least seven years and obtain legal confirmation on escrow licensing/structure before launch.

## 10. Risk management

| Risk | Early indicator | Mitigation and owner |
|---|---|---|
| Escrow regulatory uncertainty | CBK/legal queries, policy change | Segregated accounts, licensed-partner structure, legal opinion and regulator engagement — GC/CFO. |
| Ledger/payment failure | mismatch, callback backlog, payout errors | Double-entry ledger, idempotency, daily reconciliation, provider redundancy and incident plan — CFO/CTO. |
| Forged KYB/insider approval | anomalous approvals, document patterns | Multi-source checks, field visits, QA sampling, officer limits, rotation, audit — COO/FIU. |
| Buyer/seller/courier collusion | repeated linked parties/POD anomalies | Evidence controls, network analysis, independent investigation — FIU. |
| Data breach/account takeover | unusual access/OTP failures | MFA, encryption, device controls, SOC response and notifications — CTO/DPO. |
| Courier quality/capacity | missed SLAs, damage, failed first attempts | Partner scorecards, SLA remedies, multi-partner coverage, POD audit — COO. |
| Liquidity chicken-and-egg | low search-to-order, inactive sellers | Anchor categories/sellers, Nairobi density, buyer incentive caps — CMO/COO. |
| Reputational event | high-profile complaint/media spike | transparent facts, victim-care policy, independent review and corrective action — CEO/GC. |
| Counterfeit/regulated goods | category complaints/takedowns | enhanced category verification, brand/authority reporting, suspension — COO/GC. |
| Unit-economics pressure | CAC/LTV deterioration, cost/order growth | monthly pricing/cohort review, automation without control erosion — CFO/CMO. |

Risk owners maintain a register with likelihood, impact, treatment, due date and residual-risk acceptance. Material incidents are reviewed within five business days and reported to the Board according to the escalation policy.

## 11. Marketing, growth and partnerships

### 11.1 Launch sequence

1. Recruit 100 anchor sellers in high-trust-demand categories (electronics, home, fashion) through SME associations and field onboarding; do not market unavailable supply.
2. Validate checkout, delivery and disputes in a controlled Nairobi pilot; publish observed service commitments only after attainment.
3. Launch the brand promise—“Shop with Confidence”—with plain-language escrow education, visible verified-seller evidence and first-three-transaction escrow-fee waiver.
4. Scale buyer acquisition locally through search/social, community referrals, employer/community partnerships and category-led campaigns; optimize for second purchase, not installs alone.

### 11.2 Channels and rules

| Channel | Objective | Guardrail |
|---|---|---|
| Seller acquisition | SME events, associations, field agents, sales | Never promise approval; fee/policy clarity before application. |
| Buyer acquisition | Digital education, referral credit, campus/community campaigns | No misleading “guaranteed” claims beyond published policy. |
| Influencers/affiliates | Trust education and tracked acquisition | Disclose compensation; promote verified listings only; contractual brand safety. |
| Referrals | Word-of-mouth, second purchase | Reward only valid completed orders; anti-abuse checks and caps. |
| Government/regulators | Credibility, consumer protection alignment | MOU/support never substitutes legal compliance or independent decisions. |
| Banks/payments/logistics | Reliable rails, distribution, insurance/finance future options | SLAs, data-processing terms, continuity and dispute responsibilities. |

Phase 2 adds seller subscriptions, targeted promotions, iOS and nationwide logistics only after Phase-1 availability, service and trust KPIs remain stable for 60 days. Country expansion requires separate market/legal/payments/KYB/courier readiness approval, localized data-protection assessment and Board investment case.

## 12. Success metrics, governance and recommendations

| Area | KPI and target | Cadence / owner |
|---|---|---|
| Growth | MAU 250k; 5,000 verified sellers; 3,000 active; 100k listings | weekly/monthly — CMO/COO |
| Commercial | KES2B GMV, KES120M revenue, AOV KES3,500, CAC ≤KES200, LTV/CAC ≥7.5x | weekly/monthly — CFO/CMO |
| Trust | fraud ≤0.3%, escrow success ≥97%, false approvals ≤1%, avg score ≥65 | daily/weekly — COO/FIU |
| Service | disputes ≤3%, median ≤72h, KYB SLA ≥95%, CSAT ≥4.5/5 | daily/weekly — COO |
| Logistics | first-attempt success ≥90%, fulfilment ≥95%, Nairobi delivery ≤72h | daily — COO |
| Financial/control | reconciliation variance 0, payout accuracy 100%, refunds ≤48h | daily — CFO |
| Product/reputation | ≥99.9% uptime, NPS ≥50, M1 retention ≥35% | continuous/monthly — CTO/CMO |

### Recommendations and decision gates

1. Before accepting public escrow funds, obtain written legal and payment-partner confirmation of the compliant operating structure, segregated account design, refund mechanics and reporting obligations.
2. Establish the independent finance-control, DPO/compliance and FIU functions before scale marketing; their escalation route must reach the Board Audit/Risk Committee without operational interference.
3. Fund verification field capacity and courier quality management as core product costs, not discretionary overhead. These are the visible proof of the brand.
4. Launch only after a controlled pilot proves daily reconciliation, signed payment callbacks, POD quality, dispute workflow and incident response. Publish transparent monthly trust metrics once statistically meaningful.
5. Use an explicit country-launch checklist: regulatory permission, local entity/partners, payment settlement, KYB sources, delivery coverage, data-protection assessment, consumer-redress process and Board approval.

**End of BRD**
