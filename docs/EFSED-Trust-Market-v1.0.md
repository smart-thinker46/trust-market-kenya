# Trust Market - Escrow & Financial System Engineering Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft - Foundation Phase |
| Date | 30 July 2026 |
| Classification | Internal - Confidential |
| Related docs | PRD, SRS, BRD, SAD, DDD, MEH |

## 1. Escrow philosophy

Escrow is the financial trust engine of Trust Market. Buyers pay the platform, the platform records protected funds in an immutable ledger, and sellers receive funds only after delivery and release conditions are satisfied. Escrow makes payment protection a product feature, an operational control and an audit trail.

Escrow builds trust because it changes incentives:

| Stakeholder | Benefit |
|---|---|
| Buyers | Money is protected until delivery/inspection succeeds or a dispute is resolved. |
| Sellers | Confirmed escrow funds reduce fake-payment screenshots, non-payment and cash-on-delivery refusal risk. |
| Regulators | Fund flows are traceable, reconciled and reviewable. |
| Finance/audit | Every monetary movement has balanced journal entries, source references, approvals and reconciliation evidence. |
| Fraud operations | Suspicious funds can be frozen without losing the original transaction record. |

Core rules:

1. The ledger is the financial source of truth; provider messages are inputs, not balances.
2. Every monetary effect is idempotent, traceable and posted as balanced double-entry journal lines.
3. Funds collected from buyers remain a liability until properly released, refunded or otherwise resolved.
4. Seller balance is a derived view from ledger postings, not a mutable stored balance.
5. Corrections use compensating entries; ledger rows are never edited or deleted.
6. Unknown provider status blocks release, refund and payout until reconciled.
7. Manual financial actions require reason, audit and maker-checker approval where policy requires.

## 2. Payment lifecycle

```mermaid
sequenceDiagram
 participant B as Buyer
 participant O as Order Service
 participant P as Payment Adapter
 participant G as Gateway/Provider
 participant L as Escrow Ledger
 participant S as Seller
 participant D as Delivery
 B->>O: Place order with idempotency key
 O->>O: Reserve inventory and snapshot price
 O->>P: Create payment attempt
 P->>G: Initiate payment
 G-->>P: Processing / callback
 P->>L: Post collection when verified success
 L-->>O: Escrow funded and locked
 O-->>S: Notify seller to fulfill
 S->>D: Ship order
 D-->>O: Delivery/POD
 O-->>B: Start inspection window
 B->>O: Accept / dispute / timeout
 O->>L: Release/refund/freeze command
 L->>P: Payout/refund provider command when eligible
```

```mermaid
stateDiagram-v2
 [*] --> Pending
 Pending --> Processing: payment initiated
 Processing --> Funded: provider success verified
 Processing --> Cancelled: timeout/failure/no payment
 Funded --> Locked: escrow journal posted
 Locked --> WaitingShipment: seller notified
 WaitingShipment --> InTransit: shipment accepted
 InTransit --> Inspection: delivered/POD
 Inspection --> Accepted: buyer accepts or auto-accepts
 Inspection --> Rejected: buyer rejects with evidence
 Inspection --> Disputed: dispute opened
 Accepted --> Released: release and payout settlement complete
 Rejected --> RefundPending: refund approved
 Disputed --> RefundPending: buyer/partial buyer decision
 Disputed --> Released: seller decision
 RefundPending --> Refunded: provider refund settled
 Locked --> Expired: maximum hold exceeded
 Expired --> RefundPending
 Pending --> Cancelled
```

Transition rules:

| From | To | Rule |
|---|---|---|
| Pending | Processing | Checkout creates payment attempt and reserves inventory. |
| Processing | Funded | Provider success is verified by signature/status query and idempotency check. |
| Processing | Cancelled | Timeout, explicit cancel or provider failure; inventory released. |
| Funded | Locked | Ledger posts buyer cash asset and escrow liability in one transaction. |
| Locked | WaitingShipment | Seller is notified only after escrow is funded. |
| WaitingShipment | InTransit | Valid shipment/courier handoff. |
| InTransit | Inspection | Delivery/POD confirmed. |
| Inspection | Accepted | Buyer accepts or inspection timer expires without dispute. |
| Inspection | Disputed | Buyer opens dispute within allowed window; funds freeze immediately. |
| Accepted | Released | Fees/taxes/payable posted; payout succeeds or payable remains pending. |
| Disputed | RefundPending/Released | Authorized dispute decision. |
| RefundPending | Refunded | Provider refund/reversal settles and reconciliation matches. |
| Any active state | Expired | Maximum hold policy reached; finance exception or refund path. |

## 3. Supported payment methods

| Method | Phase | Architecture |
|---|---|---|
| M-Pesa STK Push | Phase 1 | Buyer initiates checkout; adapter sends STK request; signed callback plus status query verifies success; ledger posts collection. |
| M-Pesa Paybill/C2B | Phase 1/2 | Buyer pays bill/reference; callback links reference to payment attempt; unmatched payments enter suspense/reconciliation. |
| Debit/credit cards | Phase 2 | Tokenized gateway only; no raw PAN/CVV; 3D Secure; chargeback evidence workflow. |
| Bank transfer | Phase 2 | Virtual account/reference; bank statement/import matching; delayed settlement and suspense handling. |
| Wallet balance | Future | Ledger-derived stored-value capability only after regulatory/legal approval; not a Phase-1 mutable wallet. |
| Gift cards | Future | Separate liability account, issuance/redemption/breakage rules and AML controls. |
| Split payments | Future | Multiple funding attempts per order; release/refund allocation by source. |
| Recurring payments | Future | Only for subscriptions/services, not normal escrow goods, unless mandate and cancellation rules are approved. |

Payment providers are adapters behind a common contract: create attempt, verify status, ingest callback, refund/reverse where supported, payout where supported, import settlement and expose normalized errors. The ledger owns financial state.

## 4. Escrow state machine

| State | Meaning | Allowed exits |
|---|---|---|
| Pending | Order/payment intent created; no provider processing yet. | Processing, Cancelled |
| Processing | Provider request active or callback pending. | Funded, Cancelled |
| Funded | Provider success verified. | Locked |
| Locked | Ledgered escrow liability exists. | Waiting Shipment, Disputed, Expired |
| Waiting Shipment | Seller can fulfill; payout not eligible. | In Transit, Cancelled by approved workflow, Disputed |
| In Transit | Shipment active. | Inspection, Disputed, Refund Pending |
| Inspection | Buyer inspection window running. | Accepted, Rejected, Disputed |
| Accepted | Release eligibility reached. | Released |
| Rejected | Buyer rejected within policy; evidence required. | Disputed, Refund Pending |
| Disputed | Escrow frozen pending decision. | Refund Pending, Released |
| Refund Pending | Refund approved and provider action pending. | Refunded |
| Refunded | Buyer refund settled and reconciled. | Terminal |
| Released | Seller payout settled or payable posted per policy. | Terminal |
| Expired | Maximum hold/operational expiry reached. | Refund Pending, Disputed exception |
| Cancelled | Payment/order cancelled before funded escrow. | Terminal |

Expired is not a blind date-based refund. It is produced by the delivery commitment engine when the promised delivery window, allowed grace, pause/extension events and maximum financial hold policy have been evaluated. No terminal state is changed in place. Reversal after terminal settlement must be a new case and compensating ledger sequence.

## 5. Delivery commitment and customer inspection policy

Trust Market must not use one fixed delivery-refund deadline for every order. The delivery timer is policy-driven from the seller's promised delivery window, product category, shipping method, pre-order/release date, courier events, buyer availability and force-majeure status. The refund engine evaluates whether delivery obligations were missed, not merely whether seven calendar days have passed.

Delivery commitment rule examples:

| Scenario | Rule |
|---|---|
| Seller promised 2-day delivery | Refund/review eligibility starts after promised window plus grace period if no valid shipment or delivery updates exist. |
| Seller promised 14-day delivery | Refund/review eligibility starts after expected delivery date plus defined grace period if obligations are unmet. |
| Imported goods | Delivery window follows the buyer-visible import shipping method and customs/handling policy. |
| Pre-orders | Delivery countdown begins from stated release/availability date, not checkout date. |
| Customer unavailable | Delivery timer pauses after valid failed attempt and resumes from confirmed reschedule/next attempt policy. |
| Force majeure | Timer may pause or extend under approved incident policy; both parties receive reason, new estimate and dispute/refund rights. |

Inspection begins when delivery/POD is recorded, not when checkout succeeds. Standard inspection is 72 hours after delivery. High-value orders of KES 100,000 or more use 7 days after delivery. Category policy may extend inspection for electronics, appliances, regulated goods or products requiring setup.

Rules:

1. Buyer can manually accept, reject with evidence, open dispute or request extension if allowed.
2. Auto-accept occurs when the inspection window expires without dispute or approved extension.
3. Extension requests require reason and may be limited by category, seller level, courier evidence and prior buyer behavior.
4. Evidence may include photos, videos, description mismatch, packaging photos, serial/IMEI where applicable and courier/POD issues.
5. Inspection cannot be extended after release.
6. Delivery-miss auto-refund, manual review or escalation is evaluated by the delivery commitment engine before inspection begins.

Edge cases:

| Case | Handling |
|---|---|
| Buyer unavailable | Timer runs after verified delivery; support may intervene for documented courier issue. |
| Delivery marked incorrectly | Buyer opens dispute; escrow freezes. |
| Multi-item order | Inspection/release can be per shipment/item only when ledger allocation supports it. |
| High-risk buyer disputes frequently | Dispute accepted, but buyer risk review begins separately. |
| Seller asks buyer to accept early | Policy violation; buyer education and seller warning/review. |
| Valid courier updates exist | Do not auto-refund solely due to elapsed time; notify buyer with updated commitment and refund rights. |
| No valid tracking updates | Escalate earlier according to promised delivery window and risk policy. |

## 6. Refund workflows

| Scenario | Trigger | Approval | Timing | Accounting |
|---|---|---|---|---|
| Seller cancels | Seller cannot fulfill before shipment | Auto/manual depending state | Refund within 48h after approval | Debit escrow liability; credit buyer refund payable/provider cash on settlement. |
| Customer cancels | Buyer cancels before seller processing or within policy | Policy engine | Immediate/queued | Reverse escrow or cancel payment if not funded. |
| Courier failure | Delivery impossible/returned/lost | Ops/support | After courier evidence | Refund buyer; courier/seller liability tracked separately. |
| Lost package | Courier confirms loss or investigation concludes | Ops/dispute | SLA-defined | Buyer refund; possible courier claim receivable. |
| Damaged package | Buyer evidence + courier/seller review | Dispute decision | ≤48h after decision | Full/partial refund based on decision. |
| Wrong product | Buyer evidence; seller response | Dispute decision | ≤48h after decision | Refund/partial refund; seller score impact. |
| Counterfeit | Evidence/category expert review | Senior/fraud approval | Priority | Refund; seller suspension/fraud case. |
| Out of stock | Seller/order system confirms no stock | Auto if before fulfillment | Immediate/queued | Refund and release inventory reservation. |

Refund approval logic considers escrow state, delivery status, dispute decision, amount already released/refunded, payment method refund capability, buyer/seller risk, category policy and required approvals. Refunds after seller payout require a recovery workflow, reserve/fund policy or seller debit according to legal/finance rules.

## 7. Partial refunds

Partial refunds require allocation by order item, shipment, fee/tax treatment and dispute reason. They are allowed only when the remaining payable/refundable amounts still balance.

Use cases:

- Damaged item but buyer keeps product.
- Missing accessories.
- Partial order delivered.
- Negotiated settlement approved by support/dispute officer.
- Multi-item order where only one item fails.

Accounting rules:

1. Partial refund amount must be >0 and ≤ unreleased escrow amount or approved recovery amount.
2. Platform fees/commission are recalculated according to policy; fee refunds are versioned and auditable.
3. Seller payable is reduced before payout where possible.
4. If payout already settled, create seller recovery receivable or debit future payable only under approved terms.
5. Buyer refund and seller release can occur in the same balanced decision entry.

## 8. Financial ledger

The ledger is append-only double-entry accounting in KES minor units.

Required accounts:

| Account | Type | Purpose |
|---|---|---|
| Provider cash / escrow bank | Asset | Funds confirmed by payment provider/bank. |
| Buyer escrow liability | Liability | Funds owed back to buyer or to seller upon completion. |
| Seller payable | Liability | Released funds owed to seller. |
| Buyer refund payable | Liability | Approved refund awaiting provider settlement. |
| Commission revenue | Revenue | Marketplace fee at release. |
| Escrow fee revenue | Revenue | Escrow service fee at release. |
| Featured/premium revenue | Revenue | Non-escrow seller service fees. |
| Tax payable | Liability | VAT/withholding/other taxes if applicable. |
| Payment fee expense/clearing | Expense/clearing | Provider fees and settlement variance. |
| Reconciliation suspense | Asset/liability clearing | Unmatched/ambiguous provider transactions. |

Representative postings:

| Event | Debit | Credit |
|---|---|---|
| Payment collected | Provider cash | Buyer escrow liability |
| Release approved | Buyer escrow liability | Seller payable, commission revenue, escrow fee revenue, tax payable |
| Seller payout settled | Seller payable | Provider cash |
| Refund approved/settled | Buyer escrow liability or refund payable | Provider cash |
| Provider fee recognized | Payment fee expense | Provider cash/clearing |
| Manual correction | Affected account | Compensating account with approval |

Reconciliation:

- Daily provider/bank/ledger reconciliation with zero unexplained variance.
- Every provider callback/import has unique reference/hash.
- Unmatched payments go to suspense and finance exception queue.
- Duplicate callbacks are no-ops after idempotency match.
- Payouts pause after material ledger/provider mismatch until CFO-authorized recovery.

## 9. Seller payouts

Payout terms:

| Concept | Rule |
|---|---|
| Pending balance | Funded escrow not yet released; seller cannot withdraw. |
| Eligible balance | Released seller payable after fees/taxes/holds. |
| Scheduled payout | T+1 business day after release trigger, subject to minimum KES 100 and risk holds. |
| Instant payout | Future Level 5/Protected Merchant feature, only after risk/legal/provider approval. |
| M-Pesa withdrawal | Phase 1 payout rail where seller payout destination is verified. |
| Bank transfer | Phase 2/alternative payout rail with settlement delay. |
| Tax deduction | Calculated from versioned rules; journaled at release or payout per CFO/legal policy. |
| Commission deduction | Calculated and posted at release, not collection. |

Payout workflow:

```mermaid
flowchart TD
 A[Escrow release eligible] --> B[Calculate fees/tax/seller payable]
 B --> C[Post release journal]
 C --> D{Risk/payout hold?}
 D--yes-->E[Hold payable; notify seller]
 D--no-->F[Add to payout batch]
 F-->G[Provider payout command]
 G-->H{Provider result}
 H--success-->I[Post payout settlement]
 H--ambiguous-->J[Status query and reconciliation]
 H--failed-->K[Retry/exception; no duplicate blind send]
```

## 10. Commission and fee engine

Fee engine inputs: order snapshot, category, seller tier, subscription, Trust level, promotions, escrow fee rule, payment method, tax rule version and effective dates.

Fee types:

| Fee | Rule |
|---|---|
| Marketplace commission | Standard 5%, tiered reductions only from approved rules. |
| Escrow fee | 1.5%, min KES 20, max KES 500 unless changed through versioned policy. |
| Withdrawal fee | Optional/future; must be disclosed before withdrawal. |
| Premium seller fees | Subscription/service revenue; separate from escrow release where possible. |
| Featured listing fees | Paid discovery; not deducted from escrow unless explicitly invoiced and authorized. |

Every calculation is snapshotted per order and links to rule version. Rule changes never rewrite historical fees.

## 11. Fraud prevention

| Risk | Controls |
|---|---|
| Multiple payments | Idempotency, provider reference uniqueness, suspense/refund for duplicate buyer payment. |
| Chargebacks | 3D Secure, evidence package, order/POD/dispute records, card-risk scoring. |
| Fake delivery | Courier assignment checks, POD integrity, buyer challenge/dispute, GPS/time evidence. |
| Fake acceptance | Session/device risk, re-auth for high value, suspicious fast acceptance rules. |
| Suspicious withdrawals | New payout destination cooling period, velocity limits, device/IP risk, step-up MFA. |
| High-risk transactions | Amount/category/new seller/buyer velocity, Trust Score, dispute history, AML rules. |
| AML indicators | Structuring, rapid repeated transactions, circular buyer/seller links, high refund ratio, payout mismatch. |
| Velocity checks | Buyer attempts, payment failures, seller order spikes, refund/dispute rates, payout frequency. |

AI monitoring produces risk recommendations with reason codes and confidence. Freezes or holds require configured policy authority and audit.

## 12. Dispute hold

```mermaid
sequenceDiagram
 participant B as Buyer
 participant S as Seller
 participant D as Dispute
 participant L as Ledger
 participant F as Finance
 B->>D: Open dispute with evidence
 D->>L: Freeze escrow immediately
 D-->>S: Request response within 48h
 S->>D: Submit evidence / no response
 D->>D: Investigation and decision
 D->>L: Refund / release / partial decision
 L->>F: Provider refund or payout workflow
```

Timelines: buyer dispute within 7 days of delivery/auto-confirm; seller response 48 hours; dispute decision within 72 hours after response or initiation if no response; one appeal within 7 days.

Dispute hold rules:

1. Freeze is atomic with dispute creation.
2. No payout occurs while active dispute hold exists.
3. Partial release requires explicit approved decision and ledger allocation.
4. Seller non-response defaults buyer-favorable according to policy.
5. Decision record links evidence, actor, reason, amount allocation and journal entries.

## 13. Payment failure handling

| Failure | Handling |
|---|---|
| Timeout | Mark attempt expired after provider/payment window; allow new attempt with new idempotency key. |
| Duplicate payment | Match duplicate provider ref/amount/order; post once; excess to suspense/refund workflow. |
| Gateway failure | Circuit breaker, truthful UI, retry/status query queue, no release while unknown. |
| Partial payment | Keep unpaid/incomplete; request balance only if split payment supported, otherwise refund/cancel. |
| Network interruption | Client checks server payment status; never assumes success from local state. |
| Webhook failure | Retry with signature validation; status query fallback; callbacks idempotent. |
| Idempotency conflict | Same key must return original result or conflict if parameters differ. |
| Ambiguous payout/refund | Do not resend blindly; status query and reconciliation first. |

Retry strategy uses exponential backoff with jitter, maximum attempts, dead-letter queue, finance exception ownership and provider-specific safety rules.

## 14. Database design

| Entity | Purpose and constraints |
|---|---|
| `finance.payments` / `payment_attempts` | Payment intent, order, amount, method, status, idempotency; unique order/attempt and provider reference. |
| `finance.provider_callbacks` | Raw encrypted receipt, normalized status, signature/hash, replay protection. |
| `finance.escrow_accounts` / `escrow_cases` | One escrow case per order; state, deadlines, held/released/refunded amounts. |
| `finance.escrow_transactions` | Domain transaction record linking escrow state changes to journal entries. |
| `commerce.delivery_commitments` | Order-level promised delivery window, expected date, shipping method, pre-order release date, grace policy, commitment status and buyer-visible ETA. |
| `commerce.delivery_commitment_events` | Valid tracking update, failed attempt, buyer unavailable pause, reschedule, force-majeure extension, delivery-miss escalation and refund eligibility events. |
| `finance.wallets` / balance views | Derived balance/read model; not financial authority. |
| `finance.ledger_entries` / `journal_entries` | Immutable entry header with idempotency, source event, posted time and actor. |
| `finance.ledger_lines` / `journal_lines` | Debit/credit lines; positive amounts; entry balances to zero. |
| `finance.refunds` | Refund request, decision, amount, reason, provider status, journal reference. |
| `finance.withdrawals` / `payouts` | Seller payout request/batch/provider lifecycle; maker-checker and status queues. |
| `finance.settlements` | Provider/bank settlement imports and matching results. |
| `finance.commissions` | Fee calculation snapshots and rule version references. |
| `finance.taxes` | Tax rule/calculation snapshots and payable entries. |
| `finance.invoices` / `receipts` | Buyer/seller tax/commercial documents linked to order and journal. |
| `finance.reconciliation_runs/items` | Daily matching, exceptions and approvals. |

Indexes and constraints:

- Unique idempotency key per command scope.
- Unique provider transaction reference and callback hash.
- One active escrow case per order.
- `(state, deadline_at)` for escrow aging.
- `(commitment_status, expected_delivery_at)` for delivery commitment monitoring.
- `(order_id, occurred_at)` for delivery commitment event history.
- `(seller_id, status, scheduled_at)` for payouts.
- `(account_id, posted_at)` and `(order_id, posted_at)` for ledger history.
- Deferred balance validation: journal debits equal credits in same currency.
- Append-only triggers/procedures for journal, callback, settlement and audit tables.
- No floating-point financial columns; KES minor units use `bigint`.

## 15. API design

All financial APIs require authentication, authorization, idempotency for mutations, correlation IDs and redacted logs.

### Create payment

`POST /v1/payments`

```json
{
  "orderId": "ord_123",
  "method": "mpesa_stk",
  "amountMinor": 1899900,
  "currency": "KES",
  "phoneE164": "+254712000001",
  "idempotencyKey": "checkout-ord_123-1"
}
```

Response: payment attempt ID, status, provider instruction, expiry and polling URL.

### Verify payment

`GET /v1/payments/{paymentId}`

Returns canonical server status, escrow state and next action. Used after network interruption.

### Release escrow

`POST /v1/escrow/{escrowId}/release`

Allowed for system release workflow, authorized finance/support decision or buyer acceptance. Validates no active dispute, delivery/inspection conditions and unreleased amount.

### Refund / partial refund

`POST /v1/escrow/{escrowId}/refund`

```json
{
  "amountMinor": 500000,
  "reasonCode": "wrong_product_partial",
  "decisionId": "disp_dec_123",
  "idempotencyKey": "refund-disp_dec_123"
}
```

Requires eligible escrow amount, approved authority and amount allocation.

### Withdraw / payout

`POST /v1/payouts`

Seller requests future manual withdrawal where allowed; Phase 1 payouts are scheduled automatically. Requires verified payout destination and eligible balance.

### Ledger and balance

`GET /v1/finance/ledger?orderId=...`

Finance/admin only; returns journal entries/lines with audit references.

`GET /v1/seller/balance`

Seller view; returns derived pending, eligible, held, payout pending and paid totals.

`GET /v1/seller/transactions`

Seller transaction history with order, release, fee and payout rows.

Error classes: validation failed, unauthorized, forbidden, idempotency conflict, payment unknown, provider unavailable, escrow state conflict, insufficient eligible amount, dispute hold active, reconciliation hold active.

## 16. Admin tools

Finance/admin tools:

- Transaction search by order, provider ref, user, seller, amount, state and date.
- Escrow case detail with ledger trace, provider events, order/delivery/dispute links.
- Freeze account/escrow with reason, scope, expiry and approval.
- Reverse/correct through approved compensating entry workflow only.
- Audit log search/export with access controls.
- Financial reports and trial balance.
- Settlement import and matching dashboard.
- Refund management queue.
- Dispute hold monitoring.
- Payout batch approval, retry, exception and reconciliation view.
- Suspense account queue for unmatched payments.

No admin can directly edit balances. Tools execute commands that create ledger entries and audit events.

## 17. Reporting

| Report | Purpose |
|---|---|
| Daily revenue | Commission, escrow fees, premium fees, featured fees by day/category/seller tier. |
| Escrow balance | Total held, aged held, disputed, release pending and refund pending. |
| Pending settlements | Provider collections/payouts/refunds awaiting settlement/import match. |
| Refunds | Count, amount, reason, seller/category, SLA and recovery status. |
| Commissions | Rule version, gross/net fee, discounts and seller tier effects. |
| Tax reports | Taxable base, VAT/withholding/payable summaries and invoice references. |
| Cash flow | Provider cash, payouts, refunds, fees, settlement variance and suspense. |
| Financial statements | Trial balance, revenue summary, liability balances and audit exports. |

Finance reports must trace to journal entries, not operational status tables alone.

## 18. Security and compliance

| Area | Requirement |
|---|---|
| PCI/card data | Tokenized gateway only; no raw PAN/CVV storage; minimize PCI scope. |
| Secrets | Provider credentials in KMS/secret manager; rotation and least privilege. |
| Webhooks | Signature validation, allow-list where possible, replay detection and idempotency. |
| Authorization | Buyer sees own payments; seller sees derived own payout history; finance sees ledger; support sees limited order/payment status. |
| Step-up | Payout destination changes, high-value refund, manual adjustment and admin export require MFA. |
| Segregation | No single person creates and approves material manual financial movement. |
| AML | Velocity, structuring, linked accounts, suspicious refunds/payouts and sanctions/PEP partner checks where applicable. |
| Audit | Seven-year financial/audit retention or legal policy; immutable export path. |
| Regulation | CBK/legal review for escrow structure, wallet/stored value, payout operations and insurance/credit features before launch. |

## 19. Testing strategy

| Test type | Coverage |
|---|---|
| Financial accuracy | Balanced journal entries, fee/tax snapshots, rounding, refunds, partial refunds, payout netting. |
| Concurrency | Duplicate callbacks, simultaneous refund/release, dispute vs auto-release, payout batch locks. |
| Race conditions | Payment success after timeout, dispute during release, provider ambiguous result, retry storm. |
| Security | IDOR, privilege escalation, webhook replay, idempotency abuse, log redaction, export controls. |
| Gateway simulation | STK success/failure/timeout, C2B unmatched payment, B2C failure, reversal ambiguity, card chargeback. |
| Reconciliation | Provider vs ledger matching, suspense, duplicate settlement rows, missing callbacks. |
| Performance | High-volume checkout/callback posting, ledger queries, payout batch, reconciliation imports. |
| Disaster recovery | Restore with ledger trial balance, replay provider callbacks, reconcile before payout resume. |

Acceptance criteria:

1. Duplicate provider callbacks create exactly one financial posting.
2. Journal entries always balance per currency.
3. Active dispute blocks release/payout atomically.
4. Refund plus release allocations cannot exceed held amount.
5. Unknown provider status cannot become released/refunded without reconciliation.
6. Seller balance equals derived ledger view.
7. Manual adjustment creates maker-checker audit and compensating entries.
8. Daily reconciliation can prove zero unexplained variance or produce owned exceptions.

## 20. Implementation roadmap

| Phase | Outcome |
|---|---|
| 1. Finance domain contracts | Define escrow states, payment events, ledger accounts, idempotency, authorization and audit policy. |
| 2. Ledger foundation | Build journal tables, account model, posting service, balance validation and ledger tests. |
| 3. M-Pesa collection | STK Push, C2B callback ingestion, status query, payment attempts and suspense handling. |
| 4. Escrow lifecycle | Fund, lock, delivery inspection, release eligibility, dispute freeze and expiry workflows. |
| 5. Refunds and partial refunds | Decision-linked full/partial refund, provider reversal/B2C and accounting allocation. |
| 6. Seller payouts | T+1 payout batching, M-Pesa B2C, payout exceptions and seller balance views. |
| 7. Fees/taxes/invoices | Commission, escrow fee, tax snapshots, receipts and financial documents. |
| 8. Reconciliation/reporting | Daily provider/bank/ledger matching, dashboards, trial balance and finance exports. |
| 9. Fraud/AML controls | Velocity, suspicious payout/refund detection, chargeback preparation and risk holds. |
| 10. Future rails | Cards, bank transfer, wallet/stored value, gift cards, split payments and instant payouts after legal review. |

No implementation phase may proceed without accepted database migrations, ledger invariants, idempotency tests, reconciliation strategy, rollback plan and finance/security sign-off.
