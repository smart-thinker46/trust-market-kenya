# TRUST MARKET
## Product Requirements Document (PRD)

**Tagline:** Shop with Confidence.

**Document Title:** Trust Market — Enterprise Product Requirements Document  
**Document Version:** 1.0  
**Status:** Draft — Foundation Phase  
**Classification:** Internal — Confidential  
**Prepared By:** Cross-Functional Product & Architecture Team  
**Date:** July 30, 2026  
**Target Audience:** Engineering (100+), Product, Design, Operations, Legal, Finance, Executive Leadership, Investors, Government Partners

---

## REVISION HISTORY

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | 2026-07-15 | Product Team | Initial outline and problem framing |
| 0.5 | 2026-07-25 | Architecture Team | Added technical dependencies and risk matrix |
| 1.0 | 2026-07-30 | Full Cross-Functional Team | Complete enterprise PRD — Phase 1 Kenya foundation |

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Glossary](#2-glossary)
3. [Business Objectives](#3-business-objectives)
4. [Problem Statement](#4-problem-statement)
5. [Vision Statement](#5-vision-statement)
6. [Mission Statement](#6-mission-statement)
7. [Core Values](#7-core-values)
8. [Target Users & Personas](#8-target-users--personas)
9. [Business Model](#9-business-model)
10. [Competitor Analysis](#10-competitor-analysis)
11. [Unique Selling Proposition (USP)](#11-unique-selling-proposition-usp)
12. [Feature List](#12-feature-list)
13. [Feature Specifications](#13-feature-specifications)
14. [Business Rules](#14-business-rules)
15. [Success Metrics & KPIs](#15-success-metrics--kpis)
16. [Risk Assessment](#16-risk-assessment)
17. [Project Roadmap](#17-project-roadmap)
18. [Requirements](#18-requirements)
19. [Conclusion](#19-conclusion)

---

## 1. EXECUTIVE SUMMARY

Trust Market is a next-generation digital marketplace engineered to eliminate online shopping fraud across Africa, beginning with Kenya in Phase 1. The platform addresses a systemic trust deficit in informal and semi-formal e-commerce channels—Facebook Marketplace, Instagram stores, TikTok Shops, WhatsApp businesses, and unverified standalone websites—by enforcing **verified-business-only selling**, **escrow-protected payments**, **transparent delivery tracking**, and **AI-powered fraud detection**.

### Why Trust Market Exists

Online commerce in Kenya and across East Africa is growing at double-digit annual rates, yet consumer confidence remains structurally impaired. Buyers lose billions of shillings annually to fake stores, non-delivery scams, counterfeit goods, and payment fraud. Legitimate merchants suffer reputational contamination from bad actors operating in the same informal channels. No incumbent marketplace in the region combines **mandatory business verification**, **held-until-delivery escrow**, **integrated dispute resolution**, and **regional payment-rail compatibility** (M-Pesa, Airtel Money, bank transfers, cards) into a single, purpose-built trust infrastructure.

Trust Market is not merely a listing platform. It is a **trust layer** for digital commerce—an operating system that makes honest trade the path of least resistance and makes fraud economically unviable.

### Strategic Positioning

Trust Market occupies the intersection of:

- **Amazon's** operational scale and buyer protection philosophy
- **Shopify's** merchant empowerment and extensibility
- **Stripe's** payment infrastructure and developer-first APIs
- **Uber's** real-time logistics transparency
- **Airbnb's** reputation and review integrity systems
- **Alibaba's** B2B verification and trade assurance
- **Mercado Libre's** regional payment and logistics integration for emerging markets

### Phase 1 Scope (Kenya)

Phase 1 delivers the foundational trust infrastructure: verified seller onboarding, product catalog, escrow checkout, delivery tracking, dispute resolution, admin operations, and baseline AI fraud signals. Expansion to Uganda, Tanzania, and Rwanda follows in Phase 2; pan-African rollout in Phase 3.

### Expected Outcomes (Year 1 Kenya Targets)

| Metric | Target |
|--------|--------|
| Registered verified sellers | 5,000+ |
| Active buyers | 250,000+ |
| Escrow success rate | ≥ 97% |
| Fraud rate (confirmed) | ≤ 0.3% of transactions |
| Dispute resolution SLA | ≤ 72 hours median |
| GMV (Gross Merchandise Value) | KES 2B+ |

---

## 2. Glossary

| Term | Definition |
|------|------------|
| **Trust Market (TM)** | The digital marketplace platform described in this document |
| **Escrow** | A payment holding mechanism where buyer funds are secured by TM until delivery confirmation or dispute resolution |
| **Verified Seller** | A Level 3+ business entity that has passed the required TM KYB gate for public selling |
| **KYB** | Know Your Business — verification of business registration, ownership, and operational legitimacy |
| **KYC** | Know Your Customer — identity verification for individuals (buyers, couriers, officers) |
| **GMV** | Gross Merchandise Value — total value of goods sold through the platform before fees |
| **Trust Score** | Composite reputation metric for sellers based on verification depth, delivery performance, dispute history, and buyer reviews |
| **Progressive Trust Level** | Permission tier from Level 0 to Level 5 that separates browsing, buying, seller setup, publishing, physical verification and trusted-merchant benefits |
| **Verification Officer** | TM employee or contracted agent responsible for reviewing and approving seller applications |
| **Escrow Release** | Transfer of held funds to seller upon successful delivery confirmation |
| **Dispute** | Formal buyer-initiated claim when delivery, quality, or product mismatch occurs |
| **COD** | Cash on Delivery — payment upon physical receipt of goods |
| **M-Pesa** | Safaricom mobile money service dominant in Kenya |
| **SLA** | Service Level Agreement — committed performance threshold |
| **Chargeback** | Reversal of a card payment initiated by the cardholder's bank |
| **AML** | Anti-Money Laundering regulatory compliance framework |
| **PCI DSS** | Payment Card Industry Data Security Standard |
| **API** | Application Programming Interface for third-party integrations |
| **DAU / MAU** | Daily / Monthly Active Users |
| **NPS** | Net Promoter Score — customer loyalty metric |
| **POD** | Proof of Delivery — evidence that goods reached the buyer |
| **SKU** | Stock Keeping Unit — unique product identifier |
| **RBAC** | Role-Based Access Control |
| **2FA / MFA** | Two-Factor / Multi-Factor Authentication |
| **AI Fraud Engine** | ML-powered system detecting anomalous seller, buyer, and transaction patterns |

---

## 3. BUSINESS OBJECTIVES

### 3.1 Primary Objectives

| # | Objective | Rationale | Success Indicator |
|---|-----------|-----------|-------------------|
| BO-1 | Eliminate unverified sellers from public selling | Unverified sellers are the root vector of 80%+ of marketplace fraud in Kenya | 100% of published listings belong to Level 3+ sellers |
| BO-2 | Protect buyer payments via escrow until delivery | Direct M-Pesa and COD expose buyers to total loss on non-delivery | Escrow success rate ≥ 97% |
| BO-3 | Achieve market leadership in trusted e-commerce in Kenya by Year 2 | First-mover advantage in trust-first marketplace positioning | Top-3 marketplace by verified GMV in Kenya |
| BO-4 | Build defensible AI fraud detection capability | Manual review alone cannot scale to millions of users | Fraud detection precision ≥ 95%, recall ≥ 90% |
| BO-5 | Enable legitimate SMEs to compete on equal trust footing | Verified small businesses are displaced by scam pages with fake reviews | 60%+ of sellers are SMEs (< 50 employees) |
| BO-6 | Reduce dispute resolution time vs. informal channels | WhatsApp disputes have no SLA and no binding resolution | Median resolution ≤ 72 hours |
| BO-7 | Generate sustainable revenue through trust services | Trust infrastructure has inherent monetization beyond commissions | Positive unit economics by Month 18 |
| BO-8 | Establish regulatory partnerships in Kenya | Government alignment accelerates adoption and legitimacy | MOU with at least one regulatory body by Phase 2 |

### 3.2 Secondary Objectives

- Reduce counterfeit electronics and pharmaceutical sales through category-specific verification
- Provide transparent delivery tracking comparable to global standards
- Create exportable trust verification API for third-party platforms
- Build seller reputation as a portable, verifiable asset
- Support financial inclusion by enabling verified informal traders to formalize

### 3.3 Progressive trust model

Trust Market uses progressive trust instead of forcing every participant through the same full verification burden on day one. Trust level is separate from role: role defines the actor type, while trust level defines the actions currently allowed.

| Level | Name | Requirements | Core permissions / benefits |
|---|---|---|---|
| Level 0 | Visitor | None | Browse public products and seller trust information. Cannot buy, sell, review or report. |
| Level 1 | Verified Customer | Phone verification and email verification | Purchase products, leave reviews after successful orders, report suspicious listings and manage own profile/orders. |
| Level 2 | Basic Seller | National ID verification, selfie/liveness verification, verified phone and email | Create a business profile, upload KYB drafts and save product drafts. Cannot publish products or receive orders. |
| Level 3 | Business Verified | Approved business registration documents, submitted business location and verification-officer approval | Publish products in approved categories, receive orders, appear in search and build Trust Score. |
| Level 4 | Physically Verified | Successful on-site inspection by a verification officer | Display "Physically Verified Business" badge, qualify for higher visibility, higher transaction limits and premium programs. |
| Level 5 | Trusted Merchant | Strong order history, low dispute rate, high ratings, consistent compliance and no unresolved material risk | Premium badge, priority support, featured-placement eligibility and faster payouts where escrow policy still permits. |

Public buyer surfaces must clearly display the seller's current level and what it means. Lower levels must never be styled as full business verification. Publishing and order acceptance require Level 3 or higher; higher levels add confidence and commercial benefits, not a bypass around escrow, disputes or compliance.

### 3.4 Trust Passport

Every Level 3+ seller receives a public **Trust Passport**: a transparent, evidence-backed profile that explains why the seller is trusted instead of relying on a single badge. The passport is available from product cards, product detail, seller storefront, checkout and order history.

Trust Passport fields:

| Field | Purpose |
|---|---|
| Verification level | Shows current Level 3, Level 4 or Level 5 status and plain-language meaning. |
| Date verified | Shows when current business verification became active. |
| Last physical inspection | Shows Level 4 inspection date where applicable. |
| Business age on platform | Shows how long the seller has operated on Trust Market. |
| Total completed orders | Shows scale of completed, non-fraudulent orders. |
| Delivery success rate | Shows completed/on-time delivery performance and calculation period. |
| Delivery Commitment Score | Shows how reliably the seller meets promised delivery windows, including on-time rate, average delivery time, late percentage, cancellation rate, courier handoff time, packaging quality and reliability trend. |
| Dispute rate | Shows aggregate dispute frequency and status trend, not private case detail. |
| Customer rating | Shows verified-purchase rating and review count. |
| Trust Score | Shows score, tier, last update and score drivers. |
| Response time | Shows seller responsiveness to buyer/order/dispute messages. |
| Return rate | Shows aggregate return rate by calculation period and category context. |
| Verification history | Shows approved, renewed, expired, suspended or revoked events safe for public display. |
| Active badges | Shows current badges and evidence basis. |
| Public verification timeline | Shows identity/business/location/physical verification milestones without exposing private documents. |

The Trust Passport must be generated from auditable platform records, refreshed through events and written as a privacy-safe read model. It must never expose raw ID documents, exact private GPS, payout details, officer notes, internal fraud features or buyer identities. If a metric is new or unavailable, the passport says so plainly instead of inventing confidence.

### 3.4.1 Seller Rating and Trust Score

Seller Rating and Trust Score are separate buyer-visible signals. **Seller Rating** is a 1–5 star customer-satisfaction measure calculated from integrity-filtered, verified-purchase reviews, with its review count and calculation period. **Trust Score** is a 0–100 platform-confidence measure based on verification, delivery reliability, confirmed case outcomes, service and compliance. A high rating must not conceal weak delivery or compliance; a score must not be presented as a customer star rating.

### 3.4.2 Trust Timeline

The Trust Passport includes a public **Trust Timeline** showing material, public-safe trust events in chronological order: verification, physical inspection, re-verification, order milestones and earned/removed badges. It may include a neutral summary of a concluded dispute only where policy permits and never exposes a buyer identity, allegations, evidence, exact location, internal risk signal or unresolved case. Each entry shows its date, current status and factual source.

### 3.4.3 Buyer Trust assessment

Trust Market may maintain a mostly internal, action-specific Buyer Trust assessment to protect sellers and couriers from confirmed fake orders, delivery refusal, return abuse, harassment and payment fraud. It is not public, is never shown as a seller-facing buyer score, uses only relevant verified behaviour, expires/reassesses over time, and provides human review, meaningful notice where restrictions materially affect a buyer, correction and appeal paths. It must not rely on protected characteristics or automatically determine permanent suspension, statutory rights, dispute outcomes or financial decisions.

### 3.6 Delivery commitment policy engine

Trust Market must use a flexible delivery commitment engine instead of a fixed automatic refund deadline. The engine compares the seller's promised delivery window, product category, shipping method, pre-order/release date, valid courier updates, buyer availability and force-majeure policy before deciding whether to auto-refund, escalate, extend or continue waiting.

| Scenario | Policy rule |
|---|---|
| Seller promised 2-day delivery | Refund or escalation becomes eligible after the promised window plus grace period if no valid shipment/delivery updates exist. |
| Seller promised 14-day delivery | Refund or escalation becomes eligible after the expected delivery date plus defined grace period if obligations are unmet. |
| Imported goods | Timeline follows the buyer-visible import shipping method and customs/handling policy. |
| Pre-orders | Countdown begins from stated release/availability date, not checkout date. |
| Customer unavailable | Timer pauses after valid failed delivery attempt and resumes after reschedule/next-attempt policy. |
| Force majeure | Timeline pauses or extends only under approved incident policy, with notice to buyer and seller. |

The buyer must see the promised delivery window, current commitment status, valid pauses/extensions and refund/dispute rights before payment and throughout order tracking. The system must not silently extend seller obligations.

### 3.6.1 Smart Delivery Promise

Trust Market should calculate a buyer-visible **Smart Delivery Promise** instead of relying only on seller-entered estimates. The estimate should use seller preparation history, courier performance, delivery distance, destination region, historical traffic patterns, weather disruptions where available, holiday calendars and previous delivery success rates.

Public display example:

```text
Estimated Delivery
Tomorrow
9:00 AM - 12:00 PM
Confidence: 96%
Based on 12,487 similar deliveries.
```

If the system predicts high delay risk, it must notify both buyer and seller early, explain the reason, update the ETA and preserve the original promise/change history.

### 3.6.2 Tamper-evident delivery

High-value or high-risk products may require tamper-evident delivery. The seller attaches a unique seal/QR code, the courier scans it at pickup, and the customer verifies it before opening. If the seal is broken, missing or mismatched, the app guides the buyer through photo/video evidence collection before product inspection and blocks automatic release until review.

This feature reduces package-tampering disputes; it does not replace POD, inspection, dispute resolution or escrow.

### 3.7 Verified Product program

Trust Market should introduce an optional **Verified Product** program for selected high-risk/high-value categories where seller verification alone is not enough to prove product authenticity. Eligible categories include smartphones, laptops, electronics, medicines where legally permitted and compliant, vehicle spare parts, luxury items and future categories approved by policy.

Verified Product is tied to a specific listing/variant and may expire, be suspended or be revoked. It does not certify every item from the seller and does not replace escrow, returns, warranties or dispute rights.

Verification inputs may include photos, serial/IMEI number where applicable, brand/model data, packaging evidence, warranty documentation, supplier/authorized-distributor evidence, batch/lot number for regulated goods and AI authenticity analysis. Public display may show `Verified Product`, `AI Authenticity Score`, `Warranty Verified` and verification date only when supported by auditable evidence.

### 3.8 Trust Insights

Every eligible product detail page should include a **Trust Insights** panel generated from measurable platform data. Insights must be factual, sourced and non-promotional.

Allowed examples:

- "This seller has delivered 2,348 similar items."
- "Average delivery time for this product category: 2.1 days."
- "Return rate is below the marketplace average."
- "Price is within the normal market range."

Trust Insights are generated from order, delivery, return, dispute, price, catalog and Trust Passport data. They must include calculation period/definition where material and must not disclose private buyer data, internal fraud features or unsupported claims.

### 3.5 Future merchant insurance program

Trust Market should plan a future insurance-backed protection tier called **Trust Market Protected Merchant**. This is not a Phase-1 promise. It becomes available only when Trust Market has an approved insurer/underwriter, coverage wording, claims process, exclusions, pricing, regulatory review and operational reserves.

Protected Merchant eligibility should require Level 5 trusted-merchant status, excellent Trust Score, low dispute and return rates, high delivery success, compliant category history and no unresolved material risk. Buyer surfaces may show protected coverage only for qualifying products/orders with active policy coverage. Merchant insurance adds protection beyond escrow; it never replaces escrow, dispute resolution, seller accountability or statutory rights.

---

## 4. PROBLEM STATEMENT

This section explains **why** online shopping scams exist and **why** current channels fail buyers, sellers, and the broader economy. Each subsection is treated independently because each channel has distinct failure modes requiring distinct platform countermeasures.

---

### 4.1 Why Online Shopping Scams Exist (Structural Analysis)

Online shopping scams persist because of **five structural conditions** that Trust Market is designed to dismantle:

1. **Zero-cost storefront creation.** Anyone can create a Facebook page, Instagram profile, WhatsApp business account, or website in minutes with no identity verification. The cost of launching a fraudulent store approaches zero, while the potential upside of collecting prepayments from hundreds of victims is high.

2. **Asymmetric information.** Buyers cannot distinguish legitimate businesses from fraudulent ones. Visual branding (logos, professional photos, fake reviews) is cheap to replicate. There is no authoritative registry linking a digital storefront to a verified legal entity.

3. **Irreversible informal payments.** M-Pesa, bank transfers, and mobile money payments to personal till numbers are immediate and irreversible. Once funds leave the buyer's wallet, recovery requires law enforcement intervention—a process that is slow, under-resourced, and rarely successful for amounts under KES 50,000.

4. **No enforcement mechanism.** Social media platforms are not marketplaces; they are communication channels. They have no escrow, no delivery verification, no dispute resolution, and no financial liability for transactions conducted on their platforms.

5. **Jurisdictional and operational fragmentation.** A scammer in one county can target buyers nationwide. Law enforcement coordination across counties is weak. Victims rarely pursue legal action for individual losses of KES 2,000–20,000, making scamming a low-risk, high-reward activity.

**Why this matters for Trust Market:** Every architectural decision—mandatory KYB, escrow holding, delivery proof, dispute binding, AI monitoring—directly attacks one of these five structural conditions.

---

### 4.2 Current Problems in Kenya

Kenya has one of Africa's most advanced digital payment ecosystems (M-Pesa penetration > 90% of adults), yet e-commerce trust lags dramatically behind payment adoption.

| Problem | Detail | Impact |
|---------|--------|--------|
| **Trust deficit** | 68% of Kenyan online shoppers report hesitation due to fear of fraud (industry estimates) | Constrains e-commerce GMV to a fraction of potential |
| **Informal dominance** | Majority of online sales occur via social media, not formal marketplaces | No standardized buyer protection |
| **Enforcement gap** | DCI and CAK have limited capacity for small-scale online fraud | Scammers operate with near impunity |
| **Counterfeit economy** | Fake electronics, pharmaceuticals, and cosmetics flood informal channels | Public health and safety risks |
| **Delivery unreliability** | Third-party couriers lack standardized tracking and accountability | Buyers cannot verify shipment status |
| **Financial literacy gap** | Many buyers cannot evaluate seller legitimacy signals | Vulnerable to social engineering |
| **Regulatory gray zones** | Online pharmacies and financial product sellers operate without licenses | Consumer harm with no recourse |
| **Data privacy concerns** | Informal sellers collect personal data with no governance | Identity theft and harassment |

**Why Kenya first:** Kenya combines high mobile money penetration, a large SME base, acute fraud prevalence, and a regulatory environment (CAK, CBK, ODPC) actively seeking digital commerce solutions—making it the optimal Phase 1 launch market.

---

### 4.3 Problems with Facebook Marketplace

Facebook Marketplace is the largest informal selling channel in Kenya. Its problems are systemic, not incidental.

**Problems:**

1. **No seller verification.** Any Facebook account can list products. Stolen or newly created accounts are used exclusively for scam listings.
2. **No payment protection.** Transactions occur via M-Pesa, cash, or in-person exchange with zero platform involvement in payment.
3. **No delivery accountability.** Facebook does not track shipments, provide delivery SLAs, or hold sellers responsible for non-delivery.
4. **Fake reviews and social proof.** Scammers populate pages with fabricated testimonials and edited screenshots of "successful deliveries."
5. **Category abuse.** Prohibited items (counterfeit goods, unlicensed pharmaceuticals) are listed with minimal moderation.
6. **Geographic opacity.** Listings appear local but sellers operate remotely, disappearing after payment.
7. **No dispute resolution.** Reporting a listing removes it (sometimes) but does not recover buyer funds.
8. **Algorithmic amplification.** Engagement-driven algorithms promote sensational or low-priced scam listings.
9. **Identity recycling.** Banned scammers create new profiles within minutes.
10. **No business entity linkage.** Even legitimate businesses appear identical to fraudsters at the listing level.

**Why Trust Market differs:** TM requires KYB before any listing goes live, holds payment in escrow, tracks delivery, and provides binding dispute resolution—directly addressing every failure mode above.

---

### 4.4 Problems with Instagram Stores

Instagram has become a primary storefront for Kenyan fashion, beauty, electronics, and lifestyle products.

**Problems:**

1. **Aesthetic fraud.** Professional photography and influencer-style content create false legitimacy. Buyers judge trustworthiness by visual polish, which scammers invest in heavily.
2. **DM-based commerce.** Transactions occur in private Direct Messages, leaving no audit trail, no structured order record, and no third-party oversight.
3. **Screenshot payment culture.** Buyers send M-Pesa confirmation screenshots as "proof of payment"—easily forged with editing tools.
4. **Story-based urgency tactics.** "Only 2 left!" and "Offer ends tonight!" create pressure that bypasses buyer due diligence.
5. **No inventory verification.** Sellers list products they do not possess, collecting payments and delaying delivery indefinitely.
6. **Follower count as false trust signal.** Purchased followers and engagement pods inflate perceived credibility.
7. **No return or refund policy enforcement.** Policies stated in bio captions are unenforceable.
8. **Cross-platform evasion.** When reported on Instagram, scammers migrate to WhatsApp or Telegram instantly.
9. **Influencer collusion.** Paid promotions lend credibility to fraudulent stores.
10. **No category licensing checks.** Beauty products, supplements, and electronics sold without regulatory compliance verification.

**Why Trust Market differs:** TM replaces DM commerce with structured checkout, verified business profiles linked to registration documents, and escrow that makes "ghosting after payment" impossible without financial consequence to the seller.

---

### 4.5 Problems with TikTok Shops

TikTok Shop is emerging in Kenya with viral product discovery but immature trust infrastructure for the region.

**Problems:**

1. **Viral impulse purchasing.** Short-form video drives impulsive buys before buyers can research seller legitimacy.
2. **Cross-border opacity.** Many TikTok Shop sellers are international dropshippers with no local entity, making legal recourse impossible.
3. **Product misrepresentation.** Viral videos show premium products; delivered goods are cheap substitutes ("expectation vs. reality" fraud).
4. **Immature local seller verification.** Global platform verification standards may not incorporate Kenyan KYB requirements (KRA PIN, business registration).
5. **Limited M-Pesa integration depth.** Payment options may not align with Kenyan buyer preferences for mobile money escrow.
6. **Algorithm-driven discovery of unvetted sellers.** Trending products are not trending sellers—fraudulent shops ride product virality.
7. **No localized dispute resolution.** Resolution processes designed for US/EU markets are slow and inaccessible for Kenyan buyers.
8. **Data sovereignty concerns.** Buyer and seller data may be processed outside Kenya, conflicting with ODPC requirements.
9. **Counterfeit acceleration.** TikTok's speed of content creation enables rapid deployment of counterfeit product campaigns.
10. **No courier accountability integration.** Delivery is outsourced with no platform-level tracking standard.

**Why Trust Market differs:** TM is built for Kenyan regulatory context from day one, with local escrow, local verification officers, local courier integration, and dispute resolution designed for Kenyan consumer protection law.

---

### 4.6 Problems with WhatsApp Businesses

WhatsApp is the de facto operating system of Kenyan commerce. Its problems are the most culturally embedded.

**Problems:**

1. **Complete informality.** WhatsApp Business accounts require no business registration, tax compliance, or identity verification.
2. **Broadcast list scams.** Scammers broadcast "deals" to thousands of contacts, collecting payments, and blocking buyers.
3. **End-to-end encryption limits platform oversight.** While privacy-protective, it prevents any third party from monitoring fraudulent transaction patterns.
4. **Voice note negotiation.** Deals are agreed verbally with no written contract or terms of service.
5. **Group-based social proof manipulation.** Scammers populate WhatsApp groups with fake "satisfied customer" accounts.
6. **Payment to personal numbers.** Lipa Na M-Pesa till numbers are often personal, not business-registered, making seller identification impossible post-fraud.
7. **No order management.** Orders exist as chat messages, easily deleted or denied.
8. **Harassment and pressure.** Sellers use persistent messaging to pressure buyers who raise concerns.
9. **No delivery proof standard.** "It was delivered" vs. "I never received it" is irresolveable without third-party evidence.
10. **Blocking as fraud exit strategy.** After receiving payment, scammers block the buyer—zero recourse.

**Why Trust Market differs:** TM provides a structured alternative that Kenyan buyers and sellers already understand (mobile-first, M-Pesa-native) but with the trust infrastructure WhatsApp fundamentally cannot provide.

---

### 4.7 Problems with Fake E-Commerce Websites

Standalone fake websites represent the most sophisticated tier of online shopping fraud.

**Problems:**

1. **Professional web design.** Templates from Shopify, Wix, and WordPress enable polished fake stores indistinguishable from legitimate ones.
2. **Domain spoofing.** Typosquatting domains (e.g., "kilimall-deals.co.ke") exploit brand recognition.
3. **Fake trust badges.** Fraudulent sites display fabricated SSL, payment security, and "verified business" badges.
4. **No physical address or fake addresses.** Listed addresses are non-existent or belong to unrelated businesses.
5. **Payment gateway mimicry.** Some fake sites integrate real payment forms that redirect to personal M-Pesa numbers rather than merchant accounts.
6. **SEO poisoning.** Fake sites rank in Google for "buy iPhone Kenya cheap" and similar high-intent queries.
7. **Short domain lifespan.** Sites operate for weeks, collect payments, and disappear before authorities respond.
8. **No consumer protection law leverage.** Buyers often cannot identify the legal entity to sue or report.
9. **Phishing integration.** Fake stores collect payment details and personal information for identity theft.
10. **Clone attacks on legitimate businesses.** Entire legitimate store catalogs are copied to fraudulent domains.

**Why Trust Market differs:** TM provides a **verified domain of commerce**—buyers learn that only TM-verified storefronts carry the Trust Market guarantee, reducing the attack surface of fake websites through brand trust consolidation.

---

### 4.8 Problems with Fake Electronics Shops

Electronics is the highest-value, highest-fraud category in Kenyan online commerce.

**Problems:**

1. **Counterfeit devices.** Fake iPhones, Samsung phones, and laptops sold as genuine at near-authentic prices.
2. **Spec misrepresentation.** Devices sold with falsified storage, RAM, or model specifications (common with cloned Android devices).
3. **Refurbished sold as new.** Used or refurbished devices repackaged and sold as brand new.
4. **Warranty fraud.** Fake warranty cards and non-existent authorized dealer claims.
5. **Bait-and-switch pricing.** Advertised price increases after "consultation" via WhatsApp.
6. **Non-existent inventory.** High-demand devices listed to collect deposits with no stock.
7. **Stolen goods.** Devices sourced from theft rings, exposing buyers to police seizure.
8. **No IMEI verification.** Buyers cannot verify device authenticity or blacklist status at purchase.
9. **Technical jargon exploitation.** Sellers use specifications buyers cannot evaluate (processor variants, display panels).
10. **No return window for opened electronics.** Informal sellers refuse returns once packaging is opened.

**Why Trust Market differs:** TM implements category-specific verification for electronics sellers (supplier documentation, IMEI validation integration, extended escrow for high-value items, and mandatory return windows).

---

### 4.9 Problems with Fake Online Pharmacies

Online pharmaceutical fraud is a public health crisis with direct mortality implications.

**Problems:**

1. **Unlicensed sale of prescription drugs.** Antibiotics, contraceptives, and chronic disease medications sold without prescriptions.
2. **Counterfeit medicines.** Fake pharmaceuticals with incorrect dosages, inactive ingredients, or toxic substitutes.
3. **No Pharmacy and Poisons Board verification.** Sellers operate without PPB licensing.
4. **Expired stock.** Medications past expiry date repackaged and sold.
5. **Mislabeled products.** Substances sold for wrong indications with fabricated labeling.
6. **Data harvesting.** "Consultations" collect medical history for identity theft or blackmail.
7. **Delayed treatment harm.** Buyers wait for postal delivery of fake drugs instead of seeking legitimate care.
8. **No cold chain verification.** Temperature-sensitive medications shipped without proper logistics.
9. **Herbal supplement fraud.** Unregulated supplements making false medical claims.
10. **Regulatory evasion.** Operators disappear and reappear under new brand names after enforcement action.

**Why Trust Market differs:** TM restricts pharmaceutical categories to PPB-licensed sellers with enhanced verification, category-specific escrow periods, and mandatory batch/lot number recording—directly addressing public health risk.

---

### 4.10 Problems with Direct M-Pesa Payments

Direct M-Pesa payment is the primary payment method in Kenyan informal e-commerce—and its problems are architectural.

**Problems:**

1. **Irreversibility.** Standard M-Pesa sends cannot be reversed by the sender. Errors and fraud are permanent.
2. **No buyer protection.** M-Pesa was designed for person-to-person transfer, not commerce with dispute resolution.
3. **Personal till numbers.** Payments go to individual Safaricom lines, not auditable business accounts.
4. **Screenshot forgery.** Sellers fabricate M-Pesa receipt screenshots claiming non-receipt of buyer payments.
5. **Wrong number payments.** Buyers mistype till numbers, sending money to unrelated parties.
6. **No escrow native support.** M-Pesa has no built-in "hold until delivery" mechanism for consumer commerce.
7. **Social engineering.** Scammers impersonate Safaricom support to trick users into sending "verification" payments.
8. **No transaction metadata.** M-Pesa messages contain minimal order context (no SKU, no delivery address linkage).
9. **Float exploitation.** Some fraudulent sellers accumulate prepayments across many buyers before disappearing—a mini-Ponzi pattern.
10. **Reconciliation burden.** Legitimate sellers manually reconcile hundreds of M-Pesa messages against orders daily.

**Why Trust Market differs:** TM integrates M-Pesa through escrow APIs (Safaricom Daraja / partner payment aggregators), holding funds until delivery confirmation, with full order-to-payment reconciliation automated.

---

### 4.11 Problems with Cash on Delivery (COD)

COD is widely perceived as "safe" but carries distinct and underappreciated risks.

**Problems:**

1. **Courier theft and collusion.** Delivery personnel substitute products, claim buyer refusal, or pocket cash.
2. **Buyer refusal abuse.** Buyers order multiple items, inspect at door, and refuse—wasting seller logistics costs.
3. **Fake COD orders.** Fraudsters place orders with fake addresses to harvest seller inventory and buyer data.
4. **Cash handling risk.** Couriers carrying cash are robbery targets.
5. **No digital audit trail.** Cash transactions leave no structured record for dispute resolution.
6. **Higher prices.** Sellers inflate prices to cover COD failure rates (15–30% in some categories).
7. **Limited geographic reach.** COD is impractical for rural or long-distance deliveries.
8. **Product switch at delivery.** Couriers or sellers deliver inferior products knowing buyer may not inspect thoroughly at door.
9. **No partial payment or installment support.** Binary pay-or-refuse model limits commerce flexibility.
10. **Incentive misalignment.** Sellers prioritize prepaid orders, delaying or deprioritizing COD orders.

**Why Trust Market differs:** TM replaces COD with escrow—buyers get the psychological safety of "pay only when satisfied" while sellers get guaranteed payment upon confirmed delivery, eliminating cash handling and refusal fraud.

---

### 4.12 Problems Affecting Legitimate Businesses

Legitimate Kenyan businesses suffer collateral damage from the fraud epidemic.

**Problems:**

1. **Reputational contamination.** One high-profile scam in a category poisons buyer trust for all sellers in that category.
2. **Price compression.** Scammers undercut with fake products, forcing legitimate sellers to reduce margins unsustainably.
3. **Customer acquisition cost inflation.** Legitimate businesses must spend heavily on ads to distinguish themselves from fraudsters.
4. **Payment friction.** Legitimate sellers hesitate to offer online payment because chargeback and fraud risk falls on them.
5. **No portable reputation.** A 5-star WhatsApp reputation cannot be verified or transferred to new channels.
6. **Operational overhead.** Manual order management via DMs does not scale.
7. **Limited access to credit.** Banks cannot underwrite businesses with no verifiable transaction history.
8. **Tax compliance burden without tools.** Informal operations make KRA compliance difficult even for honest businesses wanting to formalize.
9. **Platform dependency risk.** Businesses built on Instagram algorithms lose everything when accounts are hacked or banned.
10. **Inability to compete with scam pricing.** Legitimate cost structures (tax, quality sourcing, warranties) cannot match fraudster pricing.

**Why Trust Market differs:** TM gives legitimate businesses a **verified badge**, **structured operations**, **escrow-backed payments**, **portable Trust Score**, and **access to analytics and financing partnerships**—turning trust from a cost center into a competitive advantage.

---

### 4.13 Problems Affecting Customers

Customers (buyers) bear the ultimate cost of the trust deficit.

**Problems:**

1. **Financial loss.** Direct monetary harm from non-delivery, counterfeit goods, and overcharging.
2. **Time loss.** Hours spent chasing sellers, reporting fraud, and attempting recovery.
3. **Psychological harm.** Stress, embarrassment, and loss of confidence in online shopping.
4. **Health and safety risk.** Counterfeit pharmaceuticals, cosmetics, and electronics pose physical harm.
5. **Privacy violation.** Personal data (phone numbers, addresses, ID copies) shared with unverified sellers used for harassment or resale.
6. **Opportunity cost.** Avoiding online shopping means higher prices and fewer choices in physical retail.
7. **Digital exclusion.** Elderly and low-literacy users are most vulnerable to social engineering.
8. **No collective recourse.** Individual losses too small for legal action; class action infrastructure absent.
9. **Decision paralysis.** Overwhelmed by choices with no reliable trust signal, buyers default to inaction or risky channels.
10. **Generational trust erosion.** Young Kenyans normalizing "getting scammed online" as inevitable.

**Why Trust Market differs:** TM restores buyer agency through verification transparency, escrow protection, delivery tracking, guaranteed dispute resolution, and AI monitoring—making "Shop with Confidence" a literal product guarantee, not a marketing slogan.

---

## 5. VISION STATEMENT

**"A world where every person in Africa can buy and sell online with absolute confidence—where trust is verified, not assumed; where payment is protected, not prayed for; and where honest businesses thrive because the system refuses to tolerate fraud."**

Trust Market envisions becoming the **trust infrastructure layer** for African digital commerce—the platform that governments reference, banks integrate with, and consumers demand. By 2035, no serious online transaction in Africa should occur without verifiable business identity and payment protection. Trust Market will be the reason why.

---

## 6. MISSION STATEMENT

**"To eliminate online shopping scams by enabling only verified businesses to sell, protecting every buyer through escrow until successful delivery, and building a marketplace where trust is earned, measured, and enforced—not promised."**

Every feature, policy, and engineering decision at Trust Market serves this mission. We do not optimize for listing volume at the expense of verification. We do not prioritize growth metrics that include unverified sellers. We measure success by **fraud prevented**, **businesses legitimized**, and **buyers protected**—not merely transactions processed.

---

## 7. CORE VALUES

Trust Market operates on seventeen foundational values. Each value has explicit behavioral implications for product, engineering, and operations teams.

### 7.1 Integrity
**Definition:** We do what we say. Our verification means something. Our escrow guarantees are binding.  
**Why it exists:** A trust marketplace that compromises its own integrity is worse than no marketplace at all—it amplifies harm by lending false confidence.  
**Behavioral standard:** Never approve a seller without complete verification. Never release escrow without proper authorization. Never manipulate Trust Scores.

### 7.2 Trust
**Definition:** Trust is our product, not our tagline. Every system decision must increase measurable trust.  
**Why it exists:** Users cannot see our code or our offices—they experience trust through product behavior.  
**Behavioral standard:** Default to transparency. Show buyers why a seller is verified. Show sellers why funds are held.

### 7.3 Transparency
**Definition:** Users understand fees, policies, verification status, delivery state, and dispute progress at all times.  
**Why it exists:** Opacity is the scammer's tool. Transparency is ours.  
**Behavioral standard:** No hidden fees. No black-box verification decisions without appeal paths. Real-time delivery visibility.

### 7.4 Innovation
**Definition:** We continuously advance verification, fraud detection, and commerce tooling using technology responsibly.  
**Why it exists:** Fraudsters innovate constantly. Static defenses fail.  
**Behavioral standard:** Invest 15%+ of engineering capacity in fraud AI and verification automation. Ship improvements iteratively.

### 7.5 Security
**Definition:** We protect user data, payment information, and platform integrity with enterprise-grade security practices.  
**Why it exists:** A breach of Trust Market is a breach of national consumer trust.  
**Behavioral standard:** PCI DSS compliance, encryption at rest and in transit, regular penetration testing, SOC 2 alignment.

### 7.6 Accountability
**Definition:** We take responsibility for platform outcomes—disputes resolved, fraud prevented, sellers vetted.  
**Why it exists:** Passing all risk to users destroys the value proposition.  
**Behavioral standard:** Defined SLAs with internal accountability. Post-incident reviews for every fraud event.

### 7.7 Customer First
**Definition:** Buyer protection takes precedence over seller convenience or revenue optimization when conflicts arise.  
**Why it exists:** Buyers are the demand side. Without buyer trust, there is no marketplace.  
**Behavioral standard:** Escrow defaults favor buyer protection. Dispute resolution starts from buyer evidence.

### 7.8 Fairness
**Definition:** Dispute resolution is evidence-based, unbiased, and equally accessible to buyers and sellers.  
**Why it exists:** Perceived unfairness destroys platform credibility for both sides.  
**Behavioral standard:** Documented resolution criteria. Seller appeal rights. No preferential treatment by seller size.

### 7.9 Privacy
**Definition:** We collect only necessary data, protect it rigorously, and comply with Kenya Data Protection Act (ODPC).  
**Why it exists:** Verification requires sensitive documents. Mishandling them is catastrophic.  
**Behavioral standard:** Data minimization, purpose limitation, user consent, right to deletion, Kenya data residency where required.

### 7.10 Quality
**Definition:** Product experience, verification accuracy, and delivery standards meet global benchmarks.  
**Why it exists:** "Good enough for Africa" is an insult and a business failure.  
**Behavioral standard:** Performance SLAs (page load < 2s on 3G), 99.9% uptime, verification accuracy > 98%.

### 7.11 Community
**Definition:** We build a ecosystem of buyers, sellers, couriers, and partners who collectively uphold marketplace standards.  
**Why it exists:** Platform rules alone cannot enforce trust—community reporting and reputation systems amplify enforcement.  
**Behavioral standard:** Community guidelines, seller forums, buyer education programs, courier partner standards.

### 7.12 Respect
**Definition:** We treat every user—regardless of transaction size, location, or literacy level—with dignity.  
**Why it exists:** Our users span Nairobi executives to rural first-time smartphone buyers.  
**Behavioral standard:** Swahili and English support. Accessible UI. No punitive language in dispute communications.

### 7.13 Reliability
**Definition:** The platform works consistently, payments process correctly, and commitments are kept.  
**Why it exists:** Unreliable trust infrastructure is an oxymoron.  
**Behavioral standard:** Redundant payment processing, graceful degradation, incident communication within 15 minutes.

### 7.14 Simplicity
**Definition:** Complex trust infrastructure presented through simple, intuitive user experiences.  
**Why it exists:** Users should not need to understand escrow mechanics to be protected by them.  
**Behavioral standard:** Three-tap checkout. One-screen verification status. Plain-language policies.

### 7.15 Growth
**Definition:** We grow sustainably—prioritizing trust metrics alongside user and revenue growth.  
**Why it exists:** Vanity growth (unverified sellers, inflated GMV) creates systemic risk.  
**Behavioral standard:** Quality gates on seller onboarding. Growth KPIs include fraud rate and Trust Score, not just signups.

### 7.16 Inclusion
**Definition:** We enable informal traders, women-led businesses, and rural sellers to participate through proportionate verification pathways.  
**Why it exists:** Excluding SMEs to prevent fraud would solve one problem by creating another—economic exclusion.  
**Behavioral standard:** Tiered verification for micro-enterprises. Agent-assisted onboarding in underserved areas.

### 7.17 Compliance
**Definition:** We operate within the full legal and regulatory framework of every market we serve.  
**Why it exists:** Regulatory action can shut down the platform overnight. Compliance is existential.  
**Behavioral standard:** Legal review of every market entry. AML/KYC compliance. Tax reporting integration. CAK consumer protection alignment.

---

## 8. TARGET USERS & PERSONAS

---

### 8.1 PERSONA: Customer (Buyer)

**Profile Name:** Wanjiku Mwangi  
**Age:** 28 | **Location:** Nairobi (Kilimani) | **Occupation:** Marketing Manager  
**Income:** KES 65,000/month | **Devices:** Android smartphone (primary), laptop (secondary)  
**Payment Methods:** M-Pesa (primary), Visa debit card  

#### Goals
- Purchase genuine products online at fair prices without fear of being scammed
- Track deliveries in real time
- Resolve disputes quickly if products don't match descriptions
- Build a list of trusted sellers for repeat purchases
- Access buyer protection without understanding complex financial mechanics

#### Needs
- Visible verification badges on seller profiles
- Escrow-protected checkout with M-Pesa
- Order history with full audit trail
- Push notifications for delivery updates
- Simple dispute filing with photo evidence upload
- Swahili language option

#### Pain Points
- Previously scammed KES 15,000 on Instagram for fake sneakers
- Cannot distinguish real from fake seller reviews
- M-Pesa payments to strangers feel risky
- No recourse when WhatsApp seller blocks her
- Delivery delays with no tracking information
- Fear of counterfeit electronics

#### Daily Activities
- Browses products during commute (7:30–8:30 AM)
- Compares prices across sellers during lunch break
- Places 2–4 orders per month (fashion, electronics, home goods)
- Checks delivery status via app notifications
- Leaves reviews after delivery confirmation
- Shares good deals with friends via WhatsApp (organic growth vector)

#### Responsibilities
- Provide accurate delivery address
- Confirm delivery or report issues within dispute window
- Pay via platform escrow (not direct to seller)
- Provide honest reviews

#### Technical Skills
- Proficient with mobile apps (M-Pesa, social media)
- Basic understanding of online shopping
- Low tolerance for complex forms or multi-step processes

#### Security Risks
- Phishing via fake Trust Market apps or SMS
- Sharing M-Pesa PIN (social engineering)
- Using compromised public WiFi for payments
- Account takeover via SIM swap

#### Permissions (RBAC)
- Browse catalog (public)
- Create account, manage profile
- Place orders, initiate disputes
- View own order history and escrow status
- Rate and review sellers (post-delivery only)
- Cannot access seller/admin functions

#### User Journey
1. **Discovery:** Finds Trust Market via Google search / friend referral / social ad
2. **Registration:** Signs up with phone number + OTP, optional email
3. **Browse:** Searches "Samsung phone" → filters by verified sellers, Trust Score
4. **Evaluate:** Reviews seller verification badge, Trust Score, buyer reviews, return policy
5. **Purchase:** Adds to cart → checkout → pays via M-Pesa escrow
6. **Track:** Receives push notifications: confirmed → shipped → out for delivery → delivered
7. **Confirm:** Confirms delivery in app (or auto-confirms after 72-hour window)
8. **Review:** Rates product and seller
9. **Dispute (if needed):** Files dispute with photos within 7-day window → tracks resolution
10. **Retention:** Saves favorite sellers, enables deal notifications, refers friends

---

### 8.2 PERSONA: Seller

**Profile Name:** James Ochieng  
**Age:** 35 | **Location:** Nairobi (Industrial Area) | **Business:** Ochieng Electronics Ltd  
**Business Type:** Registered SME, 8 employees | **Revenue:** KES 500,000/month (offline + informal online)  

#### Goals
- Expand online sales with verified trust credentials
- Receive guaranteed payment upon delivery
- Reduce time spent on manual WhatsApp order management
- Build portable online reputation (Trust Score)
- Access business analytics and growth tools
- Differentiate from scam sellers in his category

#### Needs
- Streamlined KYB verification process
- Product listing tools with inventory management
- Escrow payment release upon delivery confirmation
- Order management dashboard
- Courier integration for shipping labels and tracking
- Dispute response interface with evidence upload
- Sales analytics and customer insights
- Promotional tools (featured listings)

#### Pain Points
- Loses customers who don't trust online electronics sellers
- Spends 3+ hours daily managing WhatsApp orders manually
- Competitors with fake stores undercut with counterfeit goods
- Payment delays and M-Pesa reconciliation errors
- No structured way to prove business legitimacy to new customers
- Chargeback fear prevents card payment acceptance

#### Daily Activities
- Checks order dashboard each morning
- Processes and ships 10–25 orders daily
- Updates inventory levels
- Responds to buyer inquiries via in-app messaging
- Reviews escrow release notifications
- Manages 2–3 staff on fulfillment
- Reviews weekly sales analytics

#### Responsibilities
- Maintain accurate product listings (description, price, images)
- Ship within stated handling time
- Provide valid tracking information
- Respond to disputes within 24 hours
- Maintain verification documents current (annual renewal)
- Comply with category-specific regulations (e.g., electronics warranties)

#### Technical Skills
- Moderate: uses WhatsApp Business, basic Excel, M-Pesa business account
- Will adopt dashboard tools if intuitive
- May need onboarding assistance for initial setup

#### Security Risks
- Business account takeover
- Fraudulent dispute claims (buyer claims non-delivery when received)
- Employee theft of inventory or funds
- Counterfeit supplier infiltration
- Credential sharing among staff

#### Permissions (RBAC)
- Manage own store profile and branding
- Create/edit/delete product listings (within verified categories)
- View and fulfill orders
- Access escrow status and payout history
- Respond to disputes and messages
- View store analytics
- Manage sub-accounts for staff (limited roles)
- Cannot access other sellers' data or admin functions

#### User Journey
1. **Awareness:** Learns about Trust Market at SME business event / digital ad
2. **Identity:** Completes phone/email plus National ID and liveness checks to become Level 2 Basic Seller
3. **Setup:** Creates business profile, uploads logo/policies and saves product drafts without publishing
4. **Business verification:** Submits KYB application (business registration, KRA PIN, director ID, bank details, location)
5. **Decision:** Verification Officer reviews (2–5 business days) → Level 3 approved/rejected/needs info
6. **Listing:** Publishes approved-category products with photos, descriptions, pricing and inventory
7. **First Sale:** Receives order notification → prepares shipment → generates shipping label
8. **Fulfillment:** Ships via integrated courier → tracking auto-updates
9. **Payment:** Escrow released upon buyer confirmation → funds to business M-Pesa/bank
10. **Growth:** Earns Level 4 physical verification and Level 5 trusted-merchant benefits through performance, compliance and low dispute rate

---

### 8.3 PERSONA: Courier

**Profile Name:** Peter Kamau  
**Age:** 32 | **Location:** Nairobi (mobile) | **Employer:** SwiftDrop Logistics (TM courier partner)  
**Vehicle:** Motorcycle | **Deliveries/day:** 25–40  

#### Goals
- Complete deliveries efficiently to maximize earnings
- Maintain high delivery success rate for partner rating
- Minimize failed delivery attempts and return trips
- Get clear delivery instructions and buyer contact

#### Needs
- Mobile app with optimized route and delivery queue
- Clear pickup locations and package details
- Buyer contact (masked phone) for delivery coordination
- Proof of delivery capture (photo, signature, OTP)
- Real-time status update tools (picked up, in transit, delivered, failed)
- Earnings tracking and weekly payouts

#### Pain Points
- Unclear addresses in informal settlements
- Buyers not available at delivery time
- No standardized proof of delivery (disputes blame couriers)
- Cash COD handling risk (mitigated by TM escrow model)
- App crashes or poor performance on low-end devices

#### Daily Activities
- Logs into courier app at 7 AM
- Collects packages from seller locations or hub
- Delivers 25–40 packages following optimized routes
- Captures POD for each delivery
- Reports failed deliveries with reason codes
- Returns undeliverable packages to hub

#### Responsibilities
- Handle packages without damage
- Deliver within SLA windows
- Capture valid proof of delivery
- Report incidents (damage, theft, buyer refusal)
- Maintain professional conduct with buyers

#### Technical Skills
- Basic smartphone usage
- GPS navigation familiarity
- Photo capture capability
- Low literacy tolerance in UI design required

#### Security Risks
- Package theft (insider or external)
- Route robbery (cash elimination via escrow reduces this)
- Fake delivery confirmation (collusion with buyer/seller)
- Personal data exposure (buyer addresses, phone numbers)
- GPS tracking privacy concerns

#### Permissions (RBAC)
- View assigned delivery queue
- Update delivery status
- Capture and upload POD
- Contact buyer via masked communication
- View own performance metrics and earnings
- Cannot access order payment details, seller financials, or buyer full profile

#### User Journey
1. **Onboarding:** Registered by courier company admin → KYC verified → app access granted
2. **Assignment:** Receives daily delivery batch in app
3. **Pickup:** Scans package barcode at seller/hub → status: picked up
4. **Transit:** Navigation to buyer address → status: in transit
5. **Delivery:** Arrives → contacts buyer → handover → captures photo/OTP → status: delivered
6. **Exception:** If failed → selects reason → schedules retry or returns to hub
7. **Completion:** End-of-day summary → earnings updated
8. **Performance:** Weekly rating based on success rate, timeliness, POD quality

---

### 8.4 PERSONA: Verification Officer

**Profile Name:** Grace Wambui  
**Age:** 30 | **Location:** Trust Market Nairobi HQ | **Background:** Compliance, KYC/KYB experience  
**Daily review capacity:** 15–25 seller applications  

#### Goals
- Accurately verify seller legitimacy with minimal false approvals
- Maintain review SLA (≤ 48 hours per application)
- Identify fraud patterns in applications
- Maintain detailed audit trail for regulatory compliance
- Continuously improve verification criteria based on fraud intelligence

#### Needs
- Verification dashboard with application queue
- Document viewer (business registration, KRA PIN, director IDs, bank statements)
- Integration with external verification APIs (government registries, credit bureaus)
- Risk scoring for each application
- Approval/rejection/escalation workflow with templated communications
- Audit log of all decisions
- Training materials for new verification patterns

#### Pain Points
- Forged documents increasingly sophisticated
- Incomplete applications clogging queue
- Pressure to approve quickly vs. thoroughness tradeoff
- Limited external registry API availability in Kenya
- Manual cross-referencing across multiple document sources

#### Daily Activities
- Reviews 15–25 seller applications
- Cross-references business registration with government databases
- Validates KRA PIN and tax compliance status
- Verifies director identity against submitted IDs
- Confirms bank account matches business entity
- Escalates suspicious applications to senior reviewer or fraud team
- Documents rejection reasons with evidence
- Participates in weekly fraud pattern review meetings

#### Responsibilities
- Ensure 100% document review before approval
- Maintain zero tolerance for verification shortcuts
- Report fraud patterns to AI/engineering teams
- Comply with ODPC in handling submitted personal documents
- Meet SLA targets without compromising accuracy

#### Technical Skills
- Proficient with verification dashboard
- Document authentication skills (security features, tamper detection)
- Understanding of Kenyan business registration types (sole prop, LTD, partnership)
- Basic data analysis for pattern recognition

#### Security Risks
- Insider threat (approving fraudulent applications for bribes)
- Document data leakage
- Social engineering (applicants contacting officers directly)
- Audit trail tampering

#### Permissions (RBAC)
- View seller applications and submitted documents
- Approve, reject, or request additional information
- Escalate to senior verification or fraud team
- View verification history and audit logs
- Cannot modify seller listings, access payment systems, or override escrow

#### User Journey
1. **Queue review:** Logs in → sees prioritized application queue (risk-scored)
2. **Document review:** Opens application → reviews each document in checklist
3. **External validation:** Runs automated checks (KRA, business registry API)
4. **Decision:** Approves / rejects (with reason) / requests more info
5. **Notification:** Seller receives automated status update
6. **Audit:** Decision logged with timestamp, officer ID, evidence
7. **Escalation (if needed):** Flags suspicious patterns → fraud team investigation
8. **Reporting:** Weekly metrics: approval rate, rejection reasons, SLA compliance

---

### 8.5 PERSONA: Support Agent

**Profile Name:** David Mutua  
**Age:** 26 | **Location:** Trust Market Support Center, Nairobi | **Languages:** English, Swahili  
**Tickets/day:** 40–60  

#### Goals
- Resolve buyer and seller issues quickly and fairly
- Maintain CSAT ≥ 4.5/5.0
- Escalate complex disputes and fraud cases appropriately
- Reduce repeat contacts through thorough first resolution

#### Needs
- Unified support dashboard (orders, escrow, verification, delivery)
- Canned responses for common issues (customizable)
- Escalation paths to dispute resolution, fraud, and finance teams
- Customer communication tools (in-app chat, SMS, email)
- Knowledge base with policies and procedures
- SLA timers for response and resolution

#### Pain Points
- Incomplete context when buyer contacts about an order
- Emotional customers who have been scammed elsewhere expecting instant resolution
- Policy edge cases not covered in knowledge base
- Handoff friction between support tiers
- High volume during promotional periods

#### Daily Activities
- Responds to 40–60 support tickets via chat, email, phone
- Looks up order/escrow/delivery status for customers
- Guides buyers through dispute filing process
- Assists sellers with listing and verification questions
- Escalates disputes beyond Tier 1 to dispute resolution team
- Documents new issue patterns for knowledge base updates

#### Responsibilities
- First response within 15 minutes (chat) / 4 hours (email)
- Accurate information delivery (never guess policy)
- Empathetic communication, especially with fraud victims
- Proper escalation with complete context
- Privacy compliance (verify identity before sharing order details)

#### Technical Skills
- CRM/ticketing system proficiency
- Multi-channel communication tools
- Basic understanding of escrow and verification flows
- Swahili fluency for localized support

#### Security Risks
- Social engineering ( attacker posing as buyer to access others' orders)
- Data exposure through improper identity verification
- Unauthorized refund initiation
- Credential compromise

#### Permissions (RBAC)
- View customer orders, escrow status, delivery tracking (after identity verification)
- Create and update support tickets
- Escalate to dispute, fraud, finance teams
- Send templated communications
- Cannot approve refunds, release escrow, approve sellers, or modify listings

#### User Journey
1. **Ticket received:** Buyer contacts "Where is my order?"
2. **Identity verification:** Confirms buyer identity (phone OTP, order details)
3. **Investigation:** Pulls order → checks escrow, shipping, delivery status
4. **Resolution:** Provides status update / guides through dispute if needed
5. **Escalation (if needed):** Creates dispute case with full context
6. **Follow-up:** Ensures customer satisfaction post-resolution
7. **Documentation:** Tags ticket category for analytics

---

### 8.6 PERSONA: Finance Officer

**Profile Name:** Anne Akinyi  
**Age:** 38 | **Location:** Trust Market Finance Department, Nairobi  
**Background:** CPA, fintech treasury experience  

#### Goals
- Ensure accurate escrow fund management and reconciliation
- Process seller payouts on schedule
- Maintain regulatory compliance (CBK, AML, tax reporting)
- Minimize payment processing errors and fraud losses
- Produce accurate financial reporting for leadership and auditors

#### Needs
- Escrow ledger with real-time balance visibility
- Automated reconciliation (M-Pesa, bank, card payments)
- Payout scheduling and batch processing
- Refund and chargeback management workflow
- Financial reporting dashboards
- AML transaction monitoring alerts
- Audit trail for every fund movement

#### Pain Points
- M-Pesa reconciliation complexity (high transaction volume)
- Escrow fund regulatory classification (not yet standardized in Kenya)
- Chargeback disputes on card payments
- Manual intervention for edge-case refunds
- Multi-party settlement (platform fee, courier fee, seller payout)

#### Daily Activities
- Reviews escrow ledger balances (opening/closing)
- Reconciles payment gateway reports with internal ledger
- Processes scheduled seller payout batches
- Investigates reconciliation discrepancies
- Reviews AML alerts flagged by monitoring system
- Generates daily/weekly/monthly financial reports
- Coordinates with external auditors quarterly

#### Responsibilities
- Escrow fund integrity (zero tolerance for discrepancies)
- Timely seller payouts (T+1 after escrow release)
- AML/KYC compliance for financial transactions
- Tax reporting (VAT, withholding tax on seller payouts)
- Fraud loss tracking and reserve management
- Payment partner relationship management

#### Technical Skills
- Advanced Excel/financial systems
- ERP and treasury management platforms
- M-Pesa Daraja API understanding
- AML monitoring tools
- Financial reporting and analysis

#### Security Risks
- Unauthorized fund transfers (insider threat)
- Escrow ledger manipulation
- Payment credential compromise
- AML compliance failure (regulatory penalty)
- Double-payout or duplicate refund errors

#### Permissions (RBAC)
- View full escrow ledger and transaction history
- Initiate and approve seller payouts
- Process refunds (with approval workflow for amounts above threshold)
- Access financial reporting and reconciliation tools
- Configure payout schedules
- Cannot approve sellers, modify listings, or override dispute decisions

#### User Journey
1. **Morning reconciliation:** Reviews overnight transactions → matches gateway reports
2. **Discrepancy resolution:** Investigates and resolves any mismatches
3. **Payout processing:** Approves scheduled payout batch → funds disbursed to sellers
4. **AML review:** Investigates flagged transactions → files STR if required
5. **Refund processing:** Processes approved dispute refunds
6. **Reporting:** Generates daily escrow summary for leadership
7. **Month-end:** Full reconciliation, financial statements, tax calculations

---

### 8.7 PERSONA: Admin

**Profile Name:** Samuel Kiprop  
**Age:** 34 | **Location:** Trust Market Operations, Nairobi  
**Scope:** Platform operations, category management, content moderation  

#### Goals
- Maintain platform quality and policy compliance
- Manage categories, promotions, and featured content
- Moderate listings and user-generated content
- Monitor platform health metrics and operational KPIs
- Configure business rules and platform policies

#### Needs
- Admin dashboard with platform-wide metrics
- Content moderation queue (flagged listings, reviews, messages)
- Category and catalog management tools
- Promotion and campaign configuration
- User management (suspend, warn, ban)
- Business rule configuration engine
- Reporting and analytics access

#### Pain Points
- Moderation volume scaling with platform growth
- Policy edge cases requiring legal consultation
- Balancing seller freedom vs. buyer protection in moderation decisions
- Coordinating across verification, finance, and support teams

#### Daily Activities
- Reviews moderation queue (20–50 items daily)
- Manages category structure and attributes
- Configures promotional campaigns
- Monitors platform KPIs (listings, orders, fraud alerts)
- Handles escalated user management cases
- Updates platform policies and help content
- Coordinates with verification team on category-specific requirements

#### Responsibilities
- Platform content quality and policy enforcement
- Category taxonomy accuracy
- Promotion integrity (no misleading deals)
- User suspension/ban decisions (with documented rationale)
- Operational SLA monitoring
- Incident response coordination

#### Technical Skills
- Admin dashboard proficiency
- Data analysis and reporting
- Policy writing and interpretation
- Basic understanding of all platform subsystems

#### Security Risks
- Privilege abuse (favoring specific sellers)
- Unauthorized user data access
- Policy manipulation for personal gain
- Accidental mass actions (bulk ban errors)

#### Permissions (RBAC)
- Full platform management except financial disbursements and super admin functions
- Content moderation (listings, reviews, messages)
- Category and catalog management
- User management (warn, suspend, ban)
- Campaign and promotion configuration
- View all analytics and reports
- Cannot override escrow, approve large refunds, or modify system configuration

#### User Journey
1. **Dashboard review:** Checks overnight metrics, fraud alerts, moderation queue
2. **Moderation:** Reviews flagged content → approve/remove/escalate
3. **Category management:** Updates product attributes for new category
4. **Campaign setup:** Configures weekend promotion rules
5. **Escalation handling:** Reviews seller ban appeal with documentation
6. **Reporting:** Weekly operations report to leadership
7. **Policy update:** Publishes updated return policy for electronics category

---

### 8.8 PERSONA: Super Admin

**Profile Name:** Dr. Catherine Njeri  
**Age:** 45 | **Location:** Trust Market Executive Office  
**Role:** CTO / Platform Owner | **Scope:** Full system authority  

#### Goals
- Ensure platform security, scalability, and strategic alignment
- Manage system configuration and infrastructure
- Oversee compliance and regulatory relationships
- Make final decisions on escalated disputes, fraud cases, and policy exceptions
- Plan and execute platform expansion to new markets

#### Needs
- Full system access with comprehensive audit logging
- Infrastructure monitoring and alerting
- Strategic analytics and business intelligence
- Role and permission management
- System configuration control
- Regulatory reporting tools
- Disaster recovery and business continuity controls

#### Pain Points
- Balancing rapid growth with security and compliance
- Single-point-of-failure risk in early-stage operations
- Regulatory uncertainty around escrow licensing in new markets
- Talent acquisition for specialized roles (fraud AI, payment engineering)
- Managing technical debt while shipping features

#### Daily Activities
- Reviews platform health and security dashboards
- Approves escalated cases from admin, finance, and verification
- Strategic planning meetings with department heads
- Regulatory and partner meetings
- Reviews critical incident reports
- Approves major system configuration changes
- Board/investor reporting

#### Responsibilities
- Ultimate accountability for platform integrity and trust
- System security and data protection
- Regulatory compliance across all markets
- Strategic roadmap execution
- Crisis management and public communications
- Budget and resource allocation

#### Technical Skills
- Deep technical architecture understanding
- Cloud infrastructure (AWS) management
- Security and compliance frameworks
- Data analytics and business intelligence
- Executive leadership and stakeholder management

#### Security Risks
- Credential compromise (highest privilege account)
- Social engineering targeting
- Insider threat at executive level
- Configuration errors with platform-wide impact
- Regulatory enforcement action

#### Permissions (RBAC)
- Unrestricted platform access (with full audit logging)
- System configuration and infrastructure management
- Role and permission assignment
- Final escalation authority (disputes, fraud, policy exceptions)
- Financial override (with dual-control for disbursements above threshold)
- Data export and regulatory reporting
- All actions logged immutably in audit trail

#### User Journey
1. **Morning briefing:** Platform health, security alerts, key metrics review
2. **Escalation review:** 2–3 escalated cases requiring executive decision
3. **Strategic work:** Roadmap planning, architecture reviews, hiring decisions
4. **External meetings:** Regulator, payment partner, or investor meetings
5. **Incident response (if triggered):** Leads crisis response team
6. **Approval:** Signs off on major config changes, policy updates, market expansion plans
7. **Reporting:** Monthly board report on trust metrics, growth, and risk

---

## 9. BUSINESS MODEL

Trust Market generates revenue through **trust-aligned monetization**—every revenue stream reinforces platform trust rather than undermining it. We explicitly reject revenue models that incentivize unverified listings, pay-to-scam dynamics, or buyer-hostile practices.

### 9.1 Revenue Streams Overview

| Stream | Phase | Est. % of Revenue (Year 3) | Rationale |
|--------|-------|---------------------------|-----------|
| Transaction commission | 1 | 35% | Core marketplace revenue aligned with GMV growth |
| Escrow fees | 1 | 20% | Direct payment for trust infrastructure |
| Seller subscriptions | 2 | 15% | Recurring revenue from seller tooling |
| Verification fees | 1 | 10% | Covers verification cost; deters frivolous applications |
| Featured products / ads | 2 | 8% | Monetizes discovery without compromising organic trust signals |
| Business advertising | 3 | 5% | Brand advertising for verified businesses only |
| API revenue | 3 | 4% | Trust verification as a service |
| Enterprise verification | 3 | 3% | B2B KYB services for banks, insurers, other platforms |

---

### 9.2 Escrow Fees

**Description:** A fee charged per transaction for holding, managing, and releasing escrow funds.

**Why it exists:** Escrow is Trust Market's core product. Buyers pay for the guarantee that funds are protected until delivery. This fee funds payment infrastructure, reconciliation, dispute handling, and regulatory compliance.

**Pricing model (Phase 1 Kenya):**
- 1.5% of transaction value (minimum KES 20, maximum KES 500)
- Waived for first 3 transactions per new buyer (acquisition incentive)
- Reduced rate (1.0%) for sellers with Trust Score ≥ 90

**Technical implementation:** Fee deducted at checkout from buyer total or absorbed into platform commission split (configurable per market).

---

### 9.3 Seller Subscriptions

**Description:** Tiered monthly/annual plans providing enhanced seller tools beyond the free tier.

**Why it exists:** Creates predictable recurring revenue; rewards committed sellers with tools that increase their success (and platform GMV).

**Tiers:**

| Tier | Price (Monthly) | Features |
|------|-----------------|----------|
| **Free** | KES 0 | Basic listing (50 SKUs), standard verification badge, basic analytics |
| **Professional** | KES 2,999 | Unlimited SKUs, advanced analytics, priority support, promotional tools |
| **Business** | KES 7,999 | API access, multi-store management, dedicated account manager, reduced commission |
| **Enterprise** | Custom | White-label options, bulk verification, custom integrations, SLA guarantees |

---

### 9.4 Commission

**Description:** Percentage fee on completed transactions, deducted from seller payout.

**Why it exists:** Standard marketplace revenue model; aligns platform success with seller success.

**Pricing model (Phase 1):**
- Standard: 5% per completed transaction
- Professional subscribers: 3.5%
- Business subscribers: 2.5%
- Enterprise: Negotiated (1.5–2.0%)
- Electronics/high-value (≥ KES 50,000): 3% (lower margin, higher trust requirement)

---

### 9.5 Verification Fees

**Description:** One-time fee for business verification processing.

**Why it exists:** Verification requires human officer time, document processing, and external API calls. Fee ensures only serious businesses apply and covers processing cost.

**Pricing:**
- Standard KYB: KES 1,500 (refunded if rejected due to platform error)
- Enhanced verification (electronics, pharma): KES 3,500
- Re-verification (annual): KES 750
- Micro-enterprise simplified verification: KES 500

---

### 9.6 Featured Products

**Description:** Paid placement of products in search results, category pages, and homepage.

**Why it exists:** Monetizes discovery while maintaining organic Trust Score ranking as primary sort signal. Featured products are **additively** displayed, never replacing top Trust Score results.

**Pricing:**
- Category featured spot: KES 500/day
- Homepage banner: KES 2,000/day
- Search keyword sponsorship: KES 200/keyword/day

**Constraint:** Only verified sellers with Trust Score ≥ 70 can purchase featured placement. This prevents pay-to-scam.

---

### 9.7 Business Advertising

**Description:** Display advertising for verified businesses (banner ads, sponsored content, email campaigns).

**Why it exists:** Additional revenue from businesses wanting brand visibility beyond product listings.

**Phase 3 introduction** to ensure marketplace liquidity before ad inventory exists.

**Constraint:** Advertisers must be verified sellers. Ad content moderated. No third-party ads in Phase 1–2 (buyer trust protection).

---

### 9.8 API Revenue

**Description:** Third-party platforms pay to access Trust Market's verification and trust scoring APIs.

**Why it exists:** Trust verification is valuable beyond our marketplace. Banks, insurers, other e-commerce platforms, and government agencies can leverage TM's verification infrastructure.

**Pricing (Phase 3):**
- Verification lookup API: KES 50/query
- Trust Score API: KES 100/query
- Bulk verification package: Custom enterprise pricing
- Webhook integration (verification status changes): KES 10,000/month base

---

### 9.9 Trust Verification Services

**Description:** Standalone verification service for businesses not selling on Trust Market but wanting TM verification badge for external use.

**Why it exists:** Extends trust brand beyond marketplace; creates B2B revenue; increases verification database size (network effect).

**Pricing:**
- Basic business verification badge: KES 5,000/year
- Enhanced with ongoing monitoring: KES 15,000/year
- Industry-specific certification (electronics authorized dealer): KES 25,000/year

---

### 9.10 Enterprise Verification

**Description:** Bulk KYB processing for large organizations (banks onboarding merchant clients, insurance companies validating suppliers).

**Why it exists:** Enterprise clients have high-volume verification needs that TM's infrastructure can serve at marginal cost.

**Pricing:** Custom contracts (KES 500K–5M/year depending on volume).

---

### 9.11 Future Revenue Opportunities

| Opportunity | Timeline | Description |
|-------------|----------|-------------|
| **Seller financing** | Phase 4+ | Revenue share on loans to verified sellers based on TM transaction history |
| **Buyer installment plans** | Phase 4+ | Interest/fees on "Buy Now Pay Later" for verified purchases |
| **Logistics marketplace fee** | Phase 3 | Commission on courier bookings through TM platform |
| **Insurance products** | Phase 4 | Extended warranty and delivery insurance commissions |
| **Data insights (anonymized)** | Phase 5 | Market trend reports for brands and researchers (privacy-compliant) |
| **Cross-border trade facilitation** | Phase 5 | Fees on international seller onboarding and customs documentation |
| **White-label marketplace** | Phase 5 | Licensing TM platform to governments and large retailers |
| **Training & certification** | Phase 3 | Paid courses for sellers on e-commerce best practices |

---

## 10. COMPETITOR ANALYSIS

---

### 10.1 Amazon

**Strengths:**
- Global scale, logistics infrastructure, Prime loyalty program
- A-to-z Guarantee buyer protection
- Massive product selection and recommendation engine
- AWS cloud infrastructure enabling rapid feature deployment
- Brand trust built over 25+ years

**Weaknesses:**
- Minimal Kenya-specific presence (no local fulfillment center)
- Limited M-Pesa integration
- No local business verification for Kenyan sellers
- High barrier for local SMEs to sell
- Shipping times and costs prohibitive for local commerce
- Not designed for informal-to-formal business transition

**Lessons learned:**
- Buyer protection guarantee (A-to-z) is the gold standard → TM escrow is our equivalent
- Prime-like loyalty program drives retention → TM should build Trust Rewards
- Recommendation engine drives discovery → invest in AI-powered product recommendations early

**Features to adopt:**
- A-to-z Guarantee-style buyer protection messaging
- Order tracking with granular status updates
- Review system with verified purchase badges
- One-click checkout (adapted for M-Pesa)

**Features to improve:**
- Local verification (Amazon relies on global seller standards, not Kenyan KYB)
- Mobile money native checkout (Amazon is card-centric)
- Category-specific verification (pharma, electronics)
- Local language support (Swahili)
- SME-friendly onboarding (Amazon Seller Central is complex for Kenyan SMEs)

---

### 10.2 Jumia

**Strengths:**
- Largest e-commerce platform in Kenya/East Africa
- Local payment integration (M-Pesa, COD)
- Established logistics network (Jumia Logistics)
- Brand recognition across Africa
- Multi-category marketplace with wide selection

**Weaknesses:**
- Seller verification is minimal (self-registration)
- No escrow payment protection
- COD-heavy model with high failure rates
- Quality control issues (counterfeit products reported)
- Financial losses and profitability challenges
- Customer service inconsistencies
- Seller commission disputes

**Lessons learned:**
- Local payment integration is non-negotiable → TM must exceed Jumia's M-Pesa integration with escrow
- Logistics partnerships are essential → integrate courier partners from Phase 1
- Profitability requires trust (reduced returns, disputes, fraud losses)

**Features to adopt:**
- Multi-category marketplace structure
- Jumia Pay concept (but with escrow, not just wallet)
- Flash sales and promotional event framework
- Mobile-first app experience

**Features to improve:**
- Mandatory seller verification (Jumia allows unverified sellers)
- Escrow payments (Jumia processes payment without delivery guarantee)
- Trust Score system (Jumia reviews are easily gamed)
- Dispute resolution SLA (Jumia disputes are slow and opaque)
- AI fraud detection (Jumia relies primarily on manual moderation)

---

### 10.3 Kilimall

**Strengths:**
- Strong Kenya presence with local warehouse
- Competitive pricing on electronics and fashion
- M-Pesa and COD payment options
- Chinese supply chain integration (direct sourcing)
- Mobile app with decent UX

**Weaknesses:**
- Primarily B2C with limited local seller platform
- Minimal seller verification for third-party sellers
- No escrow protection
- Customer service quality varies
- Heavy reliance on cross-border shipping (long delivery times for some items)
- Limited dispute resolution infrastructure

**Lessons learned:**
- Warehouse model reduces delivery times → TM should partner with fulfillment centers for high-volume sellers
- Chinese sourcing enables competitive pricing → support cross-border verified sellers in Phase 3
- Mobile app is primary channel in Kenya → mobile-first, not mobile-also

**Features to adopt:**
- Warehouse fulfillment option for verified sellers
- Flash deal mechanics
- Category-focused landing pages

**Features to improve:**
- Local seller verification and onboarding
- Escrow for all transactions
- Transparent delivery tracking (not just "shipped")
- Local seller prominence (Kilimall favors own inventory)

---

### 10.4 Alibaba

**Strengths:**
- B2B verification infrastructure (Gold Supplier, Trade Assurance)
- Massive supplier network
- Trade Assurance escrow for B2B transactions
- Deep verification processes for suppliers
- Global sourcing platform

**Weaknesses:**
- B2B focused, not consumer marketplace
- No Kenya-local consumer experience
- Complex interface for individual buyers
- Shipping from China impractical for daily consumer needs
- No M-Pesa or local payment integration
- Minimum order quantities unsuitable for retail

**Lessons learned:**
- Trade Assurance (escrow for B2B) validates TM's escrow model for B2C
- Gold Supplier verification tiers → TM Trust Score tiers
- Verification depth builds trust at scale

**Features to adopt:**
- Tiered verification levels with increasing trust signals
- Trade Assurance-style escrow messaging
- Supplier/seller capability assessment during verification

**Features to improve:**
- Consumer-friendly interface (Alibaba is B2B complex)
- Local payment rails (M-Pesa)
- Local delivery integration (not container shipping)
- Individual buyer focus (not MOQ-based)

---

### 10.5 AliExpress

**Strengths:**
- Buyer protection program (escrow until delivery confirmation)
- Massive product selection at low prices
- Buyer dispute system with evidence-based resolution
- Global consumer reach

**Weaknesses:**
- Delivery times (2–6 weeks from China) unacceptable for daily Kenyan needs
- No local seller ecosystem in Kenya
- No M-Pesa integration
- Quality inconsistency (expectation vs. reality)
- Difficult returns process for international shipments
- No local customer support

**Lessons learned:**
- Buyer protection program works globally → validate TM escrow model
- Dispute system with evidence upload → implement in TM dispute flow
- Price competitiveness drives adoption → support competitive local pricing

**Features to adopt:**
- Buyer protection guarantee messaging
- Dispute evidence upload system
- Order protection timeline (policy-based refund/escalation if delivery commitment is missed)

**Features to improve:**
- Local delivery (hours/days, not weeks)
- Local seller verification (not just international seller ratings)
- M-Pesa checkout
- Local language support and customer service
- Category-specific quality controls

---

### 10.6 eBay

**Strengths:**
- Mature buyer/seller protection (Money Back Guarantee)
- Auction and fixed-price models
- Global reputation system (detailed seller ratings)
- PayPal/integration payment protection heritage
- Dispute resolution infrastructure (Resolution Center)

**Weaknesses:**
- Minimal Kenya-specific presence
- No M-Pesa integration
- International shipping costs and times
- Declining relevance for new markets
- Complex fee structure deters casual sellers
- No local business verification

**Lessons learned:**
- Money Back Guarantee is proven → TM escrow supersedes this with pre-delivery holding
- Detailed seller ratings (accuracy, shipping, communication) → multi-dimensional Trust Score
- Resolution Center model → structured dispute workflow

**Features to adopt:**
- Multi-dimensional seller rating system
- Resolution Center dispute workflow
- Seller performance standards with consequences (below standard = restrictions)

**Features to improve:**
- Mandatory business verification (eBay allows individual sellers with minimal verification)
- Local payment methods
- Local delivery network
- Simplified fee structure for African SMEs

---

### 10.7 Facebook Marketplace

*(See Problem Statement §4.3 for detailed analysis)*

**Strengths:** Massive user base, zero listing cost, local discovery, social proof  
**Weaknesses:** No verification, no payment protection, no delivery tracking, no dispute resolution  
**Features to adopt:** Local discovery radius, social sharing of products, zero-friction browsing  
**Features to improve:** Everything related to trust, payments, and accountability

---

### 10.8 Instagram Shopping

*(See Problem Statement §4.4 for detailed analysis)*

**Strengths:** Visual product discovery, influencer marketing, young demographic reach  
**Weaknesses:** No verification, DM-based commerce, no payment protection, no dispute resolution  
**Features to adopt:** Visual-first product presentation, shoppable content, influencer/seller collaboration tools  
**Features to improve:** Structured checkout, verification, escrow, delivery tracking

---

### 10.9 TikTok Shop

*(See Problem Statement §4.5 for detailed analysis)*

**Strengths:** Viral product discovery, video commerce, young audience, impulse purchase optimization  
**Weaknesses:** Immature local verification, cross-border opacity, no local payment escrow, product misrepresentation  
**Features to adopt:** Video product listings, trending product discovery, social commerce features (Phase 4+)  
**Features to improve:** Local verification, escrow, delivery accountability, category quality controls

---

### 10.10 Shopify

**Strengths:** Excellent merchant tooling, customizable storefronts, extensive app ecosystem, global payment processing (Shopify Payments), inventory management

**Weaknesses:** Not a marketplace (each store is independent), no built-in buyer protection, no verification between stores, merchant must drive own traffic, monthly subscription cost barrier for micro-SMEs, no Kenya-local payment optimization out of box

**Lessons learned:**
- Merchant tooling quality drives seller retention → invest in seller dashboard
- App ecosystem extends platform value → plan API and app marketplace
- Customizable storefronts enable brand building → offer seller micro-storefronts

**Features to adopt:**
- Seller dashboard UX quality
- Inventory management tools
- App/integration ecosystem architecture
- Seller analytics depth

**Features to improve:**
- Built-in buyer protection (Shopify has none)
- Marketplace discovery (Shopify stores are isolated)
- Business verification (anyone can create a Shopify store)
- Local payment optimization (M-Pesa escrow)

---

### 10.11 WooCommerce

**Strengths:** Open-source, free base plugin, WordPress ecosystem, highly customizable, large developer community, self-hosted option

**Weaknesses:** Requires technical knowledge to set up, no built-in marketplace, no buyer protection, security responsibility on merchant, no verification, performance depends on hosting, plugin compatibility issues

**Lessons learned:**
- Open-source extensibility creates developer loyalty → plan robust API and developer program
- WooCommerce powers many fake websites → TM verified badge replaces need for self-hosted trust signals

**Features to adopt:**
- Extensible plugin/API architecture
- Developer documentation quality
- Community-driven feature expansion model

**Features to improve:**
- Zero technical setup for sellers (WooCommerce requires WordPress knowledge)
- Built-in trust infrastructure
- Managed hosting and security (WooCommerce is self-managed)
- Marketplace network effects (WooCommerce stores are isolated)

---

### 10.12 Competitive Positioning Matrix

| Capability | Trust Market | Jumia | Facebook | Instagram | Shopify |
|------------|-------------|-------|----------|-----------|---------|
| Mandatory seller KYB | ✅ | ❌ | ❌ | ❌ | ❌ |
| Escrow payment protection | ✅ | ❌ | ❌ | ❌ | ❌ |
| Delivery tracking | ✅ | Partial | ❌ | ❌ | Via plugins |
| Dispute resolution SLA | ✅ | Partial | ❌ | ❌ | ❌ |
| M-Pesa native escrow | ✅ | Partial | ❌ | ❌ | ❌ |
| AI fraud detection | ✅ | ❌ | ❌ | ❌ | ❌ |
| Trust Score system | ✅ | ❌ | ❌ | ❌ | ❌ |
| Category-specific verification | ✅ | ❌ | ❌ | ❌ | ❌ |
| Local language (Swahili) | ✅ | Partial | ✅ | ✅ | ❌ |
| Mobile-first design | ✅ | ✅ | ✅ | ✅ | Partial |

---

## 11. UNIQUE SELLING PROPOSITION (USP)

---

### 11.1 Why Customers Should Choose Trust Market

1. **Every seller is verified.** Unlike Facebook, Instagram, or WhatsApp stores, every business on Trust Market has submitted and passed business registration verification. You never wonder if the store is real.

2. **Your payment is protected until delivery.** Money is held in escrow—not sent directly to the seller. If products don't arrive or don't match the description, you get your money back. This is impossible with direct M-Pesa payments.

3. **Transparent delivery tracking.** Real-time tracking from seller to your door. No more "it was sent" with no proof.

4. **Guaranteed dispute resolution.** File a dispute with photo evidence and receive a binding resolution within 72 hours. No more being blocked on WhatsApp.

5. **Trust Score tells you who to buy from.** Multi-dimensional seller reputation based on verification depth, delivery performance, and verified buyer reviews—not fake testimonials.

6. **Category-specific safety.** Electronics sellers verified for authenticity. Pharmacies verified by licensing. Not just generic "verified user" badges.

7. **M-Pesa-native checkout.** Pay with the mobile money you already use—but with escrow protection you've never had before.

8. **Swahili and English support.** Get help in the language you're comfortable with.

**Tagline fulfillment:** "Shop with Confidence" is not marketing—it is an enforceable product guarantee backed by escrow, verification, and dispute resolution.

---

### 11.2 Why Sellers Should Choose Trust Market

1. **Trust badge converts browsers to buyers.** Verified status and Trust Score give legitimate sellers the credibility they've been unable to prove on social media.

2. **Guaranteed payment on delivery.** Escrow means sellers receive payment upon confirmed delivery—eliminating buyer payment fraud and M-Pesa screenshot forgery.

3. **Structured operations replace WhatsApp chaos.** Order management, inventory tracking, and analytics replace manual DM-based selling.

4. **Portable reputation.** Trust Score follows the seller on-platform and (via API) off-platform—reputation you build is reputation you keep.

5. **Access to buyers who refuse to buy elsewhere.** A growing segment of Kenyan buyers refuses to pay via M-Pesa to unverified sellers. Trust Market unlocks this demand.

6. **Reduced customer acquisition cost.** Platform discovery replaces expensive social media advertising to prove legitimacy.

7. **Dispute fairness.** Evidence-based dispute resolution protects sellers from fraudulent buyer claims—not just buyer-side protection.

8. **Path to financing.** Transaction history on Trust Market becomes creditworthy data for future seller financing products.

9. **Tax compliance support.** Structured transaction records simplify KRA reporting and business formalization.

---

### 11.3 Why Investors Should Invest

1. **Massive addressable market.** African e-commerce is projected to exceed $75B by 2028. Kenya alone represents billions in GMV currently flowing through untrusted channels.

2. **Trust is the missing infrastructure.** Payments (M-Pesa) are solved. Logistics is improving. Trust is the unsolved layer—and Trust Market owns it.

3. **Defensible moat.** Verification database, Trust Score network effects, escrow infrastructure, and AI fraud models create compounding competitive advantage.

4. **Multiple revenue streams.** Commission, escrow fees, subscriptions, verification, advertising, and API revenue diversify income beyond single-model dependency.

5. **Regulatory tailwinds.** Kenya's ODPC, CAK, and CBK are actively seeking digital commerce accountability solutions. Trust Market aligns with regulatory direction.

6. **Expandable platform.** Verification API, enterprise KYB, and white-label marketplace licensing extend TAM beyond core marketplace.

7. **Proven model components.** Escrow (Alibaba Trade Assurance), verification (Stripe Identity), marketplace (Jumia)—Trust Market combines proven models for an un served market.

8. **Social impact alignment.** Financial inclusion, SME formalization, consumer protection, and fraud reduction attract impact investment capital.

9. **First-mover in trust-first marketplace for Africa.** No competitor combines all trust pillars. Window for category definition is open now.

---

### 11.4 Why Government Agencies Should Support Trust Market

1. **Consumer protection enforcement.** TM provides a enforceable framework for online consumer protection that CAK can reference and audit—reducing enforcement burden on individual scam cases.

2. **Tax revenue increase.** Verified sellers on TM generate auditable transaction records, increasing KRA tax compliance among SMEs currently operating informally.

3. **Anti-fraud infrastructure.** TM's AI fraud detection and verification pipeline directly reduces online fraud that DCI must currently investigate case-by-case.

4. **Public health protection.** Category-specific verification for pharmaceuticals (PPB licensing) and electronics (counterfeit prevention) protects citizens.

5. **Data protection compliance.** TM built on ODPC principles provides a model for responsible data handling in digital commerce.

6. **Financial system integrity.** Escrow infrastructure aligns with CBK's interest in accountable digital payment flows and AML compliance.

7. **Job creation.** Marketplace growth creates verified seller businesses, courier jobs, verification officer positions, and technology employment.

8. **Digital economy formalization.** TM provides a pathway for informal traders to formalize without prohibitive barriers—supporting Vision 2030 digital economy goals.

9. **Regional leadership.** Kenya as the launch market for Africa's trust marketplace positions the country as a digital commerce governance leader.

10. **Exportable model.** Success in Kenya creates a replicable framework for EAC partner states and continental expansion—aligning with AfCFTA digital trade objectives.

---

## 12. FEATURE LIST

Features are categorized and prioritized using **MoSCoW** priority (Must/Should/Could/Won't) with risk assessment.

**Priority Key:** P0 = Must (Phase 1) | P1 = Should (Phase 2) | P2 = Could (Phase 3+) | P3 = Won't (Future consideration)

**Risk Key:** 🔴 High | 🟡 Medium | 🟢 Low

---

### 12.1 CORE FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| CF-001 | User Registration & Authentication | Phone OTP, email optional, social login (Phase 2) | Acquire and authenticate users securely | Identity foundation for all platform interactions | SMS gateway, auth service | P0 | 🟡 |
| CF-002 | Seller KYB Verification | Business registration, KRA PIN, director ID, bank account verification | Ensure only legitimate businesses sell | Verification pipeline with document storage and officer workflow | Document storage, verification APIs, officer dashboard | P0 | 🔴 |
| CF-003 | Product Catalog & Listings | Sellers create product listings with images, descriptions, pricing, inventory | Enable marketplace supply | Product database with media storage, search indexing | Image CDN, search engine (Elasticsearch) | P0 | 🟢 |
| CF-004 | Search & Discovery | Full-text search, category browse, filters (price, location, Trust Score) | Connect buyers with products | Search indexing, query engine, faceted filtering | Elasticsearch, catalog service | P0 | 🟢 |
| CF-005 | Shopping Cart & Checkout | Cart management, address input, payment method selection, order confirmation | Convert browsing to transactions | Order management system, checkout flow orchestration | Cart service, order service, payment service | P0 | 🟡 |
| CF-006 | Escrow Payment Processing | Hold buyer payment until delivery confirmation, then release to seller | Core trust guarantee | Escrow ledger, payment gateway integration, release triggers | M-Pesa Daraja API, escrow ledger, payment aggregator | P0 | 🔴 |
| CF-007 | Order Management | Order lifecycle tracking (placed → confirmed → shipped → delivered → completed) | Provide order visibility to all parties | State machine for order status, event-driven updates | Order service, notification service | P0 | 🟢 |
| CF-008 | Delivery Tracking | Real-time shipment tracking with courier integration | Transparent delivery visibility | Tracking API integration, webhook processing, status updates | Courier partner APIs, tracking service | P0 | 🟡 |
| CF-009 | Proof of Delivery (POD) | Photo, OTP, or signature capture upon delivery | Evidence for escrow release and dispute prevention | Mobile capture app, image storage, verification | Courier app, image storage, OTP service | P0 | 🟡 |
| CF-010 | Buyer Delivery Confirmation | Buyer confirms receipt or auto-confirms after 72-hour window | Trigger escrow release | Timer-based auto-confirmation, manual confirmation endpoint | Order service, escrow service, notification service | P0 | 🟡 |
| CF-011 | Seller Storefront | Verified seller profile page with branding, products, policies, Trust Score | Seller brand presence and buyer evaluation | Store rendering service, seller profile database | Seller service, CDN | P0 | 🟢 |
| CF-012 | Product Categories & Taxonomy | Hierarchical category structure with attributes per category | Organize marketplace inventory | Category tree, dynamic attribute schema | Catalog service, admin configuration | P0 | 🟢 |
| CF-013 | In-App Messaging | Buyer-seller communication within platform (no external contact sharing until post-purchase) | Pre and post-sale communication without leaving platform | Real-time messaging service with moderation | WebSocket/SSE, message queue, moderation AI | P1 | 🟡 |
| CF-014 | Wishlist & Saved Items | Buyers save products for later purchase | Increase conversion and return visits | User preference storage | User service, catalog service | P1 | 🟢 |
| CF-015 | Multi-Language Support (EN/SW) | English and Swahili UI, notifications, and support | Accessibility for all Kenyan users | i18n framework, translation management | i18n service, translation files | P0 | 🟢 |
| CF-016 | Verified Product Program | Optional product/listing verification for selected high-risk categories | Extend trust from seller identity to product authenticity | Product evidence workflow, authenticity scoring, listing-level badge expiry/revocation | Catalog, verification, AI, document/media vault | P1 | 🔴 |
| CF-017 | Smart Delivery Promise | System-generated delivery estimate with confidence and delay-risk alerts | Set trustworthy buyer expectations before payment | Prediction engine using seller, courier, distance, traffic, weather/holiday and historical-delivery data | Orders, logistics, courier tracking, AI/rules | P1 | 🟡 |
| CF-018 | Tamper-Evident Delivery | Unique seal/QR workflow for high-value packages | Reduce package tampering disputes | Seal issuance, pickup scan, customer verification and evidence collection | Logistics, courier app, evidence vault, disputes | P1 | 🟡 |

---

### 12.2 SECURITY FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| SF-001 | Role-Based Access Control (RBAC) | Granular permissions for all 8 user roles | Prevent unauthorized access to sensitive functions | Permission engine with role definitions | Auth service, permission matrix | P0 | 🔴 |
| SF-002 | Multi-Factor Authentication (MFA) | 2FA for sellers, officers, admins (OTP or authenticator app) | Protect high-privilege accounts | MFA enrollment and verification flow | Auth service, TOTP/SMS OTP | P0 | 🟡 |
| SF-003 | Encryption at Rest & In Transit | AES-256 at rest, TLS 1.3 in transit for all data | Protect sensitive data (documents, payments, PII) | Encryption middleware, KMS integration | AWS KMS, SSL certificates | P0 | 🔴 |
| SF-004 | Document Security Vault | Encrypted storage for verification documents with access logging | Protect KYB documents from unauthorized access | Secure document storage with audit trail | S3 encrypted buckets, access logging | P0 | 🔴 |
| SF-005 | Session Management | Secure session tokens, automatic timeout, concurrent session limits | Prevent session hijacking | JWT with short expiry, refresh token rotation | Auth service, Redis session store | P0 | 🟡 |
| SF-006 | Rate Limiting & DDoS Protection | API rate limiting, WAF, DDoS mitigation | Prevent abuse and service disruption | Rate limiter middleware, AWS WAF, CloudFront | API gateway, WAF rules | P0 | 🟡 |
| SF-007 | Audit Logging (Immutable) | All privileged actions logged immutably with actor, action, timestamp, context | Forensic capability and compliance | Append-only audit log service | Audit log database, log integrity verification | P0 | 🔴 |
| SF-008 | PCI DSS Compliance | Card payment data handled per PCI DSS standards (via tokenization) | Legal payment processing compliance | Payment tokenization, no raw card storage | Payment gateway (Stripe/Paystack tokenization) | P0 | 🔴 |
| SF-009 | ODPC Data Protection Compliance | Kenya Data Protection Act compliance (consent, purpose limitation, deletion) | Legal data handling compliance | Data governance framework, consent management, deletion workflows | Privacy service, consent database | P0 | 🔴 |
| SF-010 | AML Transaction Monitoring | Automated monitoring for suspicious transaction patterns | Regulatory compliance and fraud prevention | Transaction monitoring rules engine | Finance service, AML rules engine | P1 | 🔴 |
| SF-011 | IP & Device Fingerprinting | Track device and IP patterns for fraud detection | Detect account takeover and multi-account fraud | Device fingerprint library, IP reputation service | Fraud service, fingerprint SDK | P1 | 🟡 |
| SF-012 | Penetration Testing Program | Quarterly external penetration testing | Proactive vulnerability discovery | Security testing pipeline | External security firm, staging environment | P1 | 🟡 |

---

### 12.3 AI FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| AI-001 | Fraud Detection Engine | ML models detecting anomalous seller, buyer, transaction, and listing patterns | Prevent fraud at scale beyond manual review | Real-time scoring pipeline with model serving | ML platform (SageMaker), feature store, transaction stream | P1 | 🔴 |
| AI-002 | Document Verification AI | Automated document authenticity checks (tamper detection, OCR, cross-reference) | Accelerate verification while improving accuracy | Computer vision + OCR pipeline for document analysis | Document AI service, verification APIs | P1 | 🟡 |
| AI-003 | Fake Review Detection | ML detection of fabricated or incentivized reviews | Maintain review integrity for Trust Score accuracy | NLP models analyzing review patterns, timing, language | Review service, NLP pipeline | P2 | 🟡 |
| AI-004 | Product Category Classification | Auto-categorize listings based on title, description, and images | Reduce seller listing friction and improve search | Image classification + text classification models | Catalog service, ML models | P2 | 🟢 |
| AI-005 | Intelligent Search Ranking | ML-powered search ranking incorporating Trust Score, relevance, and personalization | Improve product discovery and conversion | Learning-to-rank model with feature pipeline | Search service, ML platform | P2 | 🟢 |
| AI-006 | Chatbot Support (Tier 0) | AI-powered first-line support for common buyer/seller queries | Reduce support cost and response time | LLM-based chatbot with knowledge base RAG | Support service, LLM API, knowledge base | P2 | 🟡 |
| AI-007 | Price Anomaly Detection | Detect suspiciously low prices indicating counterfeit or bait-and-switch | Protect buyers from too-good-to-be-true listings | Statistical anomaly detection on pricing data | Catalog service, pricing analytics | P1 | 🟡 |
| AI-008 | Dispute Evidence Analysis | AI-assisted analysis of dispute photo evidence (product condition, packaging) | Accelerate dispute resolution with objective analysis | Computer vision for product condition assessment | Dispute service, CV models | P2 | 🟡 |
| AI-009 | Seller Risk Scoring | Composite ML risk score for sellers based on behavior, documents, and transaction patterns | Prioritize verification review and ongoing monitoring | Feature engineering pipeline with batch + real-time scoring | ML platform, seller service | P1 | 🟡 |
| AI-010 | Recommendation Engine | Personalized product recommendations based on browsing and purchase history | Increase GMV through relevant discovery | Collaborative filtering + content-based recommendation | User behavior tracking, ML models | P2 | 🟢 |
| AI-011 | Product Authenticity & Trust Insights | AI/rules evaluate product evidence, price range, category performance and measurable listing insights | Help buyers evaluate product-specific trust | Authenticity score, market-price analysis, similar-item delivery/return/dispute aggregates | Catalog, orders, delivery, review, dispute, AI platform | P1 | 🟡 |

---

### 12.4 BUSINESS FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| BF-001 | Seller Subscription Tiers | Free, Professional, Business, Enterprise plans with feature gating | Recurring revenue and seller success tooling | Subscription management with feature flags | Billing service, feature flag service | P1 | 🟢 |
| BF-002 | Commission Engine | Configurable commission rates by category, seller tier, and transaction value | Core marketplace revenue | Fee calculation and deduction at payout | Finance service, order service | P0 | 🟡 |
| BF-003 | Featured Product Placement | Paid product promotion in search, category, and homepage | Advertising revenue from verified sellers | Ad serving engine with auction or fixed pricing | Ad service, catalog service | P1 | 🟢 |
| BF-004 | Promotional Campaigns | Seller and platform-wide promotions (discounts, flash sales, coupons) | Drive GMV spikes and user acquisition | Promotion rules engine with coupon management | Campaign service, checkout integration | P1 | 🟡 |
| BF-005 | Seller Analytics Dashboard | Sales trends, conversion rates, top products, customer demographics | Enable data-driven seller decisions | Analytics aggregation pipeline with dashboard UI | Analytics service, data warehouse | P1 | 🟢 |
| BF-006 | Referral Program | Buyer and seller referral incentives (credit, fee discounts) | Organic growth through word-of-mouth | Referral tracking with reward fulfillment | Referral service, wallet/credit system | P2 | 🟢 |
| BF-007 | Trust Score System | Multi-dimensional seller reputation score (0–100) | Primary trust signal for buyers | Score calculation engine with weighted components | Review, verification, delivery, dispute services | P0 | 🟡 |
| BF-008 | Seller Onboarding Wizard | Step-by-step guided seller registration and first listing | Reduce seller activation friction | Multi-step form with progress tracking and validation | Seller service, verification service | P0 | 🟢 |
| BF-009 | Invoice & Receipt Generation | Automated tax-compliant invoices and receipts for all transactions | Tax compliance and buyer records | PDF generation service with KRA-compliant formatting | Finance service, order service | P1 | 🟢 |
| BF-010 | Bulk Product Upload | CSV/API bulk product listing for large sellers | Reduce listing friction for enterprise sellers | Batch import pipeline with validation | Catalog service, file processing | P2 | 🟢 |

---

### 12.5 MARKETPLACE FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| MF-001 | Category-Specific Verification | Enhanced verification for electronics (supplier docs), pharma (PPB license) | Category-level trust assurance | Conditional verification workflows per category | Verification service, category config | P1 | 🔴 |
| MF-002 | Product Reviews & Ratings | Verified purchase reviews with multi-dimensional ratings | Social proof for Trust Score | Review service with verified purchase validation | Order service, review moderation | P0 | 🟡 |
| MF-003 | Dispute Resolution System | Structured dispute filing, evidence upload, officer review, binding resolution | Core buyer/seller protection mechanism | Dispute workflow engine with SLA timers | Order, escrow, notification services | P0 | 🔴 |
| MF-004 | Return & Refund Policy Engine | Category-specific return windows and conditions enforced by platform | Standardize return expectations | Policy engine with automated refund triggers | Dispute service, escrow service | P1 | 🟡 |
| MF-005 | Courier Partner Integration | API integration with courier companies for pickup, tracking, and delivery | Logistics infrastructure | Courier API adapters with webhook processing | Courier partner APIs, tracking service | P0 | 🟡 |
| MF-006 | Geolocation & Local Discovery | Show nearby sellers and estimated delivery times by location | Improve local commerce relevance | Geolocation service with distance calculation | Maps API, seller location data | P1 | 🟢 |
| MF-007 | Product Comparison | Side-by-side product comparison across sellers | Help buyers make informed decisions | Comparison UI with attribute normalization | Catalog service, search service | P2 | 🟢 |
| MF-008 | Watchlist & Price Alerts | Notify buyers when watched product price drops or is back in stock | Re-engagement and conversion | Price monitoring service with notification triggers | Notification service, catalog service | P2 | 🟢 |
| MF-009 | Seller Response to Reviews | Sellers publicly respond to buyer reviews | Transparency and seller engagement | Review thread extension | Review service | P1 | 🟢 |
| MF-010 | Multi-Seller Cart | Purchase from multiple sellers in single checkout session | Convenience for buyers | Split order and escrow management | Cart service, order service, escrow service | P2 | 🟡 |

---

### 12.6 ADMIN FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| AF-001 | Admin Dashboard | Platform-wide KPIs, health metrics, and alert summary | Operational visibility for admin team | Metrics aggregation dashboard | Analytics service, all platform services | P0 | 🟢 |
| AF-002 | Content Moderation Queue | Review flagged listings, reviews, messages, and images | Maintain platform quality and policy compliance | Moderation queue with AI pre-screening | AI moderation, catalog service, review service | P0 | 🟡 |
| AF-003 | User Management | Warn, suspend, ban users with documented rationale and appeal process | Enforce platform policies | User status management with audit trail | User service, audit log | P0 | 🟡 |
| AF-004 | Verification Officer Dashboard | Application queue, document review, approval/rejection workflow | Core verification operations | Verification workflow engine | Verification service, document vault | P0 | 🔴 |
| AF-005 | Category Management | Create, edit, and configure product categories and attributes | Marketplace taxonomy management | Category CRUD with attribute schema management | Catalog service, admin API | P0 | 🟢 |
| AF-006 | Business Rules Engine | Configurable platform rules (fees, SLAs, policies) without code deployment | Operational agility | Rule configuration service with runtime evaluation | Config service, all affected services | P1 | 🟡 |
| AF-007 | Campaign Management | Create and manage platform promotions and events | Marketing and GMV driving | Campaign CRUD with scheduling and targeting | Campaign service | P1 | 🟢 |
| AF-008 | Audit Log Viewer | Search and review all privileged platform actions | Compliance and forensic investigation | Audit log query interface | Audit log service | P0 | 🟢 |
| AF-009 | System Configuration | Feature flags, maintenance mode, platform-wide settings | Controlled platform management | Configuration management service | Config service, feature flags | P0 | 🟡 |
| AF-010 | Report Generator | Generate operational, financial, and compliance reports | Business intelligence and regulatory reporting | Report generation pipeline with export formats | Data warehouse, analytics service | P1 | 🟢 |

---

### 12.7 FINANCE FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| FF-001 | Escrow Ledger | Real-time double-entry ledger for all escrow fund movements | Financial integrity and transparency | Ledger service with immutable entries | Database, reconciliation service | P0 | 🔴 |
| FF-002 | M-Pesa Integration (Escrow) | M-Pesa payment collection into escrow and disbursement to sellers | Kenya-primary payment method | Daraja API integration (STK Push, B2C, C2B) | Safaricom Daraja API, payment aggregator | P0 | 🔴 |
| FF-003 | Seller Payout Engine | Automated seller payouts upon escrow release (M-Pesa, bank transfer) | Seller payment fulfillment | Payout scheduling with batch processing | Escrow ledger, M-Pesa B2C, bank API | P0 | 🔴 |
| FF-004 | Payment Reconciliation | Automated matching of gateway transactions with internal ledger | Financial accuracy | Reconciliation engine with discrepancy alerting | Payment gateway reports, ledger service | P0 | 🔴 |
| FF-005 | Refund Processing | Process buyer refunds upon dispute resolution or cancellation | Buyer protection fulfillment | Refund workflow with escrow fund return | Escrow ledger, M-Pesa reversal/B2C | P0 | 🔴 |
| FF-006 | Multi-Payment Method Support | M-Pesa, Airtel Money, bank transfer, Visa/Mastercard | Payment accessibility | Multiple payment gateway adapters | Payment aggregators (Paystack, Flutterwave) | P1 | 🟡 |
| FF-007 | Financial Reporting Dashboard | Revenue, escrow balance, payout summary, fee collection reports | Business intelligence and audit | Financial data aggregation and visualization | Data warehouse, finance service | P1 | 🟢 |
| FF-008 | Tax Calculation & Reporting | VAT, withholding tax calculation on transactions and seller payouts | KRA tax compliance | Tax rules engine with reporting export | Finance service, KRA tax APIs (Phase 2) | P1 | 🟡 |
| FF-009 | Seller Wallet | Internal wallet for seller earnings, fees, and withdrawal requests | Seller financial management | Wallet service with transaction history | Finance service, payout engine | P1 | 🟡 |
| FF-010 | Chargeback Management | Handle card payment chargebacks with evidence submission | Protect platform from card fraud losses | Chargeback workflow with evidence collection | Payment gateway, dispute service | P2 | 🟡 |

---

### 12.8 NOTIFICATION FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| NF-001 | Push Notifications (Mobile) | Real-time push for order updates, delivery, disputes, promotions | Keep users informed and engaged | Push notification service (FCM/APNs) | Mobile app, FCM/APNs | P0 | 🟢 |
| NF-002 | SMS Notifications | SMS for OTP, order confirmations, delivery updates | Reach users without app installed | SMS gateway integration (Africa's Talking) | SMS provider API | P0 | 🟡 |
| NF-003 | Email Notifications | Transactional emails (receipts, verification status, dispute updates) | Formal communication and record-keeping | Email service (SES/SendGrid) with templates | Email provider, template engine | P0 | 🟢 |
| NF-004 | In-App Notification Center | Notification history and management within app | User-controlled notification access | Notification storage and display service | Notification service, user service | P1 | 🟢 |
| NF-005 | WhatsApp Business Notifications | Order updates via WhatsApp Business API (Phase 2) | Meet users on preferred channel | WhatsApp Business API integration | WhatsApp Business API provider | P2 | 🟡 |
| NF-006 | Notification Preferences | User-configurable notification channels and frequency | Respect user preferences (ODPC compliance) | Preference management service | User service, notification service | P1 | 🟢 |
| NF-007 | Escrow Status Alerts | Specific alerts for payment held, released, refunded | Critical financial status transparency | Event-driven notification triggers | Escrow service, notification service | P0 | 🟢 |

---

### 12.9 ANALYTICS FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| AN-001 | Platform KPI Dashboard | DAU, MAU, GMV, conversion, fraud rate, escrow success real-time dashboard | Executive and operational visibility | Real-time metrics pipeline with dashboard UI | Data warehouse, streaming analytics | P0 | 🟢 |
| AN-002 | Seller Performance Analytics | Per-seller sales, conversion, fulfillment rate, dispute rate | Seller success and Trust Score input | Seller-level metrics aggregation | Order, delivery, dispute services | P1 | 🟢 |
| AN-003 | Fraud Analytics Dashboard | Fraud attempt volume, detection rate, false positive rate, loss amount | Fraud team operational visibility | Fraud metrics aggregation | Fraud service, AI engine | P1 | 🟡 |
| AN-004 | Customer Behavior Analytics | Browse patterns, cart abandonment, purchase frequency, retention cohorts | Product and marketing optimization | User behavior event tracking and analysis | Event tracking SDK, data warehouse | P1 | 🟢 |
| AN-005 | Verification Analytics | Application volume, approval rate, processing time, rejection reasons | Verification team optimization | Verification metrics aggregation | Verification service | P1 | 🟢 |
| AN-006 | Financial Analytics | Revenue breakdown, escrow float, payout volume, fee collection trends | Finance team and investor reporting | Financial metrics aggregation | Finance service, data warehouse | P1 | 🟢 |
| AN-007 | A/B Testing Framework | Test feature variations, UI changes, and pricing with statistical significance | Data-driven product decisions | Experiment framework with traffic splitting | Feature flag service, analytics | P2 | 🟢 |
| AN-008 | Custom Report Builder | Admin-configurable reports with filters, date ranges, and export | Ad-hoc business intelligence | Report query builder with CSV/PDF export | Data warehouse, admin dashboard | P2 | 🟢 |

---

### 12.10 FUTURE FEATURES

| ID | Feature | Description | Business Purpose | Technical Purpose | Dependencies | Priority | Risk |
|----|---------|-------------|------------------|-------------------|--------------|----------|------|
| FU-001 | Video Product Listings | Short video product demonstrations (TikTok-style) | Enhanced product discovery and conversion | Video upload, processing, and streaming | CDN, video processing pipeline | P3 | 🟡 |
| FU-002 | Live Shopping Events | Live-streamed product demonstrations with in-app purchase | Social commerce and engagement | Live streaming infrastructure with commerce overlay | Streaming service, checkout integration | P3 | 🟡 |
| FU-003 | Buy Now Pay Later (BNPL) | Installment payment plans for verified buyers | Increase average order value | BNPL provider integration with credit scoring | BNPL partner API, finance service | P3 | 🔴 |
| FU-004 | Seller Financing | Business loans based on TM transaction history | Seller growth and platform lock-in | Lending partner integration with TM data API | Lending partner, analytics service | P3 | 🔴 |
| FU-005 | Cross-Border Marketplace | Verified international sellers selling to African buyers | Expanded product selection | Cross-border payment, customs, and shipping integration | International payment, customs APIs | P3 | 🔴 |
| FU-006 | Trust Market API Marketplace | Third-party apps and integrations for sellers | Platform ecosystem expansion | App store infrastructure with OAuth and webhooks | API gateway, developer portal | P3 | 🟡 |
| FU-007 | Augmented Reality Product View | AR product visualization (furniture, fashion) | Reduce expectation mismatch disputes | AR SDK integration with product models | AR SDK, mobile app | P3 | 🟢 |
| FU-008 | Blockchain Verification Records | Immutable verification and transaction records on blockchain | Enhanced trust transparency | Blockchain integration for audit records | Blockchain platform (Phase 5+) | P3 | 🟡 |
| FU-009 | AI Shopping Assistant | Conversational AI helping buyers find and evaluate products | Personalized shopping experience | LLM with product catalog RAG | LLM API, catalog service, search | P3 | 🟢 |
| FU-010 | White-Label Marketplace | License TM platform to governments and large enterprises | B2B platform revenue | Multi-tenant architecture with customization | Full platform, tenant management | P3 | 🟡 |

---

## 13. FEATURE SPECIFICATIONS

This section provides detailed specifications for the highest-priority Phase 1 features. Each specification follows a consistent template for engineering implementation.

---

### 13.1 CF-006: Escrow Payment Processing

**Feature ID:** CF-006  
**Priority:** P0 (Must Have — Phase 1)  
**Owner:** Backend Architecture Team  

#### 13.1.1 Overview

Escrow Payment Processing is the foundational trust mechanism of Trust Market. When a buyer completes checkout, funds are collected via M-Pesa (or other payment methods) and held in a platform escrow account. Funds remain held until delivery is confirmed by the buyer (or auto-confirmed after 72 hours) or until a dispute is resolved. Upon release trigger, funds are disbursed to the seller minus platform commission and fees.

#### 13.1.2 User Stories

| ID | As a... | I want to... | So that... |
|----|---------|-------------|------------|
| US-006-01 | Buyer | Pay via M-Pesa with funds held until I confirm delivery | My money is protected if the seller doesn't deliver |
| US-006-02 | Seller | Receive payment automatically when buyer confirms delivery | I don't have to chase buyers for payment or deal with fake M-Pesa screenshots |
| US-006-03 | Finance Officer | View real-time escrow ledger balances | I can ensure fund integrity and regulatory compliance |
| US-006-04 | Buyer | Receive a refund if dispute is resolved in my favor | I am protected when products don't match descriptions |
| US-006-05 | Admin | View all escrow transactions and their statuses | I can monitor platform financial health |

#### 13.1.3 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-006-01 | System shall initiate M-Pesa STK Push upon checkout confirmation | P0 |
| FR-006-02 | System shall hold collected funds in escrow ledger (not disburse to seller) | P0 |
| FR-006-03 | System shall release escrow to seller upon buyer delivery confirmation | P0 |
| FR-006-04 | System shall auto-release escrow 72 hours after delivery status if buyer does not confirm or dispute | P0 |
| FR-006-05 | System shall freeze escrow upon dispute initiation until resolution | P0 |
| FR-006-06 | System shall refund buyer upon dispute resolution in buyer's favor | P0 |
| FR-006-07 | System shall deduct platform commission and escrow fee before seller disbursement | P0 |
| FR-006-08 | System shall support partial refunds for partial disputes | P1 |
| FR-006-09 | System shall send notification at each escrow state change | P0 |
| FR-006-10 | System shall maintain immutable audit trail of all escrow state transitions | P0 |
| FR-006-11 | System shall handle M-Pesa payment timeout (buyer doesn't complete STK Push within 5 minutes) | P0 |
| FR-006-12 | System shall handle M-Pesa payment failure with retry option | P0 |

#### 13.1.4 Escrow State Machine

```
[CREATED] → buyer initiates checkout
    ↓
[PAYMENT_PENDING] → STK Push sent to buyer
    ↓ (payment success)          ↓ (timeout/failure)
[HELD]                          [PAYMENT_FAILED] → order cancelled
    ↓ (buyer confirms delivery OR 72hr auto-confirm)
[RELEASE_PENDING] → payout queued
    ↓ (payout success)
[RELEASED] → seller paid
    
[HELD] → (dispute initiated)
[FROZEN] → dispute in progress
    ↓ (resolved: buyer wins)     ↓ (resolved: seller wins)
[REFUNDED]                       [RELEASE_PENDING] → [RELEASED]
    ↓ (partial resolution)
[PARTIALLY_REFUNDED] → remaining released to seller
```

#### 13.1.5 Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-006-01 | Escrow state transition latency | < 2 seconds |
| NFR-006-02 | Payment collection success rate | ≥ 99.5% |
| NFR-006-03 | Payout processing time after release trigger | ≤ 24 hours (T+1) |
| NFR-006-04 | Escrow ledger accuracy | 100% (zero tolerance for discrepancies) |
| NFR-006-05 | Concurrent escrow transactions supported | 10,000+ per minute (Phase 3 target) |
| NFR-006-06 | Audit trail completeness | 100% of state transitions logged |

#### 13.1.6 Integration Points

- **M-Pesa Daraja API:** STK Push (C2B), B2C (seller payout), reversal (refund)
- **Order Service:** Order status synchronization
- **Notification Service:** Escrow status alerts
- **Dispute Service:** Freeze/unfreeze triggers
- **Finance Service:** Reconciliation, reporting
- **Audit Log Service:** Immutable event recording

---

### 13.2 CF-002: Seller KYB Verification

**Feature ID:** CF-002  
**Priority:** P0 (Must Have — Phase 1)  
**Owner:** Verification Team + Backend Architecture  

#### 13.2.1 Overview

Seller KYB Verification is the gatekeeper feature that ensures only legitimate, registered businesses can sell on Trust Market. No product listing can go live without completed and approved verification. This is the single most important feature distinguishing TM from all competitors.

#### 13.2.2 Verification Requirements by Business Type

| Business Type | Required Documents | Additional Checks |
|---------------|-------------------|-------------------|
| **Sole Proprietorship** | National ID, KRA PIN, business name registration (BN-2), bank statement (3 months) | ID cross-reference, KRA PIN validation |
| **Limited Company (LTD)** | Certificate of Incorporation, CR12 (directors), KRA PIN (company), director IDs, board resolution, bank statement (3 months) | Company registry lookup, director cross-reference |
| **Partnership** | Partnership deed, registration certificate, partner IDs, KRA PIN, bank statement | Partner identity verification |
| **Micro-Enterprise (simplified)** | National ID, KRA PIN (individual), M-Pesa statement (3 months), physical address verification | Agent visit or video verification |

#### 13.2.3 Verification Workflow

```
[Seller submits application]
    ↓
[Automated pre-checks]
    ├── Document completeness check
    ├── OCR extraction and validation
    ├── KRA PIN API validation
    ├── Business registry API lookup (where available)
    └── AI document authenticity scan
    ↓
[Assigned to Verification Officer]
    ↓
[Officer review (SLA: 48 hours)]
    ├── APPROVE → Seller activated, Trust Score initialized at 50
    ├── REJECT → Reason documented, seller notified, reapplication allowed after 30 days
    └── REQUEST INFO → Seller notified of missing/unclear documents, 14-day deadline
    ↓
[Annual re-verification triggered at 12 months]
```

#### 13.2.4 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-002-01 | No seller can create product listings without APPROVED verification status | P0 |
| FR-002-02 | System shall validate document completeness before submission acceptance | P0 |
| FR-002-03 | System shall perform automated KRA PIN validation via API | P0 |
| FR-002-04 | System shall store documents in encrypted vault with access logging | P0 |
| FR-002-05 | System shall assign applications to verification officers with SLA tracking | P0 |
| FR-002-06 | System shall notify seller of status changes (approved/rejected/needs info) | P0 |
| FR-002-07 | System shall maintain immutable audit trail of all verification decisions | P0 |
| FR-002-08 | System shall trigger annual re-verification at 12-month anniversary | P1 |
| FR-002-09 | System shall support category-specific additional verification requirements | P1 |
| FR-002-10 | System shall calculate initial Trust Score upon approval (base: 50) | P0 |

---

### 13.3 MF-003: Dispute Resolution System

**Feature ID:** MF-003  
**Priority:** P0 (Must Have — Phase 1)  
**Owner:** Operations + Backend Architecture  

#### 13.3.1 Overview

The Dispute Resolution System provides a structured, evidence-based, time-bound process for resolving buyer-seller conflicts. It is the enforcement mechanism that makes escrow protection real—not theoretical.

#### 13.3.2 Dispute Categories

| Category | Description | Default Resolution Bias |
|----------|-------------|------------------------|
| **Non-delivery** | Product never arrived despite marked as shipped | Buyer |
| **Product not as described** | Product significantly differs from listing | Buyer |
| **Damaged product** | Product arrived damaged or defective | Buyer |
| **Wrong product** | Different product than ordered was delivered | Buyer |
| **Partial delivery** | Incomplete order received | Partial refund |
| **Buyer fraud** | Buyer claims non-delivery but POD exists | Seller |
| **Quality dispute** | Subjective quality disagreement (non-electronics) | Evidence-based |

#### 13.3.3 Dispute Workflow

```
[Buyer initiates dispute within 7 days of delivery confirmation/auto-confirm]
    ↓
[Escrow FROZEN immediately]
    ↓
[Seller notified — 48 hours to respond with evidence]
    ↓
[Dispute Officer review (SLA: 72 hours from seller response)]
    ├── Evidence evaluation (photos, tracking, POD, messages)
    ├── AI-assisted evidence analysis (Phase 2)
    └── Decision rendered
    ↓
[Resolution executed]
    ├── Buyer wins → Full/partial refund from escrow
    ├── Seller wins → Escrow released to seller
    └── Compromise → Partial refund + partial release
    ↓
[Both parties notified with decision rationale]
    ↓
[Appeal window: 7 days (one appeal allowed)]
```

#### 13.3.4 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-003-01 | Buyer can initiate dispute within 7 days of delivery confirmation | P0 |
| FR-003-02 | Escrow shall freeze immediately upon dispute initiation | P0 |
| FR-003-03 | Seller shall have 48 hours to respond with counter-evidence | P0 |
| FR-003-04 | Dispute officer shall resolve within 72 hours of seller response | P0 |
| FR-003-05 | Both parties shall receive written decision with rationale | P0 |
| FR-003-06 | Resolution shall automatically trigger escrow action (refund/release) | P0 |
| FR-003-07 | Each party shall have one appeal within 7 days of decision | P1 |
| FR-003-08 | Dispute outcome shall affect seller Trust Score | P0 |
| FR-003-09 | System shall support photo and document evidence upload (max 10 files, 10MB each) | P0 |
| FR-003-10 | System shall track and report dispute resolution SLA compliance | P0 |

---

### 13.4 BF-007: Trust Score System

**Feature ID:** BF-007  
**Priority:** P0 (Must Have — Phase 1)  

#### 13.4.1 Trust Score Components

| Component | Weight | Range | Source |
|-----------|--------|-------|--------|
| Verification Depth | 20% | 0–100 | Progressive trust level, document strength and physical-verification evidence |
| Delivery Performance | 25% | 0–100 | On-time delivery rate, average delivery time |
| Buyer Reviews | 25% | 0–100 | Average rating, review volume, verified purchase ratio |
| Dispute History | 15% | 0–100 | Dispute rate, resolution outcomes, appeal results |
| Platform Tenure | 5% | 0–100 | Months active, transaction volume consistency |
| Response Rate | 10% | 0–100 | Inquiry response time, dispute response compliance |

#### 13.4.2 Trust Score Tiers

| Tier | Score Range | Badge | Benefits |
|------|-------------|-------|----------|
| **Business Verified** | 50 (initial) | Business Verified | Basic listing, standard escrow |
| **Trusted** | 70–84 | Trusted Seller | Featured eligibility, stronger buyer trust placement |
| **Excellent** | 85–94 | Excellent Seller | Priority search ranking and premium-program eligibility |
| **Trusted Merchant** | 95–100 | Trusted Merchant | Featured placement, priority support and faster payout eligibility while escrow policy remains intact |

#### 13.4.3 Trust Score Rules

- Score recalculated daily (batch) and on significant events (dispute resolution, review posted)
- Score cannot be purchased or manipulated
- Fake review detection (AI-002) feeds into review component
- Score decrease triggers: dispute lost (-5 to -15), late delivery streak (-2 per incident), policy violation (-10 to -50)
- Score below 40 triggers automatic listing suspension pending review
- Score below 25 triggers account suspension
- Level 5 Trusted Merchant requires both qualifying Trust Score and sustained compliance/order-history checks; it is removed when eligibility fails

#### 13.4.4 Delivery Commitment Score

Delivery Commitment Score is a buyer-facing seller performance metric separate from identity verification. It measures whether a seller reliably meets the delivery promises shown before checkout.

| Component | Meaning |
|---|---|
| On-time delivery rate | Orders delivered within promised window plus valid grace. |
| Average delivery time | Mean/median time from order confirmation to delivery by category/region. |
| Late delivery percentage | Share of orders missing commitment without valid pause/extension. |
| Cancelled order rate | Seller-caused cancellations and out-of-stock failures. |
| Courier handoff time | Time from confirmed order to courier pickup/handoff. |
| Packaging quality rating | Buyer/courier feedback and damage-related evidence. |
| Delivery reliability trend | Recent improvement/decline over rolling periods. |

Public display example: Seller Trust Score 98.7; On-Time Delivery 99.3%; Average Delivery Time 1.8 days; Verified Orders 12,841; Dispute Rate 0.2%; Refund Rate 0.4%. Each number must include calculation period and definition in the Trust Passport.

---

## 14. BUSINESS RULES

Business rules define the logic that governs platform behavior. These rules are configurable via the Business Rules Engine (AF-006) but defaults are specified here.

---

### 14.1 Verification Rules

| Rule ID | Rule | Rationale |
|---------|------|-----------|
| BR-V-001 | No seller may list products without APPROVED verification status | Core trust guarantee |
| BR-V-002 | Verification must be renewed annually; expired verification suspends listings | Ongoing legitimacy |
| BR-V-003 | Rejected applicants may reapply after 30 days with corrected documents | Fairness with fraud prevention |
| BR-V-004 | Electronics sellers require enhanced verification (supplier documentation) | Category fraud prevention |
| BR-V-005 | Pharmaceutical sellers require PPB license verification | Public health protection |
| BR-V-006 | Verification Officer must document rejection reason with specific evidence | Accountability and appeal basis |
| BR-V-007 | No single Verification Officer may approve more than 25 applications per day | Quality control against rubber-stamping |
| BR-V-008 | Applications flagged by AI fraud detection must undergo enhanced manual review | AI-human collaboration |

### 14.2 Escrow Rules

| Rule ID | Rule | Rationale |
|---------|------|-----------|
| BR-E-001 | 100% of buyer payments must flow through escrow; direct seller payment is prohibited | Core trust model |
| BR-E-002 | Escrow auto-releases 72 hours after delivery confirmation if buyer takes no action | Prevent indefinite holds |
| BR-E-003 | Escrow freezes immediately upon dispute initiation; no partial release during active dispute | Buyer protection during disputes |
| BR-E-004 | Seller payout occurs T+1 (next business day) after escrow release trigger | Operational processing window |
| BR-E-005 | Platform commission and escrow fee deducted at release, not at collection | Simplifies refund processing |
| BR-E-006 | Maximum escrow hold period and delivery-miss refund are policy-engine driven by promised window, valid delivery events, pauses/extensions and finance risk limits | Prevent indefinite fund locking without unfairly penalizing valid long-lead deliveries |
| BR-E-007 | High-value transactions (≥ KES 100,000) require extended buyer confirmation window (7 days) | Higher-value protection |
| BR-E-008 | Escrow fund pool must be reconciled daily with zero tolerance for discrepancies | Financial integrity |
| BR-E-009 | Delivery-miss auto-refund must evaluate promised delivery window, grace period, valid tracking updates, buyer unavailability, pre-order dates, imported-goods policy and force majeure before refund | Fairness across different product/shipping models |

### 14.3 Dispute Rules

| Rule ID | Rule | Rationale |
|---------|------|-----------|
| BR-D-001 | Disputes must be initiated within 7 days of delivery confirmation or auto-confirm | Reasonable window with finality |
| BR-D-002 | Seller has 48 hours to respond to dispute with evidence | Fair hearing for seller |
| BR-D-003 | Dispute resolution SLA: 72 hours from seller response (or 72 hours from initiation if seller doesn't respond) | Buyer confidence in timely resolution |
| BR-D-004 | Non-response by seller within 48 hours defaults to buyer-favorable resolution | Incentive for seller engagement |
| BR-D-005 | Each party allowed one appeal within 7 days; appeal decision is final | Balance fairness with finality |
| BR-D-006 | Dispute lost by seller decreases Trust Score by 5–15 points based on severity | Reputation consequence |
| BR-D-007 | Sellers with dispute rate > 5% of orders trigger automatic review | Systemic seller quality control |
| BR-D-008 | Buyers filing disputes on > 20% of orders trigger fraud review | Buyer-side fraud prevention |

### 14.4 Listing Rules

| Rule ID | Rule | Rationale |
|---------|------|-----------|
| BR-L-001 | Product listings must include at least 1 photo, title, description, price, and stock quantity | Minimum listing quality |
| BR-L-002 | Prohibited items (weapons, illegal drugs, counterfeit goods) are not listable | Legal compliance and safety |
| BR-L-003 | Price must be in KES for Phase 1 | Market consistency |
| BR-L-004 | Listings flagged by AI moderation enter review queue before removal | Prevent false positives |
| BR-L-005 | Sellers may have maximum 50 active listings on Free tier; unlimited on paid tiers | Subscription incentive |
| BR-L-006 | Product images must not contain contact information or external URLs | Keep commerce on-platform |
| BR-L-007 | Listing title and description must accurately represent the product | Misrepresentation prevention |

### 14.5 Review Rules

| Rule ID | Rule | Rationale |
|---------|------|-----------|
| BR-R-001 | Only buyers with completed (delivered) orders can leave reviews | Verified purchase requirement |
| BR-R-002 | Reviews must be submitted within 14 days of delivery confirmation | Timely feedback |
| BR-R-003 | One review per order (edit allowed within 48 hours of submission) | Prevent review spam |
| BR-R-004 | Reviews cannot contain contact information, profanity, or hate speech | Content quality |
| BR-R-005 | Sellers may respond to reviews but may not edit or delete buyer reviews | Review integrity |
| BR-R-006 | Reviews detected as fake by AI are removed and flagged | Trust Score accuracy |

### 14.6 Financial Rules

| Rule ID | Rule | Rationale |
|---------|------|-----------|
| BR-F-001 | Platform commission: 5% standard, tiered reductions for subscription sellers | Revenue with seller incentive |
| BR-F-002 | Escrow fee: 1.5% (min KES 20, max KES 500) | Trust service monetization |
| BR-F-003 | Verification fee: KES 1,500 standard (non-refundable except platform error) | Verification cost recovery |
| BR-F-004 | Minimum transaction value: KES 100 | Economic viability of escrow processing |
| BR-F-005 | Maximum transaction value (Phase 1): KES 500,000 | Risk management during launch |
| BR-F-006 | Refunds processed within 48 hours of dispute resolution | Buyer protection SLA |
| BR-F-007 | All financial amounts stored and processed in KES (Phase 1) | Currency consistency |
| BR-F-008 | Seller payout minimum: KES 100 (accumulate until threshold) | M-Pesa minimum transaction cost |

---

## 15. SUCCESS METRICS & KPIs

---

### 15.1 User Metrics

| KPI | Definition | Phase 1 Target (Month 12) | Measurement Frequency | Owner |
|-----|------------|--------------------------|----------------------|-------|
| **Daily Active Users (DAU)** | Unique users performing any action per day | 15,000 | Daily | Product |
| **Monthly Active Users (MAU)** | Unique users performing any action per month | 250,000 | Monthly | Product |
| **DAU/MAU Ratio** | Stickiness indicator | ≥ 20% | Daily | Product |
| **New User Registrations** | New buyer accounts created per month | 25,000/month (Month 12) | Daily | Growth |
| **Customer Retention (M1)** | % of buyers making second purchase within 30 days | ≥ 35% | Monthly | Product |
| **Customer Retention (M3)** | % of buyers active in Month 3 after first purchase | ≥ 25% | Monthly | Product |
| **Net Promoter Score (NPS)** | Customer loyalty metric | ≥ 50 | Quarterly | Support |

### 15.2 Trust & Safety Metrics

| KPI | Definition | Phase 1 Target | Measurement Frequency | Owner |
|-----|------------|---------------|----------------------|-------|
| **Fraud Rate** | Confirmed fraud transactions / total transactions | ≤ 0.3% | Daily | Fraud Team |
| **Fraud Detection Rate** | Fraud caught pre-completion / total fraud attempts | ≥ 95% | Daily | AI Team |
| **Seller Approval Rate** | Approved applications / total applications | 60–75% (too high = weak verification) | Weekly | Verification |
| **False Approval Rate** | Approved sellers later confirmed fraudulent / total approved | ≤ 1% | Monthly | Verification |
| **Escrow Success Rate** | Transactions completed without dispute / total escrow transactions | ≥ 97% | Daily | Finance |
| **Dispute Rate** | Orders with disputes / total completed orders | ≤ 3% | Daily | Operations |
| **Dispute Resolution Time** | Median hours from dispute initiation to resolution | ≤ 72 hours | Daily | Operations |
| **Trust Score Growth** | Average seller Trust Score across platform | ≥ 65 (Month 12) | Weekly | Product |
| **Verification SLA Compliance** | Applications reviewed within 48 hours / total applications | ≥ 95% | Daily | Verification |

### 15.3 Operational Metrics

| KPI | Definition | Phase 1 Target | Measurement Frequency | Owner |
|-----|------------|---------------|----------------------|-------|
| **Average Delivery Time** | Mean hours from order confirmation to delivery confirmation | ≤ 72 hours (Nairobi), ≤ 120 hours (nationwide) | Daily | Operations |
| **Delivery Success Rate** | Successful first-attempt deliveries / total delivery attempts | ≥ 90% | Daily | Logistics |
| **Delivery Commitment Score** | Seller delivery reliability from promised-window adherence, handoff time, cancellation rate, packaging quality and trend | ≥ 85 platform average by Month 12 | Daily | Trust/Operations |
| **Order Fulfillment Rate** | Orders shipped within stated handling time / total orders | ≥ 95% | Daily | Operations |
| **Platform Uptime** | System availability | ≥ 99.9% | Continuous | DevOps |
| **Page Load Time (3G)** | Median page load on 3G connection | ≤ 3 seconds | Continuous | Engineering |
| **Customer Satisfaction (CSAT)** | Post-interaction satisfaction score | ≥ 4.5/5.0 | Per interaction | Support |
| **Support First Response Time** | Median time to first support response | ≤ 15 minutes (chat), ≤ 4 hours (email) | Daily | Support |
| **Support Resolution Time** | Median time to resolve support tickets | ≤ 24 hours | Daily | Support |

### 15.4 Financial Metrics

| KPI | Definition | Phase 1 Target (Month 12) | Measurement Frequency | Owner |
|-----|------------|---------------------------|----------------------|-------|
| **Gross Merchandise Value (GMV)** | Total value of goods sold through platform | KES 2B (cumulative Year 1) | Daily | Finance |
| **Revenue** | Total platform revenue (all streams) | KES 120M (Year 1) | Monthly | Finance |
| **Average Order Value (AOV)** | GMV / total orders | KES 3,500 | Daily | Finance |
| **Take Rate** | Platform revenue / GMV | 6–8% | Monthly | Finance |
| **Revenue per Active Seller** | Total revenue / active sellers | KES 24,000/month | Monthly | Finance |
| **Customer Acquisition Cost (CAC)** | Total acquisition spend / new buyers | ≤ KES 200 | Monthly | Growth |
| **Lifetime Value (LTV)** | Average revenue per buyer over 12-month lifetime | ≥ KES 1,500 | Monthly | Finance |
| **LTV/CAC Ratio** | Unit economics health indicator | ≥ 7.5x | Monthly | Finance |
| **Escrow Float Balance** | Total funds held in escrow at any time | Monitor (regulatory compliance) | Daily | Finance |
| **Seller Payout Accuracy** | Correct payouts / total payouts | 100% | Daily | Finance |

### 15.5 Growth Metrics

| KPI | Definition | Phase 1 Target | Measurement Frequency | Owner |
|-----|------------|---------------|----------------------|-------|
| **Active Verified Sellers** | Sellers with ≥ 1 sale in last 30 days | 3,000 (Month 12) | Monthly | Growth |
| **Products Listed** | Total active product listings | 100,000 (Month 12) | Daily | Product |
| **Conversion Rate** | Orders / unique product page views | ≥ 2.5% | Daily | Product |
| **Referral Rate** | New users from referrals / total new users | ≥ 15% | Monthly | Growth |
| **App Downloads** | Total mobile app installations | 500,000 (Month 12) | Daily | Growth |
| **Market Share (Kenya e-commerce)** | TM GMV / estimated total Kenya e-commerce GMV | ≥ 5% (Month 12) | Quarterly | Strategy |

---

## 16. RISK ASSESSMENT

---

### 16.1 Technical Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| TR-001 | M-Pesa API downtime or changes breaking escrow flow | Medium | Critical | Multi-payment method support; payment aggregator redundancy; graceful degradation with retry queues; Safaricom partnership for SLA guarantees |
| TR-002 | Escrow ledger discrepancy (financial data corruption) | Low | Critical | Double-entry ledger architecture; daily automated reconciliation; immutable audit trail; dual-control for manual adjustments; external audit quarterly |
| TR-003 | Platform scalability failure during traffic spike | Medium | High | Auto-scaling infrastructure (AWS); load testing before campaigns; CDN for static assets; database read replicas; circuit breakers |
| TR-004 | Search engine performance degradation at catalog scale | Medium | Medium | Elasticsearch cluster with sharding; search result caching; incremental indexing; performance monitoring with alerts |
| TR-005 | Mobile app crashes on low-end Android devices prevalent in Kenya | High | High | Device testing matrix including low-end devices; progressive loading; offline capability for order viewing; crash reporting (Sentry) |
| TR-006 | Third-party courier API integration failures | Medium | High | Multiple courier partners; fallback manual status updates; SLA monitoring per partner; courier partner redundancy in major cities |
| TR-007 | Data loss from infrastructure failure | Low | Critical | Multi-AZ deployment; automated backups (hourly); disaster recovery plan with RPO ≤ 1 hour, RTO ≤ 4 hours; regular DR drills |
| TR-008 | AI fraud model false positive rate blocking legitimate transactions | Medium | Medium | Human review queue for flagged transactions; model retraining pipeline; false positive monitoring dashboard; gradual model rollout with A/B testing |

### 16.2 Financial Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| FR-001 | Escrow fund regulatory classification uncertainty in Kenya | Medium | Critical | Early engagement with CBK for regulatory clarity; legal opinion on escrow licensing; segregated escrow accounts; transparent fund management |
| FR-002 | Fraud losses exceeding revenue | Medium | High | AI fraud detection; escrow model limits exposure; fraud reserve fund (1% of GMV); insurance partnership for fraud losses |
| FR-003 | Seller payout failures (M-Pesa B2C limits/errors) | Medium | High | Batch payout processing during off-peak; payout retry logic; alternative payout methods (bank transfer); seller notification of payout status |
| FR-004 | Currency fluctuation (Phase 2+ multi-country) | Low | Medium | Local currency processing per market; no cross-border currency exposure in Phase 1 |
| FR-005 | Insufficient revenue to cover verification and fraud costs | Medium | High | Verification fees cover processing cost; tiered commission ensures sustainability; subscription revenue provides baseline; unit economics monitoring from Month 1 |
| FR-006 | Chargeback fraud on card payments | Low | Medium | Card payments limited to Phase 2; 3D Secure mandatory; chargeback evidence automation; card payment fraud monitoring |

### 16.3 Operational Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| OR-001 | Verification officer bottleneck delaying seller onboarding | High | High | AI document pre-screening; tiered verification (auto-approve low-risk); scalable officer hiring plan; SLA monitoring with escalation |
| OR-002 | Dispute resolution backlog during growth | Medium | High | Tiered dispute handling (auto-resolve clear cases); dispute officer scaling plan; AI evidence analysis (Phase 2); SLA monitoring |
| OR-003 | Courier partner service quality inconsistency | High | Medium | Courier performance scoring; buyer feedback on delivery; partner SLA enforcement; alternative partner routing for underperformers |
| OR-004 | Customer support volume exceeding capacity | Medium | Medium | AI chatbot Tier 0 (Phase 2); comprehensive knowledge base; canned response library; support team scaling plan |
| OR-005 | Insider threat in verification or finance teams | Low | Critical | Dual-control for sensitive actions; immutable audit logs; background checks for officers; rotation of verification assignments; anomaly detection on officer behavior |
| OR-006 | Seller mass exodus due to commission/fees | Medium | Medium | Competitive fee benchmarking; value demonstration (ROI analytics for sellers); tiered pricing; grandfather pricing for early adopters |

### 16.4 Legal Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| LR-001 | Non-compliance with Kenya Data Protection Act (ODPC) | Low | Critical | Privacy-by-design architecture; DPO appointment; data protection impact assessments; consent management; Kenya data residency |
| LR-002 | Consumer protection law violations (CAK) | Low | High | Legal review of all policies; CAK engagement; transparent terms of service; compliant refund/dispute policies |
| LR-003 | Escrow operation without required financial license | Medium | Critical | Early CBK engagement; legal structuring of escrow accounts; partnership with licensed payment institution |
| LR-004 | Intellectual property disputes (counterfeit listings) | Medium | Medium | DMCA-style takedown process; seller indemnification in terms; AI counterfeit detection; brand owner reporting portal |
| LR-005 | Tax compliance failures (VAT, withholding tax) | Medium | High | Tax calculation engine; KRA integration (Phase 2); automated tax reporting; CPA review of tax logic |
| LR-006 | Cross-border regulatory complexity (Phase 2+) | High | High | Legal review per market before entry; local entity establishment; local legal counsel per country; phased expansion |

### 16.5 Fraud Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| FR-001 | Sophisticated document forgery passing verification | Medium | Critical | AI document authenticity detection; multi-source cross-referencing; enhanced verification for high-risk categories; periodic re-verification |
| FR-002 | Buyer-side fraud (false non-delivery claims) | Medium | High | POD requirement; delivery photo evidence; buyer dispute rate monitoring; AI evidence analysis; buyer Trust Score (Phase 2) |
| FR-003 | Seller account takeover post-verification | Low | High | MFA mandatory for sellers; anomaly detection on seller behavior; session management; IP/device fingerprinting |
| FR-004 | Collusion between buyer, seller, and courier | Low | High | Separate party communication channels; collusion pattern detection in AI engine; random audit of delivered orders |
| FR-005 | Money laundering through marketplace transactions | Low | Critical | AML transaction monitoring; suspicious activity reporting to FRC; transaction limits; KYC for high-value transactions |
| FR-006 | Review manipulation (fake positive/negative reviews) | Medium | Medium | Verified purchase requirement; AI fake review detection; review velocity monitoring; IP/device analysis of reviewers |

### 16.6 Cybersecurity Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| CR-001 | Data breach exposing verification documents and PII | Low | Critical | Encryption at rest/transit; access logging; penetration testing; SOC 2 compliance; incident response plan; breach notification procedure |
| CR-002 | DDoS attack during promotional event | Medium | High | AWS WAF + CloudFront; auto-scaling; DDoS protection service; rate limiting; incident response playbook |
| CR-003 | API abuse / scraping | Medium | Medium | Rate limiting; API key management; bot detection; CAPTCHA on sensitive endpoints; legal terms prohibiting scraping |
| CR-004 | Supply chain attack (compromised dependency) | Low | High | Dependency scanning (Snyk/Dependabot); pinned versions; private package registry; regular security audits of dependencies |
| CR-005 | Social engineering targeting verification officers | Medium | High | Officer training program; communication policy (no external contact); dual-approval for high-risk applications; audit trail monitoring |
| CR-006 | SIM swap attack on user accounts | Medium | High | MFA not solely SMS-dependent; account change notification; cooling period for phone number changes; anomaly detection |

### 16.7 Scalability Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| SR-001 | Database performance bottleneck at 1M+ users | Medium | High | Database sharding strategy; read replicas; query optimization; caching layer (Redis); database performance monitoring |
| SR-002 | Escrow transaction volume exceeding payment gateway capacity | Low | Critical | Payment aggregator with high throughput; async payment processing; queue-based architecture; load testing at 10x expected volume |
| SR-003 | Verification queue scaling lag behind seller demand | High | Medium | Automated pre-screening reducing manual review; tiered verification; verification officer hiring pipeline; contractor network for peak periods |
| SR-004 | Multi-country architecture complexity (Phase 2+) | High | High | Multi-tenant architecture from Phase 1; country-specific configuration (not code); phased rollout with proven Kenya architecture |

### 16.8 Adoption Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| AR-001 | Buyer reluctance to adopt new platform | Medium | High | M-Pesa-native experience; buyer acquisition incentives (fee waivers); trust education marketing; influencer partnerships |
| AR-002 | Seller reluctance to pay verification fees and commission | Medium | High | Free tier with meaningful features; ROI demonstration; early adopter incentives; success stories and case studies |
| AR-003 | Chicken-and-egg marketplace liquidity problem | High | High | Seed supply with anchor sellers in key categories; buyer incentives for first purchases; geographic focus (Nairobi first) for density |
| AR-004 | Low digital literacy among target sellers | Medium | Medium | Agent-assisted onboarding; video tutorials in Swahili; simplified verification for micro-enterprises; phone-based support |
| AR-005 | Trust in Trust Market brand (new, unproven) | High | High | Government partnership announcements; media coverage of fraud prevention; money-back guarantee marketing; transparent trust metrics published |

### 16.9 Market Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| MR-001 | Jumia or global entrant copying trust features | Medium | Medium | Speed to market; verification database moat; Trust Score network effects; continuous innovation; patent/trade secret protection where applicable |
| MR-002 | Economic downturn reducing consumer spending | Medium | Medium | Focus on essential categories; value positioning; seller financing to maintain supply; flexible pricing tiers |
| MR-003 | M-Pesa fee changes affecting unit economics | Low | Medium | Multi-payment method diversification; fee structure review quarterly; Safaricom partnership negotiations |
| MR-004 | Regulatory changes restricting escrow operations | Low | Critical | Government engagement; regulatory monitoring; flexible architecture; legal counsel on retainer |

### 16.10 Reputation Risks

| Risk ID | Risk | Probability | Impact | Mitigation Strategy |
|---------|------|-------------|--------|---------------------|
| RR-001 | High-profile fraud incident on platform despite verification | Medium | Critical | Transparent communication; victim compensation policy; verification process review; public trust report |
| RR-002 | Negative media coverage of dispute resolution fairness | Low | High | Published dispute resolution statistics; fairness audit; third-party ombudsman (Phase 3) |
| RR-003 | Data breach public disclosure | Low | Critical | Incident response plan; proactive communication; credit monitoring for affected users; regulatory notification compliance |
| RR-004 | Seller public complaint about fees or policies going viral | Medium | Medium | Seller advisory board; transparent fee justification; policy change consultation period; responsive social media management |

---

## 17. PROJECT ROADMAP

---

### 17.1 Roadmap Overview

```
2026 Q3-Q4     2027 Q1-Q2       2027 Q3-Q4       2028 Q1-Q2       2028 Q3-Q4       2029+
┌──────────┐  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ PHASE 1  │  │ PHASE 2  │    │ PHASE 3  │    │ PHASE 4  │    │ PHASE 5  │    │ PHASE 6  │
│Foundation│→ │Marketplace│→  │  Escrow  │→   │Verification│→  │    AI    │→   │Expansion │
│          │  │          │    │          │    │          │    │          │    │          │
│ Kenya    │  │ Kenya    │    │ Kenya    │    │ Kenya    │    │ Kenya    │    │ Uganda   │
│ Launch   │  │ Growth   │    │ Mature   │    │ Enhanced │    │ Smart    │    │ Tanzania │
│          │  │          │    │          │    │          │    │          │    │ Rwanda   │
└──────────┘  └──────────┘    └──────────┘    └──────────┘    └──────────┘    │ Africa   │
                                                                               └──────────┘
```

---

### 17.2 Phase 1: Foundation (Months 1–6)

**Timeline:** August 2026 – January 2027  
**Market:** Kenya (Nairobi focus)  
**Objective:** Build and launch core trust infrastructure with MVP marketplace

#### Milestones

| # | Milestone | Target Date | Deliverables |
|---|-----------|-------------|--------------|
| M1.1 | Architecture & Infrastructure Setup | Month 1 (Sep 2026) | AWS infrastructure, CI/CD pipeline, development environments, database schema v1, API gateway |
| M1.2 | Auth & User Management | Month 2 (Oct 2026) | User registration, OTP auth, RBAC, MFA for admin roles |
| M1.3 | Seller Verification Pipeline | Month 3 (Nov 2026) | KYB application flow, document vault, verification officer dashboard, KRA API integration |
| M1.4 | Product Catalog & Search | Month 3 (Nov 2026) | Listing CRUD, category taxonomy, Elasticsearch integration, image CDN |
| M1.5 | Escrow Payment Integration | Month 4 (Dec 2026) | M-Pesa Daraja integration, escrow ledger, checkout flow, payment reconciliation |
| M1.6 | Order & Delivery Management | Month 4 (Dec 2026) | Order lifecycle, courier partner integration (1 partner), tracking, POD capture |
| M1.7 | Dispute Resolution v1 | Month 5 (Jan 2027) | Dispute filing, evidence upload, officer review workflow, escrow freeze/release |
| M1.8 | Mobile App (Buyer + Seller) | Month 5 (Jan 2027) | Android app (iOS Phase 2), core buyer and seller flows |
| M1.9 | Admin & Operations Dashboard | Month 5 (Jan 2027) | Admin dashboard, moderation queue, user management, audit logs |
| M1.10 | **KENYA MVP LAUNCH** | Month 6 (Feb 2027) | Public launch with 100 seed sellers, marketing campaign, support team operational |

#### Dependencies

- Safaricom Daraja API production credentials
- AWS account with Kenya region (af-south-1) availability
- Courier partner agreement signed
- Legal entity registered in Kenya
- KRA PIN and business registration for Trust Market entity
- ODPC registration completed

#### Team Requirements (Phase 1)

| Role | Count |
|------|-------|
| Backend Engineers | 8 |
| Frontend/Mobile Engineers | 6 |
| DevOps/SRE | 2 |
| QA Engineers | 3 |
| Product Managers | 2 |
| UX/UI Designers | 2 |
| Verification Officers | 5 |
| Support Agents | 5 |
| Finance Officer | 1 |
| Security Engineer | 1 |
| AI/ML Engineer | 1 |
| Legal Counsel | 1 (external) |

---

### 17.3 Phase 2: Marketplace (Months 7–12)

**Timeline:** February 2027 – July 2027  
**Objective:** Scale marketplace liquidity, expand features, grow user base

#### Milestones

| # | Milestone | Target Date | Deliverables |
|---|-----------|-------------|--------------|
| M2.1 | Seller Subscription Tiers | Month 7 (Mar 2027) | Free/Professional/Business tiers, billing engine, feature gating |
| M2.2 | Advanced Search & Discovery | Month 8 (Apr 2027) | Filters, sorting by Trust Score, category pages, geolocation |
| M2.3 | In-App Messaging | Month 8 (Apr 2027) | Buyer-seller chat, message moderation |
| M2.4 | Promotional Campaign Engine | Month 9 (May 2027) | Flash sales, coupons, platform promotions |
| M2.5 | Featured Product Ads | Month 9 (May 2027) | Ad serving engine, seller ad purchase flow |
| M2.6 | iOS App Launch | Month 10 (Jun 2027) | iOS buyer and seller apps |
| M2.7 | Multi-Payment Methods | Month 10 (Jun 2027) | Airtel Money, bank transfer, card payments (Paystack) |
| M2.8 | Seller Analytics Dashboard | Month 11 (Jul 2027) | Sales trends, conversion, customer insights |
| M2.9 | Nationwide Kenya Coverage | Month 12 (Aug 2027) | Courier partners in all 47 counties, nationwide marketing |
| M2.10 | **250K MAU MILESTONE** | Month 12 (Aug 2027) | Growth metrics achieved, unit economics validated |

#### Dependencies

- Phase 1 stable with ≥ 99.9% uptime for 60 days
- Payment aggregator agreements (Paystack/Flutterwave)
- Additional courier partner contracts
- Marketing budget allocation

---

### 17.4 Phase 3: Escrow Maturity (Months 13–18)

**Timeline:** August 2027 – January 2028  
**Objective:** Mature escrow infrastructure, expand financial features, prepare multi-country

#### Milestones

| # | Milestone | Target Date | Deliverables |
|---|-----------|-------------|--------------|
| M3.1 | Escrow Optimization | Month 13 (Sep 2027) | Sub-second escrow processing, batch payout optimization, multi-seller cart escrow |
| M3.2 | Seller Wallet | Month 14 (Oct 2027) | Internal wallet, withdrawal scheduling, earnings dashboard |
| M3.3 | Tax Integration | Month 15 (Nov 2027) | KRA tax reporting, VAT calculation, automated tax invoices |
| M3.4 | BNPL Pilot | Month 16 (Dec 2027) | Buy Now Pay Later for select categories with lending partner |
| M3.5 | Trust Verification API v1 | Month 17 (Jan 2028) | External verification lookup API, developer portal, first B2B clients |
| M3.6 | Multi-Country Architecture | Month 18 (Feb 2028) | Multi-tenant config, currency support, country-specific rules engine |
| M3.7 | **KES 2B CUMULATIVE GMV** | Month 18 (Feb 2028) | Financial milestone, investor reporting |

---

### 17.5 Phase 4: Verification Enhancement (Months 19–24)

**Timeline:** February 2028 – July 2028  
**Objective:** Advanced verification, category-specific trust, enterprise services

#### Milestones

| # | Milestone | Target Date | Deliverables |
|---|-----------|-------------|--------------|
| M4.1 | Enhanced Category Verification | Month 19 (Mar 2028) | Electronics supplier verification, PPB pharma licensing, food safety certs |
| M4.2 | AI Document Verification | Month 20 (Apr 2028) | Automated document authenticity, OCR, tamper detection |
| M4.3 | Enterprise Verification Service | Month 21 (May 2028) | Bulk KYB for banks/insurers, enterprise API, custom SLAs |
| M4.4 | Portable Trust Badge | Month 22 (Jun 2028) | Off-platform verification badge, embeddable widget |
| M4.5 | Uganda Market Entry | Month 23 (Jul 2028) | Uganda KYB requirements, MTN Mobile Money integration, local courier partners |
| M4.6 | Agent-Assisted Onboarding | Month 24 (Aug 2028) | Field agents for rural seller onboarding, offline verification capture |

---

### 17.6 Phase 5: AI Intelligence (Months 25–30)

**Timeline:** August 2028 – January 2029  
**Objective:** Deploy advanced AI across fraud, search, support, and operations

#### Milestones

| # | Milestone | Target Date | Deliverables |
|---|-----------|-------------|--------------|
| M5.1 | Fraud Detection Engine v2 | Month 25 (Sep 2028) | Real-time ML fraud scoring, automated transaction blocking, model monitoring |
| M5.2 | Intelligent Search Ranking | Month 26 (Oct 2028) | ML-powered search with personalization and Trust Score weighting |
| M5.3 | AI Support Chatbot | Month 27 (Nov 2028) | Tier 0 support automation in English and Swahili |
| M5.4 | Fake Review Detection | Month 28 (Dec 2028) | NLP-based review authenticity scoring, automated removal |
| M5.5 | Recommendation Engine | Month 29 (Jan 2029) | Personalized product recommendations, cross-sell, upsell |
| M5.6 | Dispute AI Evidence Analysis | Month 30 (Feb 2029) | Computer vision for product condition assessment in disputes |
| M5.7 | Tanzania & Rwanda Entry | Month 30 (Feb 2029) | Multi-country expansion with localized payment and verification |

---

### 17.7 Phase 6: Expansion (Months 31–36+)

**Timeline:** February 2029+  
**Objective:** Pan-African expansion, platform ecosystem, enterprise licensing

#### Milestones

| # | Milestone | Target Date | Deliverables |
|---|-----------|-------------|--------------|
| M6.1 | Cross-Border Marketplace | Month 31 (Mar 2029) | Verified international sellers, customs integration, cross-border escrow |
| M6.2 | API Marketplace | Month 33 (May 2029) | Third-party app ecosystem, OAuth, webhooks, developer community |
| M6.3 | Video Commerce | Month 34 (Jun 2029) | Video product listings, live shopping events |
| M6.4 | Seller Financing | Month 35 (Jul 2029) | Transaction-history-based lending, lending partner integration |
| M6.5 | White-Label Platform | Month 36 (Aug 2029) | Licensed platform for governments and enterprises |
| M6.6 | **Pan-African Expansion** | Month 36+ (Sep 2029+) | Nigeria, Ghana, South Africa market entry planning and execution |
| M6.7 | **10M MAU TARGET** | Month 48 (Aug 2030) | Continental scale milestone |

---

## 18. REQUIREMENTS

---

### 18.1 Functional Requirements Summary

All functional requirements are specified in detail within Feature Specifications (Section 13) and Feature List (Section 12). The following matrix summarizes requirement coverage by phase:

| Requirement Area | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 5 | Phase 6 |
|-----------------|---------|---------|---------|---------|---------|---------|
| User Auth & RBAC | ✅ Full | Enhance | — | — | — | — |
| Seller Verification | ✅ Full | Enhance | API | Enterprise | AI Auto | — |
| Product Catalog | ✅ Full | Enhance | — | Category | AI Classify | Cross-border |
| Search & Discovery | ✅ Basic | ✅ Full | ML Rank | — | ✅ Full | — |
| Escrow Payments | ✅ M-Pesa | Multi-method | Mature | — | — | Cross-border |
| Order Management | ✅ Full | Enhance | Multi-seller | — | — | — |
| Delivery Tracking | ✅ 1 partner | Multi-partner | — | — | — | International |
| Dispute Resolution | ✅ Full | — | — | — | AI Assist | — |
| Trust Score | ✅ Full | — | — | Enhanced | AI Input | — |
| Reviews & Ratings | ✅ Full | — | — | — | Fake Detect | — |
| Admin Dashboard | ✅ Full | Enhance | — | — | — | Multi-tenant |
| Notifications | ✅ SMS/Push/Email | WhatsApp | — | — | — | — |
| Analytics | ✅ KPI Dashboard | Full | Financial | — | AI Insights | — |
| AI Fraud Detection | Basic rules | — | — | Document AI | ✅ Full ML | — |
| Subscriptions | — | ✅ Full | — | — | — | — |
| Advertising | — | ✅ Featured | Business Ads | — | — | — |
| API Platform | — | — | Trust API | Enterprise | Developer | Marketplace |
| Multi-Country | — | — | Architecture | Uganda | TZ/RW | Pan-Africa |

### 18.2 Non-Functional Requirements

| ID | Category | Requirement | Target |
|----|----------|-------------|--------|
| NFR-001 | Performance | Page load time (3G) | ≤ 3 seconds |
| NFR-002 | Performance | API response time (P95) | ≤ 500ms |
| NFR-003 | Performance | Search query response (P95) | ≤ 300ms |
| NFR-004 | Availability | Platform uptime | ≥ 99.9% (8.76 hours downtime/year max) |
| NFR-005 | Availability | Payment processing uptime | ≥ 99.95% |
| NFR-006 | Scalability | Concurrent users supported | 100,000 (Phase 2), 1,000,000 (Phase 5) |
| NFR-007 | Scalability | Transactions per minute | 1,000 (Phase 2), 10,000 (Phase 5) |
| NFR-008 | Security | Data encryption | AES-256 at rest, TLS 1.3 in transit |
| NFR-009 | Security | Authentication | MFA for privileged roles; OTP for users |
| NFR-010 | Security | Penetration testing | Quarterly external pen test |
| NFR-011 | Compliance | Data protection | Kenya ODPC full compliance |
| NFR-012 | Compliance | Payment security | PCI DSS via tokenization |
| NFR-013 | Compliance | AML | Transaction monitoring with STR capability |
| NFR-014 | Accessibility | WCAG compliance | Level AA |
| NFR-015 | Localization | Languages supported | English, Swahili (Phase 1) |
| NFR-016 | Mobile | Primary platform | Android (Phase 1), iOS (Phase 2), responsive web |
| NFR-017 | Disaster Recovery | RPO / RTO | ≤ 1 hour / ≤ 4 hours |
| NFR-018 | Monitoring | Incident detection time | ≤ 5 minutes |
| NFR-019 | Monitoring | Incident response time | ≤ 15 minutes |
| NFR-020 | Data Retention | Transaction records | 7 years (regulatory) |
| NFR-021 | Data Retention | Verification documents | Duration of account + 3 years |
| NFR-022 | Audit | Audit log retention | Immutable, 7 years minimum |

### 18.3 Integration Requirements

| ID | Integration | Provider | Phase | Purpose |
|----|-------------|----------|-------|---------|
| INT-001 | M-Pesa Payments | Safaricom Daraja API | 1 | Escrow collection and disbursement |
| INT-002 | SMS Gateway | Africa's Talking | 1 | OTP, notifications |
| INT-003 | Email Service | AWS SES | 1 | Transactional email |
| INT-004 | Push Notifications | Firebase Cloud Messaging | 1 | Mobile push |
| INT-005 | Search Engine | Elasticsearch | 1 | Product search |
| INT-006 | Image CDN | AWS CloudFront + S3 | 1 | Product images |
| INT-007 | KRA Validation | KRA iTax API | 1 | Seller KRA PIN verification |
| INT-008 | Courier Tracking | Partner APIs (SwiftDrop, etc.) | 1 | Delivery tracking |
| INT-009 | Card Payments | Paystack | 2 | Visa/Mastercard processing |
| INT-010 | Airtel Money | Airtel Money API | 2 | Alternative mobile money |
| INT-011 | WhatsApp Business | WhatsApp Business API | 2 | Order notifications |
| INT-012 | Maps/Geolocation | Google Maps API | 2 | Delivery address, local discovery |
| INT-013 | Business Registry | eCitizen / BRS API | 2 | Automated business verification |
| INT-014 | MTN Mobile Money | MTN MoMo API | 4 | Uganda payments |
| INT-015 | Identity Verification | Smile Identity / Onfido | 4 | Enhanced KYC |

---

## 19. CONCLUSION

Trust Market represents a paradigm shift in how digital commerce operates in Africa—and specifically in Kenya, where the gap between payment infrastructure maturity and trust infrastructure maturity is widest.

### 19.1 Strategic Summary

The platform is built on a simple but powerful premise: **trust must be verified, payment must be protected, and disputes must be resolved.** Every feature, business rule, revenue stream, and operational process in this PRD serves that premise. Trust Market does not attempt to be everything to everyone; it attempts to be the one thing no other platform in the region truly is—the **trust layer** for digital commerce.

### 19.2 Critical Success Factors

1. **Verification integrity.** If verification can be bypassed or forged, the entire platform value proposition collapses. Zero tolerance for verification shortcuts.

2. **Escrow reliability.** Escrow must work flawlessly every time. A single escrow failure that loses buyer funds is an existential reputational event.

3. **Dispute fairness and speed.** Dispute resolution is where trust promises are kept or broken. 72-hour SLA is non-negotiable.

4. **M-Pesa integration depth.** Kenya is M-Pesa-native. Escrow via M-Pesa must be as seamless as direct M-Pesa payment.

5. **Seller supply seeding.** Marketplace liquidity requires proactive seller acquisition before buyer marketing scales.

6. **Regulatory alignment.** Early and continuous engagement with CBK, CAK, ODPC, and KRA is essential for long-term operation.

### 19.3 What Makes This Document Actionable

This PRD is designed for a team of 100+ engineers to begin work immediately:

- **8 detailed user personas** with journeys, permissions, and security considerations
- **90+ features** categorized, prioritized, and risk-assessed
- **3 deep feature specifications** with state machines, user stories, and NFRs
- **40+ business rules** with rationale
- **35+ KPIs** with targets and measurement frequency
- **50+ risks** with mitigation strategies
- **6-phase roadmap** with milestones, deliverables, dependencies, and team requirements
- **22 non-functional requirements** with measurable targets
- **15 integration requirements** with phase mapping

### 19.4 Next Steps

| # | Action | Owner | Timeline |
|---|--------|-------|----------|
| 1 | Executive review and approval of PRD v1.0 | CEO/CTO | Week 1 |
| 2 | Legal review of escrow model and regulatory requirements | Legal Counsel | Week 1–2 |
| 3 | Safaricom Daraja API partnership initiation | Business Development | Week 1–2 |
| 4 | Technical architecture document (derived from this PRD) | CTO/Architecture | Week 2–4 |
| 5 | UX/UI design system and wireframes | Design Team | Week 2–6 |
| 6 | Engineering sprint 0 (infrastructure, CI/CD, environments) | DevOps/Engineering | Week 3–4 |
| 7 | Verification officer hiring and training program | HR/Operations | Week 2–6 |
| 8 | Courier partner negotiations | Business Development | Week 2–4 |
| 9 | Seed seller recruitment (100 anchor sellers) | Growth Team | Week 4–8 |
| 10 | ODPC registration and privacy policy finalization | Legal/DPO | Week 1–3 |

### 19.5 Final Statement

Online shopping scams are not inevitable. They persist because no platform in Kenya has made eliminating them its primary mission. Trust Market does. By combining verified-business-only selling, escrow-protected payments, transparent delivery, binding dispute resolution, and AI-powered fraud detection into a single platform built for Kenya's unique commerce landscape, Trust Market will earn its tagline:

**Shop with Confidence.**

---

**END OF DOCUMENT**

---

*Trust Market PRD v1.0 — Confidential*  
*© 2026 Trust Market. All rights reserved.*  
*For internal use only. Not for external distribution without authorization.*

