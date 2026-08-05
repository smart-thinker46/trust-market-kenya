# Trust Market — Design Language System

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Design baseline — Phase 1 |
| Platforms | Android, iOS, responsive web |
| Accessibility target | WCAG 2.2 AA |
| Brand promise | Shop with Confidence. |

## Executive direction

Trust Market must feel calm, capable and verifiable—not loud, discount-driven or financial-technology cold. Buyers need to understand what is verified, where their money is, what happens next and what they can do if something goes wrong. Sellers need professional tools without enterprise complexity. Every visual and interaction decision therefore makes status, ownership, cost, timing and recourse plain.

## 1. Design principles

| # | Principle | Design rule |
|---:|---|---|
| 1 | Make trust visible | Show verification, score provenance, escrow state and delivery evidence where decisions occur. |
| 2 | Prefer clarity to cleverness | Use familiar labels/icons; never hide a financial outcome behind novelty. |
| 3 | One primary action | Each screen has one visually dominant, task-completing action. |
| 4 | Explain before commitment | Show fees, timing, conditions and consequences before payment, publishing or confirmation. |
| 5 | Design for a slow network | Progressive content, skeletons, compressed media and explicit pending/offline status. |
| 6 | Be calm under stress | Dispute, failure and fraud screens use direct language, visible next steps and no blame. |
| 7 | Earn visual density | Default to scannable layouts; reveal complex evidence, filters and finance detail progressively. |
| 8 | Consistency is safety | Identical states, labels and icon meaning across buyer, seller and operations experiences. |
| 9 | Be accessible by default | Never make color, gesture, motion, small text or sound the only carrier of meaning. |
| 10 | Protect privacy in the UI | Mask contacts, account identifiers and sensitive documents; explain data collection at point of use. |
| 11 | Forgive mistakes | Provide validation, undo for low-risk actions, drafts and clear recovery without hiding irreversible actions. |
| 12 | Reward legitimate effort | Seller success, verification and score improvements are clear, earned and never gamified deceptively. |
| 13 | Use honest urgency | Countdown/timers only for actual expiry, delivery windows or policy deadlines. |
| 14 | Keep money precise | Use KES formatting, clear status, receipts and immutable transaction history; never imply settlement too early. |
| 15 | Respect attention | Notifications are useful, grouped and preference-aware; interruptions require urgency. |
| 16 | Make status actionable | Each state states what happened, why it matters, who acts next and when. |
| 17 | Mobile first, not mobile only | Touch-first layouts scale to keyboard, pointer, tablet, web and assistive technology. |
| 18 | Localize naturally | English/Swahili copy has room to expand; date/currency and voice remain locally comprehensible. |
| 19 | Motion communicates change | Animation confirms cause/effect, never decorates or delays task completion. |
| 20 | Measure comprehension | Test task completion, error recovery and trust understanding—not aesthetics alone. |

## 2. Visual identity

**Personality:** grounded, expert, protective, modern and distinctly Kenyan without visual cliché. **Voice:** concise, warm, factual and active: “Your payment is protected until you confirm delivery,” not “Processing initiated.” **Emotion:** confident relief and agency.

The logo should be a simple scalable mark that combines a marketplace/storefront cue with a subtle shield/check relationship; it must work at 16px, in one color and without a tagline. Avoid locks, handshakes, overly literal African patterns, gradients as identity, and imagery that suggests TM guarantees every product’s quality. Illustrations are geometric, human and explanatory with restrained detail. Photography is real, locally relevant, well-lit and respectful: genuine sellers, products and delivery moments; no staged cash exchanges or generic stock “hacker” imagery.

### 2.1 Trust-platform positioning

TM is presented as a **Trust Platform for Commerce**, not as a generic online-shopping app. The design message on first open is: **“Shop with confidence. Every seller is verified and your payment stays protected until delivery.”** Product discovery remains useful, but it starts with whether a seller is safe and accountable—not merely whether an item is cheap.

The design must never manufacture trust. A signal is displayed only when it has a current, auditable source: progressive trust level from the seller verification record; business/identity/physical verification from the KYB record; Trust Score and successful-delivery count from approved calculations; escrow protection from the active payment state; insurance only from an active, product/order-specific policy. “Insurance verified” is therefore a future integration signal, not a Phase-1 badge.

### 2.2 Trust Passport

The **Trust Passport** is the seller's public evidence profile. It is more important than any single badge because it shows the proof behind marketplace trust. Buyers reach it from every trust badge, Trust Score, Seller Rating, product detail trust panel, seller storefront and checkout seller summary. Seller Rating (customer satisfaction, 1–5 stars) and Trust Score (platform confidence, 0–100) are always visibly distinct and never use interchangeable labels or icons.

Trust Passport content uses progressive disclosure:

| Section | Content | Design rule |
|---|---|---|
| Trust summary | Verification level, Trust Score, active badges, escrow/protection cue | Fits in one scan; never uses icon-only proof. |
| Verification timeline | Date verified, verified since, last physical inspection, renewals and public status changes | Use dated timeline rows with plain labels and no private document links. |
| Performance proof | Completed orders, Delivery Commitment Score, delivery success rate, average delivery time, dispute rate, refund/return rate, response time, customer rating | Pair every metric with calculation window and definition. |
| Protection | Escrow terms and future protected-merchant coverage when active | Do not show insurance/protected language unless a policy exists for the product/order. |
| Badge detail | Active badges, qualification rule and last verified date | Badges summarize evidence; they do not replace evidence. |

The passport must feel calm and factual, not celebratory or gamified. Avoid trophy-heavy visuals, exaggerated safety claims and competitive leaderboards. The emotional goal is buyer clarity: “I can understand this seller's history before I pay.”

## 2A. Trust-first information hierarchy

### 2A.1 Default buyer evaluation order

On product cards, product detail and seller storefronts, present information in this order:

1. **Seller legitimacy** — `Verified business` badge, verification level and “Verified since” year.
2. **Proof of performance** — Trust Score (0–100), Delivery Commitment Score, tier, successful deliveries, on-time delivery and verified-review rating/count.
3. **Protection for this purchase** — “Payment protected in escrow until delivery,” delivery/return/dispute terms.
4. **Product fit** — product image, name, condition/specification, availability and delivery estimate.
5. **Commercial value** — price, applicable promotion and fees, shown clearly before checkout.

This is an information hierarchy, not a claim that all trust evidence belongs above the fold at all sizes. On a compact product card, show the verified badge, Trust Score/tier and escrow cue before the price; product detail provides the complete evidence panel. Price is never hidden, de-emphasized through poor contrast, or shown after a commitment action.

### 2A.2 Trust evidence model

| Signal | Display rule | Tap/click destination | Data/proof requirement |
|---|---|---|---|
| Progressive trust level | Text label, never icon-only: `Verified Customer`, `Basic Seller`, `Business Verified`, `Physically Verified Business`, `Trusted Merchant` | Trust level explanation | Current level 1–5 projection, effective date and permitted meaning. Level 0 is not displayed as a seller signal. |
| Trust Passport | Link/card label: `View Trust Passport` with compact summary | Trust Passport | Privacy-safe public read model containing verification, performance, badge and protection evidence. |
| Verified business | Badge + explicit label, never checkmark alone | Verification detail | Current approved KYB status and verification level. |
| Identity / business / physical-store verified | Individual evidence rows; only shown when completed | Verification detail | Corresponding verification check and date; physical requires verified visit/location evidence. |
| Trust Score `98.4%` | Score as `98.4/100`, tier and last-updated date | Score explanation | Versioned score snapshot, components and calculation date. Avoid unjustified precision: use whole number unless score computation supports one decimal. |
| Delivery Commitment Score | Compact metric such as `On-time delivery 99.3%` plus average delivery time | Delivery performance detail | Versioned delivery-performance snapshot with promised-window basis, exclusions/pauses and calculation period. |
| Smart Delivery Promise | Delivery window plus confidence and basis count, e.g. `Tomorrow, 9:00 AM-12:00 PM, Confidence 96%, based on 12,487 similar deliveries` | Delivery promise detail | Versioned prediction snapshot using seller prep, courier, distance, destination, traffic, weather/holiday and historical-delivery data. |
| Tamper-evident seal | Required-action row for high-value orders: `Verify seal before opening` | Seal verification flow | Active package seal/QR bound to shipment; pickup scan and customer verification state. |
| Verified Product | Badge + product-specific evidence label, never inherited from seller badge | Product verification detail | Active listing/variant-level verification with evidence type, reviewer/system source, expiry and revocation status. |
| AI Authenticity Score | Numeric score only with evidence explanation and model version/date | Product verification detail | Versioned authenticity score from approved model/rules; advisory, not sole approval basis. |
| Warranty Verified | Warranty label, issuer and coverage summary | Warranty detail | Active warranty evidence tied to listing/variant/serial where applicable. |
| Trust Insights | Short factual bullets from platform data | Trust Insights detail | Measurable aggregate data with calculation window; no private buyer data or marketing claims. |
| Verified since `2026` | Year, with no false implication of uninterrupted operation | Verification detail | Date of current verified status. |
| Successful deliveries | “12,483 successful deliveries” with human-readable formatting | Seller performance detail | Completed, POD-backed, non-fraudulent order aggregate; calculation period disclosed. |
| Escrow protected | Shield/text at product/checkout/order level | How escrow works | Eligible TM checkout route; do not show for off-platform/direct payment. |
| Insurance coverage | Policy label, insurer and coverage scope | Policy detail | Active policy attached to current product/order. Absent until the future insurance product exists. |
| Protected Merchant | `Trust Market Protected Merchant` only with coverage cue | Protected coverage detail | Future program only; requires active underwritten protection, eligibility and product/order coverage. |

### 2A.3 Trust surfaces

| Surface | Required trust content | Layout/behavior |
|---|---|---|
| Welcome / home | Brand promise, short escrow explanation, “How Trust Market protects you” and verified category entry points | A calm assurance band above product feed; dismissible only after comprehension, never an intrusive modal. |
| Search result/product card | Progressive trust level; compact score/tier; Verified Product marker when active; escrow cue; product title/image; then price | Trust content is readable at card width; tap card goes to product; score/badge have separate accessible details action. Level 2 draft sellers never appear in public product cards. |
| Product detail | Trust Evidence panel before the primary purchase block; seller verification rows, Verified Product evidence, AI authenticity score, warranty status, Trust Insights, delivery proof, protection summary and Trust Passport link; price/order CTA remains clearly visible | Panel can collapse only after its summary has been seen; explain each signal in plain language and timestamp it. |
| Seller storefront | Trust Passport, public Trust Timeline, distinct Seller Rating and Trust Score, verification timeline, score drivers, delivery/review/dispute performance, policies and catalog | “About this verification” uses factual statuses, not marketing superlatives. |
| Checkout | Seller identity, escrow protection, Trust Passport summary, total/fees, Smart Delivery Promise and dispute window | Buyer explicitly acknowledges escrow terms before M-Pesa request; no surprise cost or post-payment upsell. |
| Order/tracking | Smart Delivery Promise status, valid pause/extension reason, updated ETA, funds-protected status, delivery evidence, tamper-evident seal step where required, countdown/next decision, support/dispute route | State names identify where the money is, who acts next and whether the delivery promise is on track. |
| Dispute | Evidence timeline, escrow frozen status, neutrality/fairness copy and decision rationale | Never lower trust simply because a buyer reports a problem; explain the process. |

### 2A.4 Trust component: `TrustEvidencePanel`

**Purpose:** make seller accountability and purchase protection evaluable in under 10 seconds.

**Anatomy:** trust-level header; score/tier and last updated; verification evidence list; performance proof; escrow protection summary; Trust Passport link; “How we verify” link; accessible disclosure. **Variants:** compact card (level + score + escrow cue), standard product panel, full Trust Passport, seller profile summary. **States:** business verified, physically verified, trusted merchant, protected merchant future state, verification renewal pending, temporarily unavailable; do not display a “verified” visual for pending/expired states. **Interaction:** individual rows open factual details; disclosure remembers local preference but never suppresses safety-critical escrow terms at checkout. **Accessibility:** heading hierarchy, text equivalents for every status, screen-reader summary (“Physically verified business, Trust Score 98.4 out of 100, 12,483 successful deliveries”), not color-only. **Motion:** content expands 180ms or instantly under reduce motion; score does not animate upward/downward as a game.

The **AI Trust Advisor** appears inside the Trust Evidence panel only when its underlying evidence meets defined coverage/freshness thresholds. It uses a distinct “AI-generated insight” label, neutral factual language, confidence/period, and a link to supporting Trust Passport data. An **AI Scam Warning** is visually distinct from an enforcement block: it explains the observed concern and recommended safe action without accusing a seller or preventing purchase unless a separate policy restriction applies. Warnings can be dismissed after acknowledgement, but financial/escrow safety terms remain visible.

### 2A.5 Content rules

- Say **“Verified business”**, not “100% safe” or “scam-proof.”
- Say **“Your payment is protected in escrow until delivery is confirmed or your dispute is resolved.”**
- Pair every number with source/definition and last-updated time where material.
- Use “successful deliveries” rather than vague “trusted by thousands.”
- Show delivery promises as commitments with policy-backed status: `On track`, `Delayed with valid update`, `Action needed`, `Refund review eligible`.
- Show prediction confidence as evidence-based probability, not certainty. Do not say “guaranteed by 12:00 PM” unless a separate guarantee policy exists.
- For tamper-evident orders, prompt seal verification before product inspection and guide evidence capture immediately if the seal is broken, missing or mismatched.
- Never show a fixed refund countdown when the order is governed by pre-order, imported goods, buyer-unavailable or force-majeure policy.
- Score and badges cannot be bought; paid placement remains visibly labeled and cannot override organic trust ordering.
- Do not show Level 2 Basic Seller as a public trust badge; it is an internal onboarding state for drafts and KYB completion.
- Use **“Trust Passport”** for the full evidence profile; use badges only as compact entry points into the passport.
- Use **“Trust Market Protected Merchant”** only for future active insured coverage; never imply all Level 5 sellers or all products are insured.
- Use **“Verified Product”** only for active listing/variant verification; never imply the seller's entire catalog is product-verified.
- Trust Insights must read like evidence: “Price is within the normal market range,” not “Best deal.”
- If evidence is unavailable, say so plainly (for example, “Performance data is still being established”) rather than showing an empty or inflated score.

## 3. Color system

### 3.1 Semantic tokens

| Token | Light | Dark | Use / rule |
|---|---|---|---|
| `color.brand.primary` | `#0B6B53` | `#4DD4A7` | Primary actions, links, verified state; never large body text on dark background. |
| `color.brand.primary-strong` | `#07503E` | `#78E6C1` | Pressed state/high-emphasis accessible text. |
| `color.brand.secondary` | `#173B63` | `#9CC8FF` | Professional/navy trust anchor, secondary actions. |
| `color.accent` | `#C96A10` | `#FFB86B` | Limited highlight, “new”/attention; not error/success. |
| `color.success` | `#087443` | `#55D99B` | Completed, verified, released; always pair with label/icon. |
| `color.warning` | `#9A5B00` | `#FFCD70` | Deadline, pending action and caution. |
| `color.danger` | `#B42318` | `#FF8A80` | Destructive, failed, blocked; never sole dispute outcome cue. |
| `color.info` | `#175CD3` | `#8AB4FF` | Informational notice/tracking. |
| `color.background` | `#F7F9F8` | `#101513` | App/page canvas. |
| `color.surface` | `#FFFFFF` | `#18201D` | Cards, sheets, inputs. |
| `color.surface-subtle` | `#EEF4F1` | `#22302A` | Grouped/selected low emphasis. |
| `color.text.primary` | `#17211D` | `#F2F7F3` | Primary text. |
| `color.text.secondary` | `#50605A` | `#B5C2BA` | Supporting text. |
| `color.text.disabled` | `#84918B` | `#718078` | Disabled only; no essential information. |
| `color.border` | `#D6E0DA` | `#3B4A43` | Dividers/input rest state. |
| `color.overlay` | `rgba(10,20,15,.56)` | `rgba(0,0,0,.68)` | Modal/sheet scrim. |

Text/background pairings must meet 4.5:1 at normal text, 3:1 at ≥24px/19px bold, and 3:1 for UI boundaries/focus indicators. `primary-strong` on white and white on `primary` are approved target pairings; final implementation must verify contrast in Figma/token QA. Do not use success green to communicate “verified” without the Verified label/check icon, nor red alone for an error.

### 3.2 Usage and states

Brand primary is one primary CTA per view; secondary is outline/tonal; destructive is solid danger only when irreversible. Focus ring: 2px `#175CD3` plus 2px surface offset, always visible. Disabled controls have reduced contrast but remain legible and communicate why they are unavailable when focusable. Dark mode changes semantic token values only—never hard-code hex values in components.

## 4. Typography

Use **Inter** (or system fallback: Roboto on Android, SF Pro on iOS) for high readability and broad Latin/Swahili coverage. Numerals use tabular figures in finance tables. Minimum body is 16px mobile; never use weight alone to express hierarchy.

| Token | Size / line | Weight | Use |
|---|---|---:|---|
| `display` | 32 / 40 | 700 | Rare campaign/empty-state headline |
| `h1` | 28 / 36 | 700 | Screen title |
| `h2` | 24 / 32 | 700 | Major section |
| `h3` | 20 / 28 | 600 | Card/section heading |
| `title` | 18 / 26 | 600 | List/card title |
| `body` | 16 / 24 | 400 | Default readable copy |
| `body-sm` | 14 / 20 | 400 | Supporting content |
| `label` | 14 / 20 | 600 | Form/button/list label |
| `caption` | 12 / 16 | 500 | Timestamp, helper, status |
| `amount` | 20 / 28 | 700 | KES total; tabular figures |

Letter spacing is 0 by default; labels may use +0.1px only. Text fields/buttons use label or body, never captions. Allow OS text scaling to 200%; layouts wrap/reflow rather than truncate important values.

## 5. Spacing, shape and elevation

Base unit is 4px: `space-1 4`, `2 8`, `3 12`, `4 16`, `5 20`, `6 24`, `8 32`, `10 40`, `12 48`, `16 64`. Screen horizontal padding: 16px phone, 24px tablet, 32px desktop. Vertical sections: 24px; card padding: 16px; form field gap: 16px; label/helper gap: 4px; list row minimum 56px.

Use radius: 8px controls, 12px cards/sheets, 16px hero/media; full pill only for compact status/filter controls. Elevation is sparse: surface base 0; raised card `0 2px 8px rgba(20,40,30,.08)`; modal `0 12px 32px rgba(0,0,0,.20)`. Borders rather than shadows distinguish dense lists.

## 6. Grid and responsive layout

| Viewport | Grid / container | Rules |
|---|---|---|
| Phone 320–599 | 4 columns, 16px margins, 12px gutters | One-column forms; product list 2 columns only when cards remain ≥148px. Safe-area insets are additive. |
| Tablet 600–1023 | 8 columns, 24px margins, 16px gutters | Two-pane order/detail or filter/content layout; touch targets unchanged. |
| Desktop ≥1024 | 12 columns, max content 1280px, 32px margins, 24px gutters | Persistent seller/admin navigation; buyer content uses 8–12 columns and readable max text width 720px. |

Support portrait, landscape and foldables: never anchor primary action across a hinge; respect safe areas and keyboard; reflow to a single task column where width is constrained. Breakpoints are based on available container width, not device names.

## 7. Iconography

Use one rounded-outline icon family (e.g., Lucide-style), 24px/2px stroke by default; 20px compact, 16px inline, 32px feature; 44px+ only for empty states. Filled icons are reserved for selected navigation, confirmed save/favourite and status with adjacent text. Name assets `ic/<noun>-<action>-<state>` (e.g., `ic/escrow-held`, `ic/order-track`). Icons have accessible labels when actionable; decorative icons are hidden from assistive tech. Never use a symbol as the only label for finance, destructive actions, verification or trust status.

## 8. Component library

All interactive components have rest, hover (web), focus, pressed, disabled, loading, error and success states where relevant; 44×44px minimum target, 3:1 focus/non-text contrast, keyboard operation and semantic accessible name/role/state. Components use token names only.

| Component | Variants / sizing | Interaction, accessibility and motion rules |
|---|---|---|
| Button / icon button | primary, secondary, tertiary, danger; 40/48/56px; icon button 44px | One loading action disables duplicate submit and announces progress; 100ms press opacity/scale 0.98; danger requires explicit label. |
| Text/password/search field | default, label, helper, prefix/suffix, error, read-only | 48px min; label persists above field; inline validation after blur/submit; show-password is named; search debounces 250ms with clear control. |
| Select/dropdown, checkbox, radio, switch | single/multi, compact/standard | Keyboard/touch selectable; checkbox for independent choices, radio for one choice, switch only immediate setting. No destructive switch without confirmation. |
| Cards | base, product, seller, Trust Score, finance/status | 12px radius/16px padding; entire product card has one link target; nested buttons retain separate labels. Trust card shows score, tier, “How calculated.” |
| Lists, badges, avatars, ratings/reviews | row, grouped, actionable; semantic status badge | Row 56px min; badge always includes text; rating exposes numeric value and count. |
| Dialog / bottom sheet / alert / snackbar | confirmation, informational, destructive; modal/non-modal | Focus trap/restore; sheet has drag plus close button; snackbar 4–6s and never holds critical finance detail only. |
| Navigation | top app bar, tabs, bottom nav, desktop side nav, drawer | Bottom nav 3–5 top-level destinations; active item text+icon; role-based items render from permissions, not hidden-only styling. |
| Progress / stepper / timeline | determinate, indeterminate; order/escrow/dispute timeline | Timeline states describe actor, time and next action; indeterminate spinner has accessible “Loading”; no fake percentage. |
| OTP / payment confirmation | 6-digit segmented input, numeric keypad affordance | Paste supported; expiry/resend visible; errors do not clear all digits unless invalidated; never auto-submit without clear feedback. |
| Image/camera upload | single/multi, document/product/POD | Permission rationale before system prompt; crop/compress preview, upload progress, retry/delete; scan/pending state; alt text for product images. |
| Maps / tracking | map optional; textual tracking timeline mandatory | Map has accessible list alternative, consent and low-data fallback. |
| Skeleton / empty / error | list/card/detail; task-specific | Skeleton matches final geometry; empty explains value and offers primary action; error has retry/support/reference ID. |

### Component-specific business presentation

Escrow status uses four named tokens: **Payment pending**, **Funds protected**, **Under dispute**, **Released to seller**—never simply “paid.” Verification badge shows **Verified business**, verification level/date and link to explanation; it does not certify every product. Trust Score shows score/tier, last update, main drivers and a non-payable explanation. Order cards surface next action/deadline, not raw internal status codes.

## 9. Motion system

| Motion | Duration / curve | Purpose and constraint |
|---|---|---|
| Navigation | 220ms, standard decelerate | Preserve orientation between peer screens; respect platform back conventions. |
| Sheet/dialog | 180–240ms, ease-out | Show layer change; focus moves after transition. |
| Button/card press | 80–120ms, ease-out | Immediate tactile acknowledgement; no bounce on financial actions. |
| List/filter update | 160–200ms, ease-out | Maintain spatial context; no animation for large/slow lists. |
| Loading/skeleton | 1.2s low-contrast shimmer | Communicate pending data; reduce-motion changes to static pulse. |
| Success/payment/escrow | 220ms check/state transition | Confirm verified server outcome only; never celebrate before provider confirmation. |
| Error | 120ms horizontal 4px emphasis max | Draw attention without relying on motion; paired text/live announcement. |
| Delivery/tracking | 200ms timeline state reveal | Explain new event; map movement is optional. |

Use 60fps transform/opacity only; no auto-playing decorative motion. Respect OS reduced-motion: remove spatial transitions, shimmer and celebratory effects; retain instant state change and text feedback.

## 10. Accessibility requirements

Every screen passes WCAG 2.2 AA: semantic headings/landmarks, screen-reader name-role-value, logical focus order, visible 2px focus indicator, no keyboard trap, skip-to-content web control, touch targets ≥44px, contrast rules above, reflow at 320 CSS px/200% text, captions/transcripts for video and no time limit without extension where possible. Voice control targets use visible labels; controls do not depend on drag/pinch alone. Error summary links to invalid fields; live regions announce payment/OTP/status changes without repeating. Test TalkBack, VoiceOver, NVDA/Chrome, keyboard-only, color-blind simulations, low vision/text scale, reduced motion and 3G/low-end Android.

## 11. Screen inventory and screen contract

Each screen below uses this contract: **purpose:** completes the named job; **components:** app bar, screen title, primary content, primary action and contextual status; **actions/navigation:** only listed role-authorized routes; **business rules:** inherited from SRS/BRD; **states:** skeleton, task-specific empty state, inline/server error with retry/reference ID, and success confirmation/next step. Screens marked *detail* include contextual back navigation; *create/edit* preserves draft; *list* uses pagination/filter/sort and empty guidance. This is the Figma frame specification for approximately 156 frames.

| Family / screens | Role, purpose and primary components/actions |
|---|---|
| Foundation (01–14) | Splash; offline; maintenance; force update; language; permissions; notification permission; camera permission; location rationale; deep-link recovery; legal terms; privacy; accessibility preferences; account switcher. All roles. |
| Auth (15–28) | Welcome; sign up phone; OTP; OTP expired; login; MFA; password login/reset (future capability); device approval; suspicious login; session list; logout confirmation; account recovery; account blocked; success. Buyer/seller/staff. |
| Onboarding & profile (29–39) | Buyer onboarding; address add/edit/select; profile; edit profile; preferences; privacy/consent; notification settings; security/MFA; devices; delete request; referrals. |
| Buyer home & discovery (40–54) | Home; category landing; category tree; search; search suggestions; search results; filters; sort; nearby; product comparison; wishlist; saved search; price alert; campaign/featured disclosure; recently viewed; no results. |
| Product & seller (55–68) | Product detail; media gallery; specification; seller storefront; seller verification detail; Trust Score explanation; reviews list; review detail; report listing; share; stock unavailable; product Q&A/chat entry; recommended items; return policy. |
| Cart & checkout (69–82) | Cart; quantity/stock conflict; delivery address; delivery options; order summary; fee explanation; payment method; M-Pesa STK pending; payment failed/retry; payment success; checkout timeout; receipt; order placed; cancellation eligibility; invoice. |
| Buyer orders, escrow & delivery (83–99) | Orders list; order detail; order timeline; escrow held; escrow auto-release countdown; shipment tracking; map/list tracking; delivery OTP; delivery confirmed; POD view; failed delivery/retry; high-value inspection window; order cancellation; return request; refund status; payout/escrow explanation. |
| Reviews, dispute & support (100–114) | Leave review; edit review; review submitted; dispute type; evidence upload; dispute detail; seller response view; decision; appeal; dispute closed; support hub; ticket create; ticket detail/replies; CSAT; knowledge article. |
| Seller onboarding & store (115–130) | Seller welcome; legal type; KYB checklist; document upload; payout details; application pending; request information; KYB approved; KYB rejected; store setup; seller dashboard; store profile; team access; subscription/plan; policy settings; re-verification. |
| Seller catalog & fulfilment (131–145) | Products list; product create; variant/inventory; image upload; category attributes; bulk upload; moderation status; orders list; order detail; pack/ready; pickup handoff; tracking; seller payout history; seller analytics; dispute response; review response. |
| Verification officer (146–157) | Officer queue; application detail; document vault viewer; registry/KRA check; risk signal; request information; approve confirmation; reject rationale; field visit schedule; visit map/check-in; inspection checklist; evidence capture; report editor; QA review; officer performance. |
| Courier (158–168) | Courier login; today queue; delivery detail; route; pickup scan; pickup exception; in-transit; buyer masked contact; delivery OTP/POD; failed attempt; return-to-hub; earnings/performance. |
| Support, finance & admin (169–187) | Support queue; verified customer context; escalation queue; macros/knowledge editor; finance dashboard; reconciliation exception; payout batch; refund approval; escrow ledger detail; AML alert; admin dashboard; moderation queue; category management; user action; audit search; business rules/settings; feature flags; reports; incident console; role management. |

## 12. Core user flows

```mermaid
flowchart TD
 A[Phone + OTP registration]-->B[Browse verified product]
 B-->C[Review seller, score, policy]
 C-->D[Cart/address/delivery]
 D-->E[M-Pesa confirmation]
 E--success-->F[Funds protected in escrow]
 E--failure/timeout-->D
 F-->G[Seller fulfils; courier tracks/POD]
 G-->H{Buyer confirms / takes no action / disputes}
 H--confirm or 72h-->I[Release queued; receipt]
 H--dispute within 7d-->J[Freeze, evidence, decision]
 J-->K[Refund / partial result / release]
```

| Flow | Steps and critical UX requirements |
|---|---|
| Registration | phone → consent → OTP → account created → optional profile. Show OTP expiry/resend/attempt feedback; never reveal account existence. |
| Seller verification | choose entity → checklist → upload/scanned documents → submit → status timeline → request-info or decision. State required items, field-visit consent and 48h target; approval does not promise sales. |
| Field inspection | schedule → officer identity/check-in → consent/GPS → checklist, inventory/owner interview → evidence → report → reviewed result. Show privacy/purpose; offline evidence is queued/encrypted and visibly pending. |
| Product listing | select category → attributes → media → price/stock → review → submit moderation → published/revision required. Validate progressively and preserve draft. |
| Search | query → suggestions/results → filter/sort → product → seller trust evidence. Mark sponsored content and explain Trust Score. |
| Payment/escrow | checkout review → M-Pesa handoff/pending → provider result → protected funds status. Do not present “paid” as seller settlement; recovery checks authoritative order status. |
| Delivery | seller ready → courier pickup → tracking/POD → inspect → confirm or dispute. Offer text timeline without maps, delivery OTP accessible paste/entry, and high-value window clarity. |
| Refund/dispute | select claim → guide evidence → submit/freeze confirmation → seller response → decision → refund/release → appeal. State deadline, case owner/next SLA and outcome rationale at every state. |
| Support | choose topic/order → self-help → authenticated ticket → live updates → resolved/CSAT. Emergency/security/fraud route uses priority and safe contact instructions. |
| Trust score | seller opens score → component breakdown → recent events → data-error appeal. Do not expose fraud-sensitive signals or imply score can be purchased. |

## 13. Design-system file structure

```text
design-system/
  foundations/     color, typography, spacing, elevation, grid, motion, a11y tokens
  icons/           source SVG, naming registry, usage rules
  components/      primitives, composed components, variants, interaction specs
  patterns/        forms, checkout, status, evidence upload, timeline, empty/error states
  templates/       buyer, seller, operations responsive layouts
  pages/           role-based screen frames and flow prototypes
  assets/          logo, photography, illustrations, legal-approved media
  content/         English/Swahili strings, content rules
  motion/          prototype and reduced-motion variants
  research/        usability findings, accessibility audits, decision log
```

Token layers are `reference` (raw palette/scale), `semantic` (meaning), then `component` (e.g., `button.primary.background`); only semantic/component tokens are consumed by product UI. Changes require design review, accessibility contrast validation, visual regression and release notes.

## 14. Figma organization

| Page | Contents and rules |
|---|---|
| `00 Cover & governance` | ownership, version, changelog, contribution and release status. |
| `01 Foundations` | variables: color modes, type, spacing, radius, elevation, breakpoints and motion. |
| `02 Icons & assets` | approved components/variants and usage examples; source assets remain immutable. |
| `03 Components` | atomic components, property/variant matrix, anatomy, states, a11y annotations and do/don’t. |
| `04 Patterns` | forms, status, payment/escrow, verification, evidence, tracking, tables and responsive patterns. |
| `05 Templates` | mobile/tablet/desktop shells by role with Auto Layout and constraints. |
| `06 Buyer` through `10 Operations` | screen frames named `<role>/<flow>/<screen>/<state>`; prototype links. |
| `11 Content & localization` | English/Swahili string length and writing guidance. |
| `12 Research & QA` | test plans, findings, accessibility and design QA evidence. |

Use Auto Layout for every reusable component and layout; use variables/modes rather than detached color styles; publish approved components as a versioned library. Component variants describe discrete state only—avoid a combinatorial “everything component”; compose patterns from primitives. Each screen includes desktop/mobile constraints, redlines only where tokens do not communicate intent, annotations for business/a11y rules, and prototype paths for the core flows.

## 15. Design QA and handoff checklist

Before development: approved content and policy state; all components linked to library; responsive constraints; normal/loading/empty/error/success/offline states; focus/semantic labels; contrast and text-scale check; English/Swahili overflow check; reduced-motion behavior; analytics event and privacy review; acceptance path for provider failure/duplicate submit. Before release: visual comparison on Android/iOS/web, keyboard/screen-reader test, low-end Android/3G test, legal/compliance approval for payment/KYB/escrow copy and usability validation of checkout, dispute and seller verification.

**End of DLS**
