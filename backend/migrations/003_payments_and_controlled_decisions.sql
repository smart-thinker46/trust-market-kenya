CREATE TABLE finance.payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
  provider text NOT NULL,
  provider_reference text UNIQUE,
  status text NOT NULL CHECK (status IN ('created', 'pending', 'succeeded', 'failed', 'reversed')),
  amount_minor bigint NOT NULL CHECK (amount_minor > 0),
  currency char(3) NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payment_attempts_order_idx ON finance.payment_attempts (order_id, created_at DESC);
CREATE TRIGGER payment_attempts_touch_updated_at BEFORE UPDATE ON finance.payment_attempts FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();

CREATE TABLE finance.provider_callback_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  provider_event_id text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  signature_verified_at timestamptz,
  processed_at timestamptz,
  payload jsonb NOT NULL,
  UNIQUE (provider, provider_event_id)
);

CREATE OR REPLACE FUNCTION finance.assert_journal_balanced() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE debit_total bigint; credit_total bigint;
BEGIN
  SELECT COALESCE(SUM(debit_minor), 0), COALESCE(SUM(credit_minor), 0) INTO debit_total, credit_total FROM finance.ledger_lines WHERE journal_id = NEW.journal_id;
  IF debit_total <> credit_total THEN RAISE EXCEPTION 'journal % is not balanced', NEW.journal_id; END IF;
  RETURN NULL;
END; $$;
CREATE CONSTRAINT TRIGGER ledger_journal_balanced
AFTER INSERT OR UPDATE ON finance.ledger_lines DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION finance.assert_journal_balanced();
