import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { CreateProductDraftDto } from './catalog.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly db: DatabaseService) {}

  getCategories() {
    return {
      data: [
        { slug: 'electronics', name: 'Electronics & Gadgets', icon: '💻' },
        { slug: 'fashion', name: 'Fashion & Apparel', icon: '👕' },
        { slug: 'home', name: 'Home & Office', icon: '🛋️' },
        { slug: 'beauty', name: 'Health & Beauty', icon: '✨' },
        { slug: 'motors', name: 'Vehicles & Parts', icon: '🚗' },
      ]
    };
  }

  async discover(q?: string, category?: string) { 
    let query = `SELECT p.id, p.title, p.description, p.price_minor AS "priceMinor", p.stock_quantity AS "stockQuantity", p.business_id AS "businessId", p.category_slug AS "categorySlug", p.average_rating AS "rating", p.review_count AS "reviewCount", b.trust_score AS "trustScore" FROM catalog.products p JOIN business.businesses b ON p.business_id = b.id WHERE p.status = 'published' AND p.stock_quantity > 0`;
    const params: any[] = [];
    
    if (category) {
      params.push(category);
      query += ` AND p.category_slug = $${params.length}`;
    }
    
    if (q) {
      params.push(`%${q}%`);
      query += ` AND (p.title ILIKE $${params.length} OR p.description ILIKE $${params.length})`;
    }
    
    query += ` ORDER BY p.created_at DESC LIMIT 48`;
    const result = await this.db.query(query, params);
    return { data: result.rows }; 
  }
  async getMyProducts(actor: string) {
    const result = await this.db.query(`SELECT p.id, p.title, p.description, p.price_minor AS "priceMinor", p.stock_quantity AS "stockQuantity", p.status, p.business_id AS "businessId", p.average_rating AS "rating", p.review_count AS "reviewCount" FROM catalog.products p JOIN business.businesses b ON b.id = p.business_id WHERE b.primary_owner_user_id = $1 ORDER BY p.created_at DESC`, [actor]);
    return { data: result.rows };
  }
  async createDraft(actor: string, dto: CreateProductDraftDto) {
    const result = await this.db.query('SELECT id, current_trust_level FROM business.businesses WHERE id = $1 AND primary_owner_user_id = $2 AND status = $3', [dto.businessId, actor, 'approved']);
    if (!result.rowCount) throw new ForbiddenException('You must have an approved business to create products');
    const created = await this.db.query<{ id: string }>('INSERT INTO catalog.products (business_id, title, description, category_slug, price_minor, stock_quantity) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id', [dto.businessId, dto.title, dto.description, dto.categorySlug, dto.priceMinor, dto.stockQuantity]);
    return { data: { id: created.rows[0].id } };
  }
  async publish(actor: string, productId: string) { return this.db.transaction(async (client) => {
    const result = await client.query<{ id: string; business_id: string; current_trust_level: number; status: string }>(`SELECT p.id, p.business_id, b.current_trust_level, b.status FROM catalog.products p JOIN business.businesses b ON b.id = p.business_id WHERE p.id = $1 AND b.primary_owner_user_id = $2 FOR UPDATE`, [productId, actor]);
    const product = result.rows[0]; if (!product) throw new NotFoundException('Product not found');
    if (product.current_trust_level < 3 || product.status !== 'approved') throw new ForbiddenException('Publishing requires an approved Level 3 business');
    await client.query("UPDATE catalog.products SET status = 'published', published_at = now(), version = version + 1 WHERE id = $1", [product.id]);
    await this.audit(client, actor, 'product.published', product.id, { businessId: product.business_id }); return { data: { id: product.id, status: 'published' } };
  }); }
  private async assertOwner(client: PoolClient, actor: string, businessId: string) { const result = await client.query('SELECT 1 FROM business.businesses WHERE id = $1 AND primary_owner_user_id = $2', [businessId, actor]); if (!result.rowCount) throw new ForbiddenException('You cannot manage this business'); }
  private async audit(client: PoolClient, actor: string, event: string, id: string, payload: Record<string, unknown>) { await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [actor, event, 'product', id, payload]); await client.query('INSERT INTO audit.outbox_events (event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4)', [event, 'product', id, payload]); }
}
