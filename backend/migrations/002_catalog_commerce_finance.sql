CREATE SCHEMA IF NOT EXISTS catalog;
CREATE SCHEMA IF NOT EXISTS commerce;
CREATE SCHEMA IF NOT EXISTS finance;

CREATE TABLE catalog.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES business.businesses(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 180),
  description text NOT NULL CHECK (char_length(description) BETWEEN 20 AND 5000),
  price_minor bigint NOT NULL CHECK (price_minor > 0),
  currency char(3) NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  stock_quantity integer NOT NULL CHECK (stock_quantity >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_moderation', 'published', 'archived', 'rejected')),
  published_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_business_status_idx ON catalog.products (business_id, status, updated_at DESC);
CREATE INDEX products_discovery_idx ON catalog.products (status, created_at DESC) WHERE status = 'published';
CREATE TRIGGER products_touch_updated_at BEFORE UPDATE ON catalog.products FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();

CREATE TABLE commerce.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_user_id uuid NOT NULL REFERENCES iam.users(id),
  seller_business_id uuid NOT NULL REFERENCES business.businesses(id),
  idempotency_key uuid NOT NULL,
  status text NOT NULL DEFAULT 'payment_pending' CHECK (status IN ('payment_pending', 'payment_processing', 'confirmed', 'cancelled', 'in_transit', 'inspection', 'disputed', 'refunded', 'released')),
  currency char(3) NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  total_minor bigint NOT NULL CHECK (total_minor > 0),
  delivery_promise_start_at timestamptz,
  delivery_promise_end_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (buyer_user_id, idempotency_key)
);
CREATE INDEX orders_buyer_created_idx ON commerce.orders (buyer_user_id, created_at DESC);
CREATE INDEX orders_seller_status_idx ON commerce.orders (seller_business_id, status, created_at DESC);
CREATE TRIGGER orders_touch_updated_at BEFORE UPDATE ON commerce.orders FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();

CREATE TABLE commerce.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
  product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
  seller_business_id uuid NOT NULL REFERENCES business.businesses(id),
  title_snapshot text NOT NULL,
  unit_price_minor bigint NOT NULL CHECK (unit_price_minor > 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total_minor bigint NOT NULL CHECK (line_total_minor > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_items_order_idx ON commerce.order_items (order_id);

CREATE TABLE finance.escrow_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES commerce.orders(id) ON DELETE RESTRICT,
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'processing', 'funded', 'locked', 'waiting_shipment', 'in_transit', 'inspection', 'accepted', 'disputed', 'refund_pending', 'refunded', 'released', 'cancelled', 'expired')),
  held_minor bigint NOT NULL DEFAULT 0 CHECK (held_minor >= 0),
  currency char(3) NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER escrow_cases_touch_updated_at BEFORE UPDATE ON finance.escrow_cases FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();

CREATE TABLE finance.ledger_journals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_case_id uuid REFERENCES finance.escrow_cases(id) ON DELETE RESTRICT,
  idempotency_key uuid NOT NULL UNIQUE,
  journal_type text NOT NULL CHECK (journal_type IN ('payment_received', 'escrow_held', 'escrow_released', 'refund', 'fee', 'payout', 'adjustment')),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_by_user_id uuid REFERENCES iam.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE finance.ledger_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_id uuid NOT NULL REFERENCES finance.ledger_journals(id) ON DELETE RESTRICT,
  account_code text NOT NULL,
  debit_minor bigint NOT NULL DEFAULT 0 CHECK (debit_minor >= 0),
  credit_minor bigint NOT NULL DEFAULT 0 CHECK (credit_minor >= 0),
  currency char(3) NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((debit_minor = 0) <> (credit_minor = 0))
);
CREATE INDEX ledger_lines_journal_idx ON finance.ledger_lines (journal_id);

CREATE TRIGGER ledger_journals_append_only BEFORE UPDATE OR DELETE ON finance.ledger_journals FOR EACH ROW EXECUTE FUNCTION audit.prevent_mutation();
CREATE TRIGGER ledger_lines_append_only BEFORE UPDATE OR DELETE ON finance.ledger_lines FOR EACH ROW EXECUTE FUNCTION audit.prevent_mutation();
