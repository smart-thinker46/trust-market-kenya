import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { CreateCheckoutDto } from './orders.dto';

type Product = { id: string; business_id: string; title: string; price_minor: string; stock_quantity: number; status: string };

@Injectable()
export class OrdersService {
  constructor(private readonly db: DatabaseService) {}
  async listForBuyer(actor: string) { const result = await this.db.query(`SELECT o.id, o.status, o.total_minor AS "totalMinor", o.currency, o.created_at AS "createdAt", (SELECT json_agg(json_build_object('id', oi.id, 'productId', oi.product_id, 'title', oi.title_snapshot, 'unitPriceMinor', oi.unit_price_minor, 'quantity', oi.quantity)) FROM commerce.order_items oi WHERE oi.order_id = o.id) AS items FROM commerce.orders o WHERE o.buyer_user_id = $1 ORDER BY o.created_at DESC`, [actor]); return { data: result.rows }; }
  async createCheckout(actor: string, dto: CreateCheckoutDto) { return this.db.transaction(async (client) => {
    await this.ensureDevUser(client, actor);
    const existing = await client.query('SELECT id, status, total_minor AS "totalMinor" FROM commerce.orders WHERE buyer_user_id = $1 AND idempotency_key = $2', [actor, dto.idempotencyKey]);
    if (existing.rowCount) return { data: existing.rows[0], idempotent: true };
    const products = await this.lockProducts(client, dto.items.map((item) => item.productId));
    const sellerId = products[0]?.business_id;
    if (!sellerId || products.some((product) => product.business_id !== sellerId)) throw new BadRequestException('Phase 1 checkout supports items from one verified seller');
    const requested = new Map(dto.items.map((item) => [item.productId, item.quantity]));
    let total = 0;
    for (const product of products) { const quantity = requested.get(product.id); if (!quantity || product.status !== 'published' || product.stock_quantity < quantity) throw new BadRequestException('One or more products are unavailable'); total += Number(product.price_minor) * quantity; }
    const order = await client.query<{ id: string; status: string; total_minor: string }>('INSERT INTO commerce.orders (buyer_user_id, seller_business_id, idempotency_key, total_minor) VALUES ($1, $2, $3, $4) RETURNING id, status, total_minor', [actor, sellerId, dto.idempotencyKey, total]);
    const created = order.rows[0]; if (!created) throw new NotFoundException('Unable to create order');
    for (const product of products) { const quantity = requested.get(product.id)!; await client.query('INSERT INTO commerce.order_items (order_id, product_id, seller_business_id, title_snapshot, unit_price_minor, quantity, line_total_minor) VALUES ($1, $2, $3, $4, $5, $6, $7)', [created.id, product.id, sellerId, product.title, product.price_minor, quantity, Number(product.price_minor) * quantity]); await client.query('UPDATE catalog.products SET stock_quantity = stock_quantity - $2, version = version + 1 WHERE id = $1', [product.id, quantity]); }
    const escrow = await client.query<{ id: string }>("INSERT INTO finance.escrow_cases (order_id, state, held_minor) VALUES ($1, 'pending', 0) RETURNING id", [created.id]);
    await this.audit(client, actor, 'order.created', 'order', created.id, { escrowCaseId: escrow.rows[0]?.id, totalMinor: total });
    return { data: { id: created.id, status: created.status, totalMinor: total, paymentState: 'payment_pending' }, idempotent: false };
  }); }
  async confirmDelivery(actor: string, orderId: string) { return this.db.transaction(async (client) => {
    const orderQuery = await client.query<{ id: string; status: string; total_minor: string; seller_business_id: string }>(
      'SELECT id, status, total_minor, seller_business_id FROM commerce.orders WHERE id = $1 AND buyer_user_id = $2 FOR UPDATE',
      [orderId, actor]
    );
    const order = orderQuery.rows[0];
    if (!order) throw new NotFoundException('Order not found or access denied');
    if (order.status === 'released') throw new BadRequestException('Order is already released');

    const escrowQuery = await client.query<{ id: string; held_minor: string }>('SELECT id, held_minor FROM finance.escrow_cases WHERE order_id = $1 FOR UPDATE', [orderId]);
    const escrow = escrowQuery.rows[0];
    if (!escrow) throw new NotFoundException('Escrow case not found');

    const total = Number(order.total_minor);
    const commission = Math.floor(total * 0.05); // 5% marketplace commission
    const escrowFee = Math.floor(total * 0.015); // 1.5% escrow fee
    const sellerCut = total - commission - escrowFee;

    const journal = await client.query<{ id: string }>(`INSERT INTO finance.ledger_journals (escrow_case_id, idempotency_key, journal_type, created_by_user_id)
      VALUES ($1, $2, 'escrow_released', $3) RETURNING id`, [escrow.id, `release-${orderId}`, actor]);
    const journalId = journal.rows[0]?.id;

    await client.query(`INSERT INTO finance.ledger_lines (journal_id, account_code, debit_minor, credit_minor) VALUES
      ($1, 'liability.customer_escrow', $2, 0),
      ($1, 'liability.seller_payout_payable', 0, $3),
      ($1, 'revenue.commission', 0, $4),
      ($1, 'revenue.escrow_fee', 0, $5)`,
      [journalId, total, sellerCut, commission, escrowFee]
    );

    await client.query('INSERT INTO finance.payout_entitlements (order_id, business_id, amount_minor) VALUES ($1, $2, $3)', [orderId, order.seller_business_id, sellerCut]);

    await client.query("UPDATE commerce.orders SET status = 'released' WHERE id = $1", [orderId]);
    await client.query("UPDATE finance.escrow_cases SET state = 'released', held_minor = 0 WHERE id = $1", [escrow.id]);
    await this.audit(client, actor, 'order.delivered', 'order', orderId, {});
    await this.audit(client, actor, 'escrow.released', 'escrow_case', orderId, { journalId, sellerCut, commission, escrowFee });
    return { data: { success: true } };
  }); }
  private async lockProducts(client: PoolClient, ids: string[]) { const unique = [...new Set(ids)]; if (unique.length !== ids.length) throw new BadRequestException('Duplicate products are not allowed'); const result = await client.query<Product>('SELECT id, business_id, title, price_minor, stock_quantity, status FROM catalog.products WHERE id = ANY($1::uuid[]) FOR UPDATE', [unique]); if (result.rows.length !== unique.length) throw new NotFoundException('Product not found'); return result.rows; }
  private async ensureDevUser(client: PoolClient, actor: string) { await client.query("INSERT INTO iam.users (id, email, status, phone_verified_at) VALUES ($1, concat($1::text, '@dev.local'), 'active', now()) ON CONFLICT (id) DO NOTHING", [actor]); }
  private async audit(client: PoolClient, actor: string, event: string, type: string, id: string, payload: Record<string, unknown>) { await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [actor, event, type, id, payload]); await client.query('INSERT INTO audit.outbox_events (event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4)', [event, type, id, payload]); }
}
