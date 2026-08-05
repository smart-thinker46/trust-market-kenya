import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { ConfirmDevelopmentPaymentDto, ResolveDisputeDto, SettlePayoutDto } from './finance.dto';

@Injectable()
export class FinanceService {
  constructor(private readonly db: DatabaseService) {}
  async confirmDevelopmentPayment(actor: string, dto: ConfirmDevelopmentPaymentDto) { return this.db.transaction(async (client) => {
    const order = await client.query<{ id: string; buyer_user_id: string; total_minor: string; status: string; escrow_id: string; escrow_state: string }>(`SELECT o.id, o.buyer_user_id, o.total_minor, o.status, e.id AS escrow_id, e.state AS escrow_state
      FROM commerce.orders o JOIN finance.escrow_cases e ON e.order_id = o.id WHERE o.id = $1 FOR UPDATE`, [dto.orderId]);
    const found = order.rows[0]; if (!found) throw new NotFoundException('Order not found');
    if (found.buyer_user_id !== actor) throw new ForbiddenException('You cannot pay for this order');
    const prior = await client.query('SELECT id FROM finance.ledger_journals WHERE idempotency_key = $1', [dto.idempotencyKey]);
    if (prior.rowCount) return { data: { orderId: found.id, escrowState: found.escrow_state }, idempotent: true };
    if (found.status !== 'payment_pending' || found.escrow_state !== 'pending') throw new BadRequestException('Order cannot accept a payment');
    const attempt = await client.query<{ id: string }>(`INSERT INTO finance.payment_attempts (order_id, provider, provider_reference, status, amount_minor)
      VALUES ($1, 'development', $2, 'succeeded', $3) RETURNING id`, [found.id, `development-${dto.idempotencyKey}`, found.total_minor]);
    const journal = await client.query<{ id: string }>(`INSERT INTO finance.ledger_journals (escrow_case_id, idempotency_key, journal_type, created_by_user_id)
      VALUES ($1, $2, 'escrow_held', $3) RETURNING id`, [found.escrow_id, dto.idempotencyKey, actor]);
    const journalId = journal.rows[0]?.id; if (!journalId) throw new NotFoundException('Unable to create ledger journal');
    await client.query(`INSERT INTO finance.ledger_lines (journal_id, account_code, debit_minor, credit_minor) VALUES
      ($1, 'asset.provider_clearing', $2, 0), ($1, 'liability.customer_escrow', 0, $2)`, [journalId, found.total_minor]);
    await client.query("UPDATE finance.escrow_cases SET state = 'locked', held_minor = $2 WHERE id = $1", [found.escrow_id, found.total_minor]);
    await client.query("UPDATE commerce.orders SET status = 'confirmed' WHERE id = $1", [found.id]);
    await this.audit(client, actor, 'escrow.held', found.escrow_id, { orderId: found.id, amountMinor: found.total_minor, paymentAttemptId: attempt.rows[0]?.id, journalId });
    return { data: { orderId: found.id, escrowState: 'locked', heldMinor: Number(found.total_minor) }, idempotent: false };
  }); }
  async resolveDispute(actor: string, dto: ResolveDisputeDto) { return this.db.transaction(async (client) => {
    await this.ensureDevUser(client, actor);
    const dispute = await client.query<{ id: string; order_id: string; status: string; escrow_id: string; escrow_state: string; total_minor: string; seller_business_id: string }>(`SELECT d.id, d.order_id, d.status, e.id AS escrow_id, e.state AS escrow_state, o.total_minor, o.seller_business_id
      FROM support.disputes d JOIN commerce.orders o ON o.id = d.order_id JOIN finance.escrow_cases e ON e.order_id = o.id WHERE d.id = $1 FOR UPDATE`, [dto.disputeId]);
    const found = dispute.rows[0]; if (!found) throw new NotFoundException('Dispute not found'); if (!['open', 'under_review'].includes(found.status) || found.escrow_state !== 'disputed') throw new BadRequestException('Dispute is not eligible for resolution');
    const prior = await client.query('SELECT id FROM finance.ledger_journals WHERE idempotency_key = $1', [dto.idempotencyKey]); if (prior.rowCount) return { data: { disputeId: found.id, outcome: dto.outcome }, idempotent: true };
    const journalType = dto.outcome === 'refund' ? 'refund' : 'escrow_released';
    const journal = await client.query<{ id: string }>('INSERT INTO finance.ledger_journals (escrow_case_id, idempotency_key, journal_type, created_by_user_id) VALUES ($1, $2, $3, $4) RETURNING id', [found.escrow_id, dto.idempotencyKey, journalType, actor]);
    const journalId = journal.rows[0]?.id; if (!journalId) throw new NotFoundException('Unable to create resolution journal');
    const destination = dto.outcome === 'refund' ? 'asset.provider_clearing' : 'liability.seller_payout_payable';
    await client.query("INSERT INTO finance.ledger_lines (journal_id, account_code, debit_minor, credit_minor) VALUES ($1, 'liability.customer_escrow', $2, 0), ($1, $3, 0, $2)", [journalId, found.total_minor, destination]);
    if (dto.outcome === 'release') await client.query("INSERT INTO finance.payout_entitlements (order_id, business_id, amount_minor) VALUES ($1, $2, $3)", [found.order_id, found.seller_business_id, found.total_minor]);
    await client.query('UPDATE support.disputes SET status = $2, resolved_at = now(), resolution_note = $3 WHERE id = $1', [found.id, dto.outcome === 'refund' ? 'resolved_refund' : 'resolved_release', dto.decisionNote.trim()]);
    await client.query('UPDATE commerce.orders SET status = $2 WHERE id = $1', [found.order_id, dto.outcome === 'refund' ? 'refunded' : 'released']);
    await client.query('UPDATE finance.escrow_cases SET state = $2, held_minor = 0 WHERE id = $1', [found.escrow_id, dto.outcome === 'refund' ? 'refunded' : 'released']);
    await this.audit(client, actor, dto.outcome === 'refund' ? 'escrow.refunded' : 'escrow.released', found.escrow_id, { disputeId: found.id, orderId: found.order_id, journalId, decisionNote: dto.decisionNote.trim() });
    return { data: { disputeId: found.id, outcome: dto.outcome, journalId }, idempotent: false };
  }); }
  async settlePayout(actor: string, dto: SettlePayoutDto) { return this.db.transaction(async (client) => {
    await this.ensureDevUser(client, actor);
    const payout = await client.query<{ id: string; amount_minor: string; status: string }>('SELECT id, amount_minor, status FROM finance.payout_entitlements WHERE id = $1 FOR UPDATE', [dto.payoutEntitlementId]);
    const found = payout.rows[0]; if (!found) throw new NotFoundException('Payout entitlement not found');
    const prior = await client.query('SELECT id FROM finance.ledger_journals WHERE idempotency_key = $1', [dto.idempotencyKey]); if (prior.rowCount) return { data: { payoutEntitlementId: found.id, status: found.status }, idempotent: true };
    if (found.status !== 'payable') throw new BadRequestException('Payout is not payable');
    const journal = await client.query<{ id: string }>("INSERT INTO finance.ledger_journals (idempotency_key, journal_type, created_by_user_id) VALUES ($1, 'payout', $2) RETURNING id", [dto.idempotencyKey, actor]);
    const journalId = journal.rows[0]?.id; if (!journalId) throw new NotFoundException('Unable to create payout journal');
    await client.query("INSERT INTO finance.ledger_lines (journal_id, account_code, debit_minor, credit_minor) VALUES ($1, 'liability.seller_payout_payable', $2, 0), ($1, 'asset.provider_clearing', 0, $2)", [journalId, found.amount_minor]);
    await client.query("UPDATE finance.payout_entitlements SET status = 'settled', settled_at = now() WHERE id = $1", [found.id]);
    await this.audit(client, actor, 'payout.settled', found.id, { journalId, amountMinor: found.amount_minor }); return { data: { payoutEntitlementId: found.id, status: 'settled', journalId }, idempotent: false };
  }); }

  async processPayouts(actor: string) {
    return this.db.transaction(async (client) => {
      await this.ensureDevUser(client, actor);
      
      const payableQuery = await client.query<{ business_id: string; total_amount: string; entitlement_ids: string[] }>(`
        SELECT business_id, sum(amount_minor) as total_amount, array_agg(id) as entitlement_ids
        FROM finance.payout_entitlements 
        WHERE status = 'payable' 
        GROUP BY business_id
      `);
      
      const batches = payableQuery.rows;
      if (batches.length === 0) return { data: { success: true, processedBatches: 0 } };

      const batchId = randomUUID(); // Correlation id for this payout processing run

      for (const batch of batches) {
        // Create payout
        const payoutInsert = await client.query<{ id: string }>(`
          INSERT INTO finance.payouts (business_id, total_amount_minor, status, provider_reference) 
          VALUES ($1, $2, 'settled', $3) RETURNING id
        `, [batch.business_id, batch.total_amount, `MOCK-B2C-${Date.now()}`]);
        const payoutId = payoutInsert.rows[0]?.id;

        // Create journal
        const journal = await client.query<{ id: string }>(`
          INSERT INTO finance.ledger_journals (idempotency_key, journal_type, created_by_user_id) 
          VALUES ($1, 'payout', $2) RETURNING id
        `, [`payout-${payoutId}`, actor]);
        const journalId = journal.rows[0]?.id;

        // Post ledger lines
        await client.query(`
          INSERT INTO finance.ledger_lines (journal_id, account_code, debit_minor, credit_minor) 
          VALUES ($1, 'liability.seller_payout_payable', $2, 0), ($1, 'asset.provider_clearing', 0, $2)
        `, [journalId, batch.total_amount]);

        // Link payout to journal
        await client.query("UPDATE finance.payouts SET journal_id = $1, settled_at = now() WHERE id = $2", [journalId, payoutId]);

        // Mark entitlements as settled
        await client.query(`
          UPDATE finance.payout_entitlements 
          SET status = 'settled', settled_at = now(), payout_id = $1 
          WHERE id = ANY($2::uuid[])
        `, [payoutId, batch.entitlement_ids]);

        await this.audit(client, actor, 'payout.settled', payoutId!, { journalId, amountMinor: batch.total_amount, businessId: batch.business_id });
      }

      return { data: { success: true, processedBatches: batches.length } };
    });
  }

  async getSellerBalance(actor: string) {
    const businessQuery = await this.db.query<{ id: string }>('SELECT id FROM business.businesses WHERE primary_owner_user_id = $1 LIMIT 1', [actor]);
    const business = businessQuery.rows[0];
    if (!business) {
      return { data: { eligibleMinor: 0, pendingMinor: 0, settledMinor: 0 } };
    }
    const businessId = business.id;
    
    const eligibleRes = await this.db.query<{ sum: string }>('SELECT COALESCE(SUM(amount_minor), 0) as sum FROM finance.payout_entitlements WHERE business_id = $1 AND status = $2', [businessId, 'payable']);
    const settledRes = await this.db.query<{ sum: string }>('SELECT COALESCE(SUM(amount_minor), 0) as sum FROM finance.payout_entitlements WHERE business_id = $1 AND status = $2', [businessId, 'settled']);
    const pendingRes = await this.db.query<{ sum: string }>(`
      SELECT COALESCE(SUM(e.held_minor), 0) as sum 
      FROM finance.escrow_cases e 
      JOIN commerce.orders o ON o.id = e.order_id 
      WHERE o.seller_business_id = $1 AND e.state IN ('locked', 'disputed')
    `, [businessId]);

    return {
      data: {
        businessId,
        eligibleMinor: Number(eligibleRes.rows[0].sum),
        pendingMinor: Number(pendingRes.rows[0].sum),
        settledMinor: Number(settledRes.rows[0].sum)
      }
    };
  }
  private async ensureDevUser(client: PoolClient, actor: string) { await client.query("INSERT INTO iam.users (id, email, status) VALUES ($1, concat($1::text, '@dev.local'), 'active') ON CONFLICT (id) DO NOTHING", [actor]); }
  private async audit(client: PoolClient, actor: string, event: string, id: string, payload: Record<string, unknown>) { await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [actor, event, 'escrow_case', id, payload]); await client.query('INSERT INTO audit.outbox_events (event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4)', [event, 'escrow_case', id, payload]); }
}
