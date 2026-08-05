ALTER TABLE catalog.products ADD COLUMN category_slug text NOT NULL DEFAULT 'electronics';
CREATE INDEX products_category_idx ON catalog.products (category_slug, status) WHERE status = 'published';
CREATE INDEX products_search_idx ON catalog.products USING gin (to_tsvector('english', title || ' ' || description));
