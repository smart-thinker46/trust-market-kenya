CREATE SCHEMA IF NOT EXISTS support;

CREATE TABLE commerce.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES commerce.orders(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'preparing' CHECK (status IN ('preparing', 'in_transit', 'delivered', 'delivery_failed', 'returned')),
  courier_reference text,
  tamper_seal_code_hash text,
  delivered_at timestamptz,
  proof_of_delivery_object_key text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER shipments_touch_updated_at BEFORE UPDATE ON commerce.shipments FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();

CREATE TABLE commerce.delivery_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES commerce.shipments(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN ('prepared', 'courier_handoff', 'in_transit', 'delivered', 'failed_attempt', 'rescheduled')),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  actor_user_id uuid REFERENCES iam.users(id),
  source text NOT NULL CHECK (source IN ('seller', 'courier', 'system', 'buyer')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX delivery_events_shipment_idx ON commerce.delivery_events (shipment_id, occurred_at);

CREATE TABLE support.disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
  opened_by_user_id uuid NOT NULL REFERENCES iam.users(id),
  reason_code text NOT NULL CHECK (reason_code IN ('not_received', 'not_as_described', 'damaged', 'counterfeit', 'tampered', 'other')),
  description text NOT NULL CHECK (char_length(description) BETWEEN 10 AND 2000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved_refund', 'resolved_release', 'rejected', 'appealed')),
  opened_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  resolution_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_open_dispute_per_order ON support.disputes (order_id) WHERE status IN ('open', 'under_review', 'appealed');
CREATE TRIGGER disputes_touch_updated_at BEFORE UPDATE ON support.disputes FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();
