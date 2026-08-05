ALTER TABLE business.businesses 
ADD COLUMN trust_score integer NOT NULL DEFAULT 50 CHECK (trust_score BETWEEN 0 AND 100),
ADD COLUMN trust_score_breakdown jsonb;
