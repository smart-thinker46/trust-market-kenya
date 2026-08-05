CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS iam;
CREATE SCHEMA IF NOT EXISTS business;
CREATE SCHEMA IF NOT EXISTS audit;

CREATE TABLE iam.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_e164 text UNIQUE,
  email text UNIQUE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'restricted', 'suspended')),
  phone_verified_at timestamptz,
  email_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (phone_e164 IS NOT NULL OR email IS NOT NULL)
);

CREATE TABLE business.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_owner_user_id uuid NOT NULL REFERENCES iam.users(id),
  legal_name text,
  trading_name text,
  category text,
  approximate_area text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'approved', 'restricted', 'suspended', 'rejected')),
  current_trust_level smallint NOT NULL DEFAULT 1 CHECK (current_trust_level BETWEEN 0 AND 5),
  identity_consent_at timestamptz,
  location_consent_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX businesses_owner_status_idx ON business.businesses (primary_owner_user_id, status);

CREATE TABLE business.verification_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES business.businesses(id) ON DELETE RESTRICT,
  level smallint NOT NULL CHECK (level BETWEEN 2 AND 4),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'info_requested', 'approved', 'rejected', 'expired')),
  submitted_at timestamptz,
  decision_at timestamptz,
  decision_reason_code text,
  policy_version text NOT NULL DEFAULT 'v1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_active_application_per_business ON business.verification_applications (business_id) WHERE status IN ('draft', 'submitted', 'under_review', 'info_requested');

CREATE TABLE audit.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  actor_user_id uuid REFERENCES iam.users(id),
  event_type text NOT NULL,
  aggregate_type text NOT NULL,
  aggregate_id uuid NOT NULL,
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX audit_events_aggregate_idx ON audit.audit_events (aggregate_type, aggregate_id, occurred_at DESC);

CREATE TABLE audit.outbox_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  event_type text NOT NULL,
  aggregate_type text NOT NULL,
  aggregate_id uuid NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  published_at timestamptz
);
CREATE INDEX outbox_unpublished_idx ON audit.outbox_events (occurred_at) WHERE published_at IS NULL;

CREATE OR REPLACE FUNCTION business.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER businesses_touch_updated_at BEFORE UPDATE ON business.businesses FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();
CREATE TRIGGER applications_touch_updated_at BEFORE UPDATE ON business.verification_applications FOR EACH ROW EXECUTE FUNCTION business.touch_updated_at();

CREATE OR REPLACE FUNCTION audit.prevent_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'append-only relation cannot be modified'; END; $$;
CREATE TRIGGER audit_events_append_only BEFORE UPDATE OR DELETE ON audit.audit_events FOR EACH ROW EXECUTE FUNCTION audit.prevent_mutation();
