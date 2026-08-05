import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { OpenDisputeDto } from './disputes.dto';
@Injectable()
export class DisputesService {
  constructor(private readonly db: DatabaseService) {}
  async open(actor: string, dto: OpenDisputeDto) { return this.db.transaction(async (client) => {
    const order = await client.query<{ id: string; buyer_user_id: string; status: string; escrow_id: string; escrow_state: string }>(`SELECT o.id, o.buyer_user_id, o.status, e.id AS escrow_id, e.state AS escrow_state FROM commerce.orders o JOIN finance.escrow_cases e ON e.order_id = o.id WHERE o.id = $1 FOR UPDATE`, [dto.orderId]);
    const found = order.rows[0]; if (!found) throw new NotFoundException('Order not found'); if (found.buyer_user_id !== actor) throw new ForbiddenException('You cannot dispute this order');
    if (!['in_transit', 'inspection'].includes(found.status) || !['in_transit', 'inspection'].includes(found.escrow_state)) throw new BadRequestException('This order is not eligible for a delivery dispute');
    const dispute = await client.query<{ id: string }>('INSERT INTO support.disputes (order_id, opened_by_user_id, reason_code, description) VALUES ($1, $2, $3, $4) RETURNING id', [found.id, actor, dto.reasonCode, dto.description.trim()]);
    const id = dispute.rows[0]?.id; if (!id) throw new NotFoundException('Unable to open dispute');
    await client.query("UPDATE commerce.orders SET status = 'disputed' WHERE id = $1", [found.id]); await client.query("UPDATE finance.escrow_cases SET state = 'disputed' WHERE id = $1", [found.escrow_id]);
    await this.audit(client, actor, 'dispute.opened', id, { orderId: found.id, reasonCode: dto.reasonCode }); return { data: { disputeId: id, orderStatus: 'disputed', escrowState: 'disputed' } };
  }); }
  private async audit(client: PoolClient, actor: string, event: string, id: string, payload: Record<string, unknown>) { await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [actor, event, 'dispute', id, payload]); await client.query('INSERT INTO audit.outbox_events (event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4)', [event, 'dispute', id, payload]); }
}
