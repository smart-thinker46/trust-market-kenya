# Trust Market — Artificial Intelligence Engineering Handbook

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft — Foundation Phase |
| Date | 31 July 2026 |
| Classification | Internal — Confidential |
| Related docs | PRD, SRS, SAD, DDD, TSED, SBVED, OLED, CED, OCED, PEH |

## 1. AI philosophy, scope and non-negotiable limits

AI improves trust, safety, discovery and operational efficiency; it is not an authority for financial movement, legal conclusions, verification approval, permanent enforcement or dispute outcomes. Phase 1 uses deterministic rules, approved retrieval and analyst review. Statistical/ML models progress only through governed offline evaluation, shadow use, monitored limited rollout and rollback capability.

Responsible AI principles: lawful purpose/data minimisation; human accountability for material outcomes; explainability proportional to impact; bias/error testing by relevant non-protected cohorts/language/category; privacy and retention controls; model/data lineage; continuous monitoring; clear user-facing disclosure where AI materially assists an interaction; and accessible human escalation. A model’s confidence is uncertainty about its prediction, not a statement of truth or user guilt.

No AI output alone may release/refund/freeze funds, post a ledger entry, approve/reject KYB, permanently suspend an account, decide a dispute, determine statutory rights or expose another person’s data. High-impact outputs are advisory, time-bound, source-linked and reviewable. Models fail safely to rules, queue or “insufficient information,” never silently invent an answer.

## 2. Architecture and data lifecycle

```mermaid
flowchart LR
 Domains[Versioned domain events & approved data] --> Lake[Governed lake / warehouse]
 Domains --> Online[Approved online feature service]
 Lake --> Curate[Curated datasets & labels]
 Curate --> Train[Offline train/evaluate]
 Train --> Registry[Model registry / approval]
 Registry --> Serve[Inference service]
 Online --> Serve
 Serve --> Decision[Rules + human queues / product read models]
 Serve --> Logs[Prediction, latency & audit logs]
 Decision --> Feedback[Human outcome / correction feedback]
 Feedback --> Curate
 Logs --> Monitor[Quality, drift, cost & fairness monitoring]
```

Authoritative operational databases publish committed, minimised events via outbox. The lake/warehouse is a derived analytical store, partitioned by event time and access class; it never becomes financial/order/KYB truth. Feature definitions are versioned, ownership-tagged and point-in-time correct. Training uses curated, purpose-approved snapshots with lineage to source version, label definition, extraction time, consent/retention basis and quality report. Online inference reads only approved low-latency features; unavailable/freshness-failed features trigger conservative fallback.

## 3. Model catalogue and delivery path

| Capability | Initial method → later model | Inputs / output | Human/product control |
|---|---|---|---|
| Account, seller, buyer, payment and collusion risk | rules/graph signals → calibrated risk classifier | session/device/velocity, transaction, verified case outcomes; risk band/reasons | queue/reversible friction; T&S/Finance authority decides action. |
| Identity/document assistance | quality/rules/OCR → CV classifiers | document class, OCR consistency, tamper/liveness assist; confidence | verifier reviews originals; never automatic KYB verdict. |
| Listing/product risk | rules/image hashes → multimodal classifiers | duplicate/attribute/price/category/image quality/counterfeit indicators | moderation/product-verification queue. |
| Review/content integrity | rules/NLP → language-aware classifiers | verified-review text/media/behaviour; spam/toxicity/manipulation confidence | quarantine/queue; human moderation outcome. |
| Delivery/trust forecasting | cohort statistics → calibrated prediction | promised window, preparation/courier history, order features; delay/dispute/risk confidence | proactive notification/operations prioritisation; policy still decides refunds. |
| Search | lexical/filter → semantic retrieval/ranking | query, catalog facts, safe aggregate behaviour; ranked results | trust/policy eligibility filters apply before/after rank. |
| Recommendations | rules/cohort → candidate/ranker | product/category/seller eligibility, consented aggregate interaction; candidates | sponsored/eligibility disclosure; no sensitive inference. |
| Support AI | approved retrieval/templates → grounded assistant/summarizer | published knowledge + scoped order/case facts; answer/summary with citations | no state changes; agent/user verifies facts. |

## 4. Fraud, trust and document assistance

Fraud features are action- and entity-specific: device/session novelty; authentication velocity; verified identity/business linkage; account/business/payout graph relationship; order/payment/refund velocity; delivery/POD/GPS consistency; listing/image/price anomalies; review/conversation coordination; and confirmed historical outcomes. Labels distinguish confirmed fraud, policy violation, benign activity, unresolved allegation, reviewer error and unknown—unknown is never silently treated as fraud. Data leakage controls exclude post-decision facts from training features.

Risk inference records `{subject, action, prediction, calibrated confidence, band, reason_codes, feature_set_version, model_version, generated_at, expiry}`. Thresholds are policy-versioned: low permits normal flow; medium adds education/friction; high enters human review/temporary permitted control; critical requires corroboration and authorised decision. Evaluate precision/recall, calibration, false-positive harm, time-to-review and loss prevented by category/language/region cohorts without using protected traits for decisioning.

Document workflow: secure upload → malware/MIME/digest validation → document classification/OCR/quality → consistency and forgery/manipulation indicators → optional selfie/liveness assistance → verifier workspace with original, derived findings and confidence → human decision/audit. OCR is not a source of truth; low quality, unsupported document, mismatch or adversarial image goes to manual handling. Original biometric/KYB material has the strictest purpose, access and retention controls and is never used to train unrelated recommendation/search models.

## 5. Product, vision, NLP, search and recommendations

Product/vision pipelines use image hashing/embedding for duplicate candidates; category/attribute extraction; image/description quality; counterfeit/serial/price anomaly signals; storefront/packaging/damage assistance. They return candidates/confidence/explanation codes, not authenticity guarantees. Human product verification remains required for Verified Product badges. Adversarial/edited images are retained as restricted samples only where lawful and needed for security evaluation.

NLP supports language detection, translation assistance, intent/entity/complaint classification, review spam/toxicity/harassment, sentiment as analytics only, conversation summarisation and suggested support replies. English/Swahili coverage is validated separately; code-switching, slang, low-literacy phrasing and adversarial obfuscation are explicit test sets. Offensive-language scores do not equal user intent and require policy/context review.

Search begins with catalog lexical retrieval, typo correction, synonyms, filters and eligibility rules. Semantic retrieval/ranking is introduced only with relevance evaluation, safe query logging and clear fallback. Query understanding cannot bypass category/legal/verification/prohibited-listing filters. Recommendations start with new arrivals, trending, related and category rules using approved product facts; personalised feed/ranking requires consented interaction data, cold-start defaults, diversity/frequency limits and no inference of sensitive traits. Ranking always honours seller/listing eligibility, Trust policy and user controls before personalisation.

## 6. Support AI and operational forecasting

Support assistant retrieval is restricted to approved, locale-aware knowledge articles plus caller-authorised order/verification/case facts. It cites/links sources, separates facts from guidance, discloses automation, rejects prompt-injection/data-exfiltration instructions and escalates on uncertainty, safety, financial/legal matters or user request. Case/chat summaries cite source messages/events/evidence, preserve conflicting statements and uncertainty, and never recommend a case or money outcome.

Forecasting may predict delivery-delay risk, dispute likelihood, seller health trend, support volume/priority and satisfaction risk. Outputs drive early communication, staffing and review prioritisation; they do not alter escrow, score, badge or enforcement policy without the owning domain’s independently defined rules. All forecasts show horizon, confidence, input freshness and baseline comparison.

### 6.1 AI Trust Advisor and Scam Warnings

The buyer-facing **AI Trust Advisor** converts objective, privacy-safe platform evidence into clearly labelled AI-generated insights. It may state, for example, that a seller has delivered similar items on time, that a price falls within an observed comparable-listing range, or that confirmed complaint rates are lower than the relevant marketplace cohort. Every insight links to the Trust Passport or “How this was calculated” explanation, names its calculation period/sample coverage/confidence, and uses neutral language. It must not claim a product is genuine, guarantee safety/delivery, hide adverse evidence, expose competitor/private data, or turn a sparse dataset into a confident recommendation.

**AI Scam Warnings** are contextual buyer-assistance notices triggered by explainable rules/models: unusually low comparable price, recent key-business-profile change, listing evidence mismatch, unusual delivery/policy signal or known scam pattern. A warning identifies the concern and a safe next step (review Trust Passport, inspect verification, use escrow, report concern). It is not an accusation and normally does not block checkout; a restriction only arises from an independent platform policy/control. Warning copy, trigger version, displayed evidence class, user dismissal and subsequent outcome are audited so false-positive harm and warning fatigue can be monitored.

### 6.2 AI Operations Assistant

The internal **AI Operations Assistant** translates authorised natural-language questions into governed, read-only analytics/query plans and grounded summaries. It can answer questions such as “sellers whose Trust Score dropped more than 10 points this month,” “escrow transactions pending release more than 72 hours,” or “today’s top complaint themes,” but only through metric definitions and data sources allowed to that staff role. It displays applied filters, as-of time, source links, aggregation/caveats and a preview before export; the user can inspect the underlying authorised records.

The assistant cannot execute commands, alter policies, approve/release/refund funds, create enforcement outcomes, bypass row/column permissions, infer unapproved fields, or access raw sensitive evidence merely because it was requested in natural language. Query generation is parameterised/allow-listed, tenant/scope constrained, rate-limited, logged and tested against prompt injection/data exfiltration. Ambiguous, broad or inaccessible requests are clarified, safely aggregated or refused. High-risk reports/exports retain normal approval, classification and audit controls.

## 7. MLOps, governance and security

Every experiment/model has owner, intended use, prohibited uses, data card, model card, feature/label definitions, training code/environment digest, dataset snapshot, evaluation, risk assessment, privacy review, approval, deployment state and rollback plan. Registry states: `development → evaluated → shadow → limited → approved → retired`; only approved signed artifacts serve production. Canary/shadow deployments compare latency, output distribution, quality and human override before exposure. A/B testing never exposes participants to reduced financial/safety protections and requires experiment approval/stop criteria.

Monitor data/schema/freshness drift, feature distribution, prediction distribution, calibration, precision/recall/F1 where labels mature, false positives/negatives, override/appeal rate, latency/availability/cost, prompt safety, user outcomes and fairness/error disparity. Alerts quarantine a model, switch to prior approved version/rules, or disable its feature flag. Retraining is scheduled only after data-quality, label, drift, bias, leakage, security and approval gates pass—not merely because new data exists.

AI security: service-to-service authentication/authorisation, scoped rate limits, input/output schema validation, prompt-injection isolation, retrieval allow-lists, content sanitisation, tenant/case-scoped context, output redaction, adversarial image/text testing, data-poisoning/provenance checks, signed artifacts, secrets isolation, model/inference audit and abuse monitoring. Training/inference logs minimise/obfuscate PII; raw sensitive data cannot enter external model providers without approved data-processing, residency, retention and security review.

## 8. Data model and APIs

| Entity | Core constraints |
|---|---|
| `ai.model_registry`, `ai.model_versions`, `ai.model_approvals` | owner/intended/prohibited use, artifact digest, data/model card, state and signed approval; one active version per deployment target. |
| `ai.feature_definitions`, `ai.feature_snapshots`, `ai.dataset_versions`, `ai.training_jobs` | point-in-time definition/source/quality/retention and reproducible training lineage. |
| `ai.predictions`, `ai.inference_logs`, `ai.feedback`, `ai.evaluation_metrics` | subject/action/version/confidence/reason/output, latency/cost, human outcome/correction and time-window evaluation; partitioned/restricted. |
| `ai.review_analysis`, `ai.image_analysis`, `ai.document_analysis`, `ai.search_analytics`, `ai.recommendation_impressions` | domain-specific advisory results, source references, model version and human disposition. |
| `ai.ai_audit_events`, `ai.drift_alerts`, `ai.experiments` | immutable deployment/access/override, monitoring alert and approved experiment/stop criteria. |

Inference is normally invoked internally through domain contracts. Externally visible APIs are product APIs, not generic model endpoints:

| Endpoint | Contract |
|---|---|
| `POST /v1/internal/fraud-assessments` | authorised domain action/context → versioned advisory band/reason codes/expiry; no enforcement command. |
| `POST /v1/internal/document-analysis` | secure evidence reference → OCR/quality/tamper assist result for verifier queue. |
| `GET /v1/search` | query/filters/page → policy-filtered ranked results with lexical fallback. |
| `GET /v1/recommendations` | authorised context → eligible candidates/why label; consent and rate controls. |
| `POST /v1/reviews/{id}/analysis` | review reference → moderation recommendation/confidence, not final status. |
| `POST /v1/support/assistant/messages` | scoped user message → grounded answer/citations or human escalation. |

## 9. Validation and phased implementation

Validation comprises schema/data-quality tests; reproducibility/lineage tests; offline temporal holdout evaluation; label and leakage audit; calibration and threshold tests; English/Swahili/category/cohort error analysis; adversarial text/image/prompt tests; latency/load/cost tests; security/access/PII tests; human-factor review; shadow comparison; limited rollout with stop criteria; and rollback rehearsal. Production labels are delayed and noisy: evaluation windows distinguish provisional from adjudicated outcomes.

| Phase | Delivery | Exit criteria |
|---|---|---|
| 1 — MVP | deterministic fraud rules, deterministic Trust Score, filter/lexical search, basic non-personalised recommendations, manual moderation and AI-ready event/data/registry foundation | lineage, access, audit, fallback and human queues working; no data-poor advanced model claims. |
| 2 — growth | review/case summarisation, AI-assisted support, smarter search, delivery prediction and risk-scoring assistance in shadow/limited rollout | offline/online quality, language/error analysis, analyst feedback and warning-false-positive gates pass. |
| 3 — scale | personalised recommendations, counterfeit/damage vision, advanced calibrated fraud, forecasting and read-only AI Operations Assistant | model cards, threshold/appeal controls, authorisation security, drift/rollback and sustained data-quality evidence approved. |
| 4 — optimisation | graph/multimodal expansion only where useful | security, fairness, cost and sustained business-value evidence. |

## 10. Non-negotiable invariants

1. AI never replaces the ledger, payment reconciliation, legal policy or authorised human decision.
2. Every prediction is attributable to versioned data/features/model, time and permitted purpose.
3. Sensitive identity/KYB/evidence data never trains unrelated consumer models.
4. A model may be disabled or rolled back independently of domain truth.
5. User-visible AI content is grounded, scoped, safe and escalates uncertainty.
6. No model reaches production without monitored fallback, owner, model card, security/privacy review and rollback.
7. Model quality includes harm, calibration, bias/error and operational outcomes—not only aggregate accuracy.
