import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class TrustService {
  constructor(private readonly db: DatabaseService) {}

  async recalculateTrustScore(businessId: string) {
    return this.db.transaction(async (client) => {
      // 1. Get the business base info
      const bRes = await client.query('SELECT id, primary_owner_user_id, current_trust_level FROM business.businesses WHERE id = $1 FOR UPDATE', [businessId]);
      if (!bRes.rowCount) throw new NotFoundException('Business not found');
      const business = bRes.rows[0];

      let score = 50;
      const breakdown: Record<string, number> = { base: 50 };

      // 2. Verification Depth (Level 2: +10, Level 3: +20)
      let verificationPoints = 0;
      if (business.current_trust_level === 2) verificationPoints = 10;
      if (business.current_trust_level >= 3) verificationPoints = 20;
      score += verificationPoints;
      breakdown['verification'] = verificationPoints;

      // 3. Escrow Success (Mocked Delivery Performance)
      // +5 for each successful order
      const ordersRes = await client.query("SELECT COUNT(*) as count FROM commerce.orders WHERE seller_business_id = $1 AND status = 'released'", [businessId]);
      const successfulOrders = parseInt(ordersRes.rows[0].count, 10);
      const deliveryPoints = Math.min(successfulOrders * 5, 25); // Max 25 points
      score += deliveryPoints;
      breakdown['delivery_performance'] = deliveryPoints;

      // 4. Dispute History Penalty
      // -10 for each resolved_refund dispute
      const disputesRes = await client.query(`SELECT COUNT(*) as count FROM support.disputes d JOIN commerce.orders o ON o.id = d.order_id WHERE o.seller_business_id = $1 AND d.status = 'resolved_refund'`, [businessId]);
      const lostDisputes = parseInt(disputesRes.rows[0].count, 10);
      const disputePenalty = Math.max(lostDisputes * -10, -15); // Max -15 penalty
      score += disputePenalty;
      breakdown['disputes'] = disputePenalty;

      // Mocked components to reach high scores organically
      const tenurePoints = 5;
      const responsePoints = 10;
      score += tenurePoints + responsePoints;
      breakdown['tenure'] = tenurePoints;
      breakdown['response_rate'] = responsePoints;

      // Clamp between 0 and 100
      score = Math.max(0, Math.min(100, score));

      // 5. Update the business
      await client.query('UPDATE business.businesses SET trust_score = $1, trust_score_breakdown = $2 WHERE id = $3', [score, breakdown, businessId]);
      
      // Audit
      await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [business.primary_owner_user_id, 'business.trust-score-updated', 'business', businessId, { score, breakdown }]);

      return { data: { score, breakdown } };
    });
  }
}
