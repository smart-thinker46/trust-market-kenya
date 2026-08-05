# Trust Market - Order & Logistics Engineering Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Draft - Foundation Phase |
| Date | 30 July 2026 |
| Classification | Internal - Confidential |
| Related docs | PRD, SRS, SAD, DDD, EFSED, DLS |

## 1. Purpose

The order and logistics platform ensures every Trust Market order is tracked, secure, transparent and correctly connected to escrow. Logistics is not a side feature: delivery evidence controls inspection start, dispute handling, refund eligibility, seller performance and eventual escrow release.

Principles:

1. Order state is authoritative and auditable.
2. Courier updates are evidence, not final truth until validated.
3. Delivery confirmation starts the customer inspection period.
4. Delivery commitment policy is flexible by promised window, shipping method, pre-order date, buyer availability and force majeure.
5. Escrow release never occurs from logistics alone; it occurs through finance rules after delivery/inspection/dispute conditions hold.
6. Buyer, seller, courier and admin views expose only the data required for their role.
7. Smart Delivery Promise estimates are computed from evidence and confidence, not arbitrary seller text.
8. High-value tamper-evident delivery protects package integrity from pickup through customer inspection.

### 1.1 Architecture overview

```mermaid
flowchart LR
 Buyer[Buyer App/Web] --> API[Order & Logistics API]
 Seller[Seller Portal/App] --> API
 Courier[Courier App / Partner Webhooks] --> API
 Admin[Operations Portal] --> API
 API --> Order[Order Service]
 API --> Delivery[Delivery/Shipment Service]
 API --> CourierSvc[Courier Assignment Service]
 API --> Returns[Returns & Exchanges Service]
 Order --> Inventory[Inventory]
 Order --> Finance[Escrow / Finance]
 Delivery --> Maps[Maps / Geocoding]
 Delivery --> Evidence[Private Evidence Vault]
 CourierSvc --> AI[Route Optimization / Risk Rules]
 Order --> Notify[Notifications]
 Delivery --> Notify
 Order --> Audit[Audit / Outbox]
 Delivery --> Audit
```

Authoritative order and delivery facts live in PostgreSQL. Maps, courier partners and AI route optimization provide recommendations or external evidence; they do not become the order source of truth. Escrow integration follows EFSED: logistics can make an order eligible for inspection/release, but finance executes monetary state changes.

## 2. Order lifecycle state machine

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> PendingPayment: checkout submitted
 PendingPayment --> PaymentProcessing: payment initiated
 PaymentProcessing --> PaymentConfirmed: provider success
 PaymentConfirmed --> EscrowLocked: ledger posted
 EscrowLocked --> AwaitingSellerAcceptance
 AwaitingSellerAcceptance --> PreparingOrder: seller accepts
 AwaitingSellerAcceptance --> Cancelled: seller rejects/timeout
 PreparingOrder --> Packed
 Packed --> ReadyForPickup
 ReadyForPickup --> CourierAssigned
 CourierAssigned --> PickedUp
 PickedUp --> InTransit
 InTransit --> OutForDelivery
 OutForDelivery --> DeliveryAttempted: failed attempt
 DeliveryAttempted --> OutForDelivery: rescheduled
 OutForDelivery --> Delivered: valid POD
 Delivered --> CustomerInspection
 CustomerInspection --> Accepted: buyer accepts/auto-accepts
 CustomerInspection --> Rejected: buyer rejects with evidence
 CustomerInspection --> Disputed: dispute opened
 Accepted --> Completed: escrow release workflow completed
 Rejected --> Disputed
 Disputed --> Refunded
 Disputed --> Completed
 Cancelled --> Refunded: if funded
 Refunded --> [*]
 Completed --> [*]
```

Transition rules:

| State | Owner | Timeout/retry | Business rule |
|---|---|---|---|
| Draft | Buyer | Cart/session policy | No inventory/escrow effect. |
| Pending Payment | Buyer/payment | Payment attempt expiry, e.g. 5 minutes for STK | Inventory reservation may exist; no seller fulfillment. |
| Payment Processing | Payment | Provider status query/retry | UI shows pending; never infer success locally. |
| Payment Confirmed | Payment | Immediate ledger job | Must not notify seller until escrow lock succeeds. |
| Escrow Locked | Finance/order | Retry notification only | Seller can be notified; funds are buyer liability. |
| Awaiting Seller Acceptance | Seller | Configurable SLA, e.g. 4 business hours standard | Timeout cancels or escalates depending category/order value. |
| Preparing Order | Seller | Commitment timer begins per policy | Seller must prepare accurate item. |
| Packed | Seller | None | Packing evidence may be required for high-risk categories. |
| Ready for Pickup | Seller/logistics | Reassign if courier no-show | Courier assignment can begin/continue. |
| Courier Assigned | Logistics | Reassign after SLA miss | Courier must accept/confirm capacity. |
| Picked Up | Courier | Tracking heartbeat SLA | Pickup evidence starts handoff metric. |
| In Transit | Courier | Tracking update SLA | Buyer/seller see status; exact location privacy filtered. |
| Out for Delivery | Courier | Same-day attempt policy | Buyer receives OTP/availability notice. |
| Delivery Attempted | Courier/support | Reschedule window | Valid reason required; may pause commitment timer. |
| Delivered | Courier/order | POD validation | Starts inspection period only after valid POD. |
| Customer Inspection | Buyer/support | 72h standard; 7 days high value | Buyer may accept, reject or dispute. |
| Completed | Finance/order | Terminal | Escrow release/payout done or payable settled. |
| Cancelled/Refunded | Finance/order | Terminal unless new case | Uses refund/correction workflow if funded. |

## 3. Order creation workflow

```mermaid
sequenceDiagram
 participant B as Buyer
 participant C as Cart
 participant I as Inventory
 participant O as Order
 participant F as Finance/Escrow
 participant S as Seller
 B->>C: Select products
 C->>I: Validate stock and seller eligibility
 C->>O: Calculate shipping, taxes, delivery commitment
 B->>O: Checkout with address/payment
 O->>I: Reserve inventory
 O->>F: Initiate payment
 F-->>O: Escrow locked
 O-->>S: Notify incoming order
```

Validations:

- Buyer account active and Level 1+.
- Seller Level 3+ and not suspended.
- Product active, in stock, not prohibited, and category allowed for seller.
- Verified Product badge state is snapshotted if displayed.
- Price, discount, tax, shipping and delivery commitment are snapshotted.
- Address is serviceable and contact is valid.
- Inventory reservation is atomic and expires on payment failure.
- Payment idempotency key prevents duplicate orders.
- Escrow lock succeeds before seller fulfillment.

## 4. Seller order management

Seller dashboard screens:

| Screen | Requirements |
|---|---|
| Incoming Orders | Show paid/escrow-locked orders awaiting acceptance, SLA timer, buyer-safe address summary, items and Smart Delivery Promise. |
| Accept Order | Seller confirms ability to fulfill; inventory becomes committed. |
| Reject Order | Requires reason: out of stock, pricing error, restricted item, operational issue; may affect Delivery Commitment Score. |
| Prepare Order | Pick/pack checklist, serial/IMEI capture where required, package photos for high-risk categories. |
| Print Packing Slip | No full buyer contact beyond delivery need; includes order ID/barcode. |
| Print Shipping Label | Courier label with masked contact where possible and delivery OTP workflow. |
| Package Verification | Optional/required by category; weight/dimensions/photo/tamper-evident seal evidence. |
| Ready for Pickup | Seller selects pickup slot or confirms drop-off. |
| Order History | Fulfillment, delivery, cancellation, return and payout state. |
| Returns/Exchanges | Seller review, inspection, restock, replacement and evidence response. |

Business rules:

1. Seller cannot fulfill unpaid or non-escrow-locked order.
2. Acceptance timeout may cancel/refund or route to support.
3. Seller-caused cancellation affects Delivery Commitment Score and Trust Score.
4. High-risk categories may require package verification before pickup.
5. Seller cannot change order price/items after payment; replacements use exchange workflow.
6. High-value/tamper-evident orders require seller to attach a unique seal/QR before pickup; the seal code is snapshotted and cannot be edited after courier scan.

## 5. Courier management

Courier architecture supports third-party courier APIs, verified independent couriers and courier companies.

Courier onboarding:

| Area | Requirements |
|---|---|
| Identity | Phone/email, ID, selfie/liveness, background/KYC where policy requires. |
| Company | Registered courier company, service agreement, support contacts, API credentials if integrated. |
| Vehicle | Type, plate/registration where applicable, capacity, insurance/inspection where required. |
| Coverage | Zones, operating hours, pickup/drop-off capabilities. |
| Availability | Real-time/shift availability, capacity and SLA profile. |
| Performance | Pickup SLA, delivery success, failed attempts, POD quality, rating, complaints. |

Courier types:

- Third-party integrated courier: assignment and tracking through API/webhooks.
- Courier company managed fleet: company dispatch plus driver-level tracking if available.
- Independent verified courier: app-based assignment, GPS, POD and performance score.

## 6. Delivery assignment engine

Assignment inputs:

| Input | Use |
|---|---|
| Nearest courier | Reduces pickup time and cost. |
| Seller/customer preference | Applies only within policy and availability. |
| Delivery speed | Express/standard/import/pre-order constraints. |
| Courier workload/capacity | Prevents overload and SLA misses. |
| Traffic/weather | Improves ETA and route selection. |
| Vehicle suitability | Package size, fragile/cold-chain/high-value constraints. |
| Coverage zone | Ensures courier can serve pickup/drop-off. |
| Performance score | Prioritizes reliable couriers for high-risk orders. |
| AI optimization | Recommends route/batch/courier; policy engine makes final assignment. |

Fallback strategy:

1. Try preferred/contracted courier within SLA.
2. Try nearest qualified courier.
3. Try courier company pool.
4. Try manual operations assignment.
5. Notify seller/buyer if pickup commitment changes.
6. Escalate to cancellation/refund review if no courier is available within policy.

## 6A. Smart Delivery Promise engine

Smart Delivery Promise calculates the buyer-visible delivery estimate before checkout and continuously updates risk after payment. Sellers may propose preparation constraints, but the system computes the promise from objective data.

Inputs:

| Input | Use |
|---|---|
| Seller average preparation time | Predicts pickup readiness and seller handoff reliability. |
| Courier performance | Estimates pickup/delivery SLA by courier/company/zone. |
| Delivery distance | Calculates route length and service feasibility. |
| Destination region | Applies zone-level SLA, coverage and failed-attempt patterns. |
| Historical traffic patterns | Adjusts time window by route/day/time. |
| Weather disruptions | Extends/risk-flags promise where trusted weather signals exist. |
| Holiday calendars | Adjusts pickup/delivery windows and operating capacity. |
| Previous delivery success rates | Adds confidence based on similar delivery volume/outcomes. |

Customer display example:

```text
Estimated Delivery
Tomorrow
9:00 AM - 12:00 PM
Confidence: 96%
Based on 12,487 similar deliveries.
```

Rules:

1. Show estimate window, confidence and basis count before payment.
2. Do not show high confidence when similar-delivery sample size or recent data is weak.
3. If delay risk increases materially, notify buyer and seller early with cause and new estimate.
4. Prediction changes must preserve the original promised window, updated ETA and reason history.
5. Force majeure, weather and holiday extensions must be explicit and policy-backed.
6. Promise confidence is not a guarantee of escrow release; delivery/POD/inspection still govern finance.

Smart Delivery Promise states: `calculating`, `promised`, `on_track`, `at_risk`, `delayed_with_valid_reason`, `action_needed`, `missed`, `refund_review_eligible`, `fulfilled`.

## 7. Real-time tracking

Tracking capabilities:

- Live location where courier/app/provider supports it.
- ETA and route history.
- Geofencing for pickup, hub, delivery area and suspicious route deviation.
- Battery-aware location sampling.
- Offline tracking queue with timestamped events.
- Privacy filtering: buyer sees delivery progress, not unnecessary courier history; seller sees fulfillment progress, not buyer private data; admin sees full evidence under role controls.

Views:

| View | Content |
|---|---|
| Customer | Timeline, map/ETA, courier name/company, masked contact, delivery OTP, reschedule/support, trust/escrow state. |
| Seller | Pickup status, courier assignment, tracking summary, delivery outcome and return state. |
| Admin | Full route/event timeline, courier device/status, exceptions, evidence, SLA and risk flags. |

## 8. Delivery confirmation

```mermaid
flowchart TD
 A[Courier arrives] --> B[Confirm GPS/geofence]
 B --> C[Request customer OTP]
 C --> D{OTP available?}
 D--yes-->E[Verify OTP]
 D--no-->F[Alternative proof workflow]
 E --> G[Photo/signature/POD capture]
 F --> G
 G --> H[Submit POD]
 H --> I[Delivery completed]
 I --> J[Inspection period starts]
```

Standard confirmation requires GPS/time, delivery OTP, photo evidence and optional digital signature. Alternatives when OTP cannot be used: buyer in-app confirmation, support-assisted identity confirmation, signed delivery note, recipient ID/name capture where lawful, or courier photo plus buyer challenge window. High-value orders may require two factors.

POD is immutable after submission. Corrections create a new event and support review.

### 8.1 Tamper-evident delivery

High-value or high-risk products may require tamper-evident packaging.

Workflow:

1. Seller applies a platform-approved tamper-evident package seal with unique code/QR.
2. Seller records package/seal photo during package verification.
3. Courier scans the seal at pickup; pickup cannot complete if seal is missing/mismatched.
4. Courier may scan seal at hub handoff or route exception points where operationally feasible.
5. Customer scans or verifies the seal before opening.
6. If the seal is broken, missing or mismatched, the app guides the customer to capture photos/video before product inspection.
7. Seal exception opens a logistics/dispute evidence path and prevents automatic release until reviewed.

Rules:

- Seal code is unique, single-use and bound to order/shipment/package.
- Seal status is append-only: issued, attached, pickup scanned, handoff scanned, customer verified, broken, mismatched, missing, exception reviewed.
- A broken seal does not automatically prove seller/courier fraud, but it raises dispute priority and evidence requirements.
- Buyer UI must ask for seal verification before encouraging package opening.

## 9. Failed delivery

| Scenario | Handling |
|---|---|
| Customer absent | Record attempt, photo/GPS where appropriate, pause commitment timer and reschedule. |
| Wrong address | Contact buyer through platform; support verifies correction; address change may require fee/policy review. |
| Phone unreachable | Attempt platform notification/SMS; reschedule or hold at hub. |
| Courier emergency | Reassign package or reschedule with transparent notice. |
| Vehicle breakdown | Reassign route/package where possible; update commitment. |
| Weather/force majeure | Apply incident policy; pause/extend timer; notify both parties. |
| Security concerns | Courier may abort; operations review and safe reschedule/cancel. |
| Package damaged | Evidence captured; support/dispute/return/refund flow begins. |

Cancellation rules depend on escrow state, seller fault, courier fault, buyer fault and delivery commitment policy. Funded cancellations must use EFSED refund accounting.

## 10. Returns

Return workflow:

1. Buyer submits return request with reason/evidence.
2. Policy engine determines auto-approval or seller/support review.
3. Seller responds where policy allows.
4. Return pickup/drop-off is scheduled.
5. Courier collects and records evidence.
6. Seller/operations inspects returned item.
7. Escrow adjusts: refund, partial refund, release, replacement or dispute.

Auto-approval examples: wrong item, counterfeit finding, non-delivery, cancelled before fulfillment, category policy with unopened return window. Seller approval may apply for preference-based returns where policy permits.

Return business rules:

- Return reason, evidence and deadline are required.
- Return shipping payer is determined by fault/policy.
- Returned item inspection is evidence-led.
- Refund timing follows EFSED after decision.
- Abuse patterns route buyer/seller to fraud review.

## 11. Exchanges

Exchange types:

| Type | Rule |
|---|---|
| Wrong size/color | Allowed where category/seller policy supports variants. |
| Defective item | Evidence required; seller may replace or refund. |
| Warranty replacement | Requires warranty coverage and product verification where applicable. |
| Partial exchange | Allowed only when order item allocation/inventory supports it. |

Inventory synchronization:

1. Replacement SKU reserved before approving exchange.
2. Original item return is tracked separately.
3. Exchange shipment has its own tracking/POD.
4. Price difference creates approved payment/refund adjustment.
5. Escrow release waits for final accepted outcome where funds remain held.

## 12. Delivery analytics

KPIs:

| KPI | Owner |
|---|---|
| Average delivery time | Logistics |
| Late deliveries | Logistics/Trust |
| Successful deliveries | Logistics |
| Failed deliveries | Logistics/Ops |
| Courier ratings | Logistics |
| Seller fulfillment time | Seller Ops/Trust |
| Delivery cost | Finance/Logistics |
| Customer satisfaction | CX |
| Courier handoff time | Logistics/Trust |
| Packaging quality | Trust/Ops |
| Delivery Commitment Score | Trust/Ops |

Dashboards show order funnel, SLA aging, courier workload, failed delivery reasons, delayed routes, return/exchange volume, payout-impacting delivery states and dispute correlation.

## 13. AI route optimization

AI workflows:

| Workflow | Output |
|---|---|
| Traffic analysis | ETA and route risk. |
| Batch deliveries | Recommended grouping by route/time/package constraints. |
| Optimal routing | Suggested courier path with service windows. |
| Courier recommendations | Ranked eligible couriers with rationale. |
| Delivery prediction | Expected pickup/delivery time and delay risk. |
| Risk prediction | Fake delivery, route anomaly, high-value risk, buyer/seller/courier collusion flags. |

AI recommendations must include explanation, confidence and policy constraints. Operations may override with reason. AI must not hide failed delivery evidence or trigger escrow release directly.

## 14. Customer experience

Tracking page requirements:

- Order timeline with escrow state and delivery commitment state.
- Smart Delivery Promise window, confidence and basis count.
- Courier company/name where safe, masked contact and support route.
- Estimated arrival and map/list view.
- Delivery updates and valid pause/extension reasons.
- Reschedule option when allowed.
- Cancel/return/exchange actions only when policy permits.
- Trust indicators: Verified Seller, Verified Product if active, Delivery Commitment Score, funds protected, inspection window.
- Tamper-evident seal verification for high-value packages before opening.
- Clear next action: wait, prepare OTP, reschedule, inspect, accept, dispute or contact support.

UX rules: do not show raw internal statuses; do not expose exact courier history unnecessarily; never imply funds are released before escrow confirms release.

## 15. Database design

| Entity | Purpose |
|---|---|
| `commerce.orders` | Authoritative order header, buyer/seller/status/totals/address snapshot. |
| `commerce.order_items` | Immutable purchased item snapshot. |
| `commerce.shipments` | Delivery unit, courier, tracking ref, status, ETA. |
| `commerce.couriers` | Individual courier identity, vehicle, status and performance. |
| `commerce.courier_companies` | Company/provider data, contracts, API credentials reference. |
| `commerce.routes` | Planned/actual route, batch and courier assignment. |
| `commerce.tracking_events` | Provider/app/manual tracking events. |
| `commerce.delivery_attempts` | Attempt number, reason, evidence and next action. |
| `commerce.delivery_otps` | Hash-only OTP, expiry, attempts and shipment. |
| `commerce.delivery_evidence` | POD photo/signature/video/object refs, GPS/time/hash. |
| `commerce.delivery_commitments` | Promised window, ETA, grace, pause/extension status. |
| `commerce.delivery_promise_predictions` | Smart Delivery Promise prediction, confidence, basis count, inputs version, weather/holiday flags and update reason. |
| `commerce.package_seals` | Tamper-evident seal code/QR hash, order/shipment/package binding, status, scans and exception state. |
| `commerce.returns` | Return request, reason, evidence, approval, pickup, inspection and outcome. |
| `commerce.exchanges` | Replacement request, inventory allocation, shipment and settlement state. |

```mermaid
erDiagram
 USERS ||--o{ ORDERS : places
 BUSINESSES ||--o{ ORDERS : fulfills
 ORDERS ||--|{ ORDER_ITEMS : contains
 ORDERS ||--o{ SHIPMENTS : ships_as
 SHIPMENTS ||--o{ TRACKING_EVENTS : records
 SHIPMENTS ||--o{ DELIVERY_ATTEMPTS : attempts
 SHIPMENTS ||--o{ DELIVERY_EVIDENCE : proves
 SHIPMENTS ||--o| DELIVERY_OTPS : validates
 SHIPMENTS }o--|| COURIERS : assigned_to
 COURIERS }o--|| COURIER_COMPANIES : belongs_to
 COURIERS ||--o{ ROUTES : drives
 ORDERS ||--o{ RETURNS : may_have
 ORDERS ||--o{ EXCHANGES : may_have
 RETURNS ||--o{ DELIVERY_EVIDENCE : evidence
 EXCHANGES ||--o{ SHIPMENTS : replacement_shipment
 ORDERS ||--o{ DELIVERY_COMMITMENTS : governed_by
```

Indexes/constraints:

- Unique order number and buyer idempotency key.
- Unique partner tracking reference.
- `(seller_id,status,created_at)` and `(buyer_id,created_at)` order indexes.
- `(shipment_id,occurred_at)` tracking index.
- `(courier_id,status,scheduled_at)` assignment index.
- One active delivery OTP per shipment.
- POD/evidence append-only and hash recorded.
- Delivery attempt number unique per shipment.
- Return/exchange amount/item allocation cannot exceed order item quantity.
- Delivery promise prediction snapshots are append-only by order/version.
- Seal code/QR hash is unique and single-use; scans are append-only and courier/customer scoped.

## 16. API design

All APIs are versioned, authenticated where required, idempotent for mutations and audited for state changes.

| API | Purpose |
|---|---|
| `POST /v1/orders` | Create order after cart validation, shipping/tax calculation and payment initiation. |
| `GET /v1/orders/{id}` | Buyer/seller/admin order detail by authorization. |
| `PATCH /v1/orders/{id}` | Admin/system-safe update for non-financial metadata/status corrections where policy permits. |
| `PATCH /v1/orders/{id}/seller-decision` | Seller accepts/rejects with reason. |
| `POST /v1/shipments/{id}/assign-courier` | Assign/reassign courier. |
| `GET /v1/orders/{id}/tracking` | Tracking timeline and buyer-safe ETA. |
| `POST /v1/shipments/{id}/pickup` | Courier confirms pickup with evidence. |
| `POST /v1/shipments/{id}/seal-scan` | Seller/courier/customer records tamper-evident seal scan by allowed role/state. |
| `POST /v1/shipments/{id}/delivery-attempt` | Courier records failed attempt/reschedule reason. |
| `POST /v1/shipments/{id}/deliver` | Courier submits OTP/POD/GPS/signature. |
| `GET /v1/orders/{id}/delivery-promise` | Buyer/seller/admin retrieves current Smart Delivery Promise, confidence, basis and reason history. |
| `POST /v1/orders/{id}/returns` | Buyer requests return. |
| `POST /v1/orders/{id}/exchanges` | Buyer requests exchange/replacement. |
| `POST /v1/orders/{id}/cancel` | Cancel when policy permits. |

Representative delivery confirmation body:

```json
{
  "deliveryOtp": "123456",
  "gps": { "lat": -1.2864, "lng": 36.8172, "accuracyMeters": 18 },
  "evidenceIds": ["ev_pod_photo_123"],
  "recipientName": "A. Buyer",
  "idempotencyKey": "deliver-shp_123-v1"
}
```

Representative order creation body:

```json
{
  "cartId": "cart_123",
  "deliveryAddressId": "addr_123",
  "shippingMethod": "standard_nairobi",
  "paymentMethod": "mpesa_stk",
  "idempotencyKey": "checkout-cart_123-v1"
}
```

Representative order response:

```json
{
  "orderId": "ord_123",
  "orderNumber": "TM-20260730-000001",
  "status": "payment_processing",
  "escrowStatus": "payment_pending",
  "deliveryCommitment": {
    "promisedFrom": "2026-08-01",
    "promisedTo": "2026-08-03",
    "status": "pending_payment"
  },
  "nextAction": "complete_mpesa_payment"
}
```

Representative courier assignment body:

```json
{
  "shipmentId": "shp_123",
  "strategy": "auto",
  "constraints": {
    "vehicleType": "motorbike",
    "maxPickupMinutes": 120,
    "highValue": false
  },
  "idempotencyKey": "assign-shp_123-v1"
}
```

Representative delivery promise response:

```json
{
  "orderId": "ord_123",
  "window": {
    "from": "2026-08-01T09:00:00+03:00",
    "to": "2026-08-01T12:00:00+03:00"
  },
  "confidence": 96,
  "basisCount": 12487,
  "status": "on_track",
  "factors": ["seller_preparation_history", "courier_performance", "distance", "traffic_pattern"],
  "lastUpdated": "2026-07-30T10:15:00+03:00"
}
```

Representative seal scan body:

```json
{
  "sealCode": "TM-SEAL-8K4P2X",
  "scanContext": "pickup",
  "gps": { "lat": -1.2864, "lng": 36.8172, "accuracyMeters": 18 },
  "evidenceIds": ["ev_seal_photo_123"],
  "idempotencyKey": "seal-scan-shp_123-pickup"
}
```

Validation/error handling:

- `ORDER_STATE_CONFLICT` when a command is invalid for the current state.
- `ESCROW_NOT_LOCKED` when seller/courier fulfillment is attempted before finance confirms escrow.
- `COURIER_NOT_ASSIGNED` when a courier updates a shipment it does not own.
- `POD_INVALID` when OTP/GPS/evidence requirements are incomplete.
- `DELIVERY_COMMITMENT_CONFLICT` when pause/extension/reschedule violates policy.
- `DELIVERY_PROMISE_STALE` when the promise cannot be trusted due to stale inputs.
- `SEAL_REQUIRED` when high-value shipment pickup/delivery lacks required seal evidence.
- `SEAL_MISMATCH` when scanned seal does not match the order/shipment binding.
- `RETURN_WINDOW_EXPIRED` or `EXCHANGE_NOT_ALLOWED` when category/seller policy forbids the action.

## 17. Notifications

| Event | Channels | Content rule |
|---|---|---|
| Order confirmed | Push, email, in-app | Escrow pending/locked status and next step. |
| Seller accepted | Push, in-app | Preparation started and estimated delivery. |
| Courier assigned | Push, SMS, in-app | Courier/company, ETA and safety note. |
| Picked up | Push, in-app | Tracking link and delivery commitment state. |
| Delivery promise at risk | Push, SMS/in-app | New ETA, reason and buyer/seller next action. |
| Out for delivery | Push, SMS, in-app | OTP reminder and reschedule support. |
| Delivered | Push, SMS, email, in-app | Inspection period started and accept/dispute actions. |
| Seal mismatch/broken | Push, in-app, support alert | Guide evidence capture and freeze auto-release path pending review. |
| Inspection started | Push, in-app | Deadline and evidence guidance. |
| Return approved | Push, email, in-app | Pickup/drop-off steps and refund expectations. |
| Refund completed | Push, SMS/email, in-app | Amount/method/status without sensitive details. |

## 18. Security and privacy

- Couriers see only assigned deliveries and minimum buyer contact/address data.
- Buyer/courier direct contact is masked where possible.
- GPS history is access-controlled and retained by policy.
- POD evidence is private, immutable and malware-scanned.
- High-value delivery may require step-up or multi-factor delivery proof.
- Tamper-evident seal codes are stored as hashes where possible; raw codes are never logged.
- Admin route/evidence access is audited.
- Webhooks from courier partners require signature/allow-list/replay checks.

## 19. Testing strategy

| Test type | Coverage |
|---|---|
| Unit | State transitions, assignment scoring, SLA timers, return/exchange rules. |
| Prediction | Smart Delivery Promise confidence, stale input, holiday/weather adjustments and delay-risk notification. |
| Integration | Order creation, escrow lock, seller accept, courier assign, POD, inspection start. |
| GPS | Spoofing, accuracy, geofence, offline queue, impossible movement. |
| Offline | Courier offline pickup/POD queue, conflict, expired assignment, retry. |
| Performance/load | Tracking events, assignment queue, order creation, notifications. |
| Security | IDOR, courier access boundaries, webhook replay, evidence URL leakage. |
| Edge cases | Buyer absent, wrong address, courier failure, damaged package, force majeure, duplicate POD, dispute during delivery, seal mismatch/broken seal. |

Acceptance criteria:

1. Seller cannot receive order before escrow lock.
2. Courier cannot update unassigned shipment.
3. Delivered state requires valid POD path.
4. Inspection starts only after valid delivery.
5. Failed attempts can pause delivery commitment only with valid reason/evidence.
6. Return/refund/exchange outcomes link to finance/dispute decisions.
7. Tracking page never shows private raw logistics data.
8. Smart Delivery Promise shows confidence and basis count and records reason history for changes.
9. High-value tamper-evident shipments cannot complete pickup/delivery without required seal workflow or approved exception.

## 20. Implementation roadmap

| Phase | Outcome |
|---|---|
| 1. Order state contracts | Finalize state machine, events, permissions, timeouts and escrow links. |
| 2. Checkout/order creation | Cart validation, inventory reservation, shipping/tax, order snapshot and seller notification. |
| 3. Seller order tools | Accept/reject, prepare, packing slip, label, ready for pickup. |
| 4. Courier foundation | Courier/company onboarding, coverage, assignment and partner adapter contract. |
| 5. Tracking/POD | Real-time tracking, failed attempts, OTP/POD and inspection start. |
| 6. Returns/exchanges | Return pickup, inspection, exchange inventory and finance linkage. |
| 7. Smart Delivery Promise | Prediction inputs, confidence/basis display, delay-risk alerts and reason history. |
| 8. Tamper-evident delivery | Seal/QR issuance, scan workflow, customer verification and exception evidence path. |
| 9. Analytics/score | Delivery dashboards and Delivery Commitment Score pipeline. |
| 10. AI optimization | Route/courier prediction, delay risk and fraud/collusion signals. |
| 11. Hardening | Load, GPS, security, offline, partner outage and incident drills. |
