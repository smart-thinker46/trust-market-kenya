CREATE TABLE catalog.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES catalog.products(id),
  reviewer_user_id uuid NOT NULL REFERENCES iam.users(id),
  order_id uuid NOT NULL REFERENCES commerce.orders(id),
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(product_id, reviewer_user_id, order_id)
);

ALTER TABLE catalog.products ADD COLUMN average_rating numeric(3,2) NOT NULL DEFAULT 0.00;
ALTER TABLE catalog.products ADD COLUMN review_count integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION catalog.update_product_rating() RETURNS TRIGGER AS $$
BEGIN
  UPDATE catalog.products
  SET average_rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM catalog.product_reviews WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)), 0.00),
      review_count = (SELECT COUNT(*) FROM catalog.product_reviews WHERE product_id = COALESCE(NEW.product_id, OLD.product_id))
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_rating
AFTER INSERT OR UPDATE OR DELETE ON catalog.product_reviews
FOR EACH ROW EXECUTE FUNCTION catalog.update_product_rating();
