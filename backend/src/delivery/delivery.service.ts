import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { ShipmentUpdateDto } from './delivery.dto';
@Injectable()
export class DeliveryService {
  constructor(private readonly db: DatabaseService) {}
  async recordStatus(actor: string, orderId: string, dto: ShipmentUpdateDto) { return this.db.transaction(async (client) => {
    await this.ensureDevUser(client, actor);
    const order = await client.query<{ id: string; status: string; escrow_id: string; escrow_state: string }>(`SELECT o.id, o.status, e.id AS escrow_id, e.state AS escrow_state FROM commerce.orders o JOIN finance.escrow_cases e ON e.order_id = o.id WHERE o.id = $1 FOR UPDATE`, [orderId]);
    const found = order.rows[0]; if (!found) throw new NotFoundException('Order not found');
    if (!['confirmed', 'in_transit'].includes(found.status) || !['locked', 'in_transit'].includes(found.escrow_state)) throw new BadRequestException('Order is not ready for this delivery update');
    const shipment = await client.query<{ id: string }>(`INSERT INTO commerce.shipments (order_id, status, courier_reference, delivered_at)
      VALUES ($1, $2, $3, CASE WHEN $2 = 'delivered' THEN now() END)
      ON CONFLICT (order_id) DO UPDATE SET status = EXCLUDED.status, courier_reference = EXCLUDED.courier_reference, delivered_at = CASE WHEN EXCLUDED.status = 'delivered' THEN now() ELSE commerce.shipments.delivered_at END
      RETURNING id`, [found.id, dto.status, dto.courierReference]);
    const shipmentId = shipment.rows[0]?.id; if (!shipmentId) throw new NotFoundException('Unable to update shipment');
    const isDelivered = dto.status === 'delivered';
    await client.query('INSERT INTO commerce.delivery_events (shipment_id, event_type, actor_user_id, source, payload) VALUES ($1, $2, $3, $4, $5)', [shipmentId, dto.status === 'prepared' ? 'prepared' : dto.status, actor, 'courier', { courierReference: dto.courierReference }]);
    await client.query('UPDATE commerce.orders SET status = $2 WHERE id = $1', [found.id, isDelivered ? 'inspection' : 'in_transit']);
    await client.query('UPDATE finance.escrow_cases SET state = $2 WHERE id = $1', [found.escrow_id, isDelivered ? 'inspection' : 'in_transit']);
    await this.audit(client, actor, isDelivered ? 'order.delivered' : 'shipment.updated', found.id, { shipmentId, status: dto.status });
    return { data: { orderId: found.id, shipmentId, orderStatus: isDelivered ? 'inspection' : 'in_transit', escrowState: isDelivered ? 'inspection' : 'in_transit' } };
  }); }
  private async ensureDevUser(client: PoolClient, actor: string) { await client.query("INSERT INTO iam.users (id, email, status) VALUES ($1, concat($1::text, '@dev.local'), 'active') ON CONFLICT (id) DO NOTHING", [actor]); }
  private async audit(client: PoolClient, actor: string, event: string, id: string, payload: Record<string, unknown>) { await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [actor, event, 'order', id, payload]); await client.query('INSERT INTO audit.outbox_events (event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4)', [event, 'order', id, payload]); }
}
