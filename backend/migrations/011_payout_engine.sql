CREATE TABLE finance.payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES business.businesses(id),
  total_amount_minor bigint NOT NULL CHECK (total_amount_minor > 0),
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'settled', 'failed')),
  provider_reference text,
  journal_id uuid REFERENCES finance.ledger_journals(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);

ALTER TABLE finance.payout_entitlements ADD COLUMN payout_id uuid REFERENCES finance.payouts(id);
