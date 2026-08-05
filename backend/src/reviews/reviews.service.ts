import { ForbiddenException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateReviewDto } from './reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly db: DatabaseService) {}

  async createReview(actor: string, productId: string, dto: CreateReviewDto) {
    return this.db.transaction(async (client) => {
      // Find a released order by this user that includes this product
      // A released order means the product was delivered successfully
      const order = await client.query(
        `SELECT o.id 
         FROM commerce.orders o
         JOIN commerce.order_items oi ON o.id = oi.order_id
         WHERE o.buyer_user_id = $1 AND o.status = 'released' AND oi.product_id = $2
         LIMIT 1`,
        [actor, productId]
      );

      if (!order.rowCount) {
        throw new ForbiddenException('You can only review products that you have successfully purchased and received.');
      }

      const orderId = order.rows[0].id;

      // Ensure user hasn't already reviewed this product from this order
      const existing = await client.query(
        'SELECT id FROM catalog.product_reviews WHERE product_id = $1 AND reviewer_user_id = $2 AND order_id = $3',
        [productId, actor, orderId]
      );

      if (existing.rowCount) {
        throw new ForbiddenException('You have already reviewed this product for this order.');
      }

      const inserted = await client.query(
        `INSERT INTO catalog.product_reviews (product_id, reviewer_user_id, order_id, rating, comment)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [productId, actor, orderId, dto.rating, dto.comment || null]
      );

      return { data: { id: inserted.rows[0].id, success: true } };
    });
  }
}
