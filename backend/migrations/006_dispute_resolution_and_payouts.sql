CREATE TABLE finance.payout_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES commerce.orders(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES business.businesses(id) ON DELETE RESTRICT,
  amount_minor bigint NOT NULL CHECK (amount_minor > 0),
  currency char(3) NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  status text NOT NULL DEFAULT 'payable' CHECK (status IN ('payable', 'processing', 'settled', 'blocked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);
CREATE INDEX payout_entitlements_status_idx ON finance.payout_entitlements (status, created_at) WHERE status IN ('payable', 'processing');
