import { Body, Controller, Headers, Param, Post } from '@nestjs/common';
import { IdentityService } from '../identity/identity.service';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './reviews.dto';

@Controller('catalog/products')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService, private readonly identity: IdentityService) {}

  @Post(':productId/reviews')
  async createReview(
    @Headers('authorization') authorization: string | undefined,
    @Param('productId') productId: string,
    @Body() dto: CreateReviewDto
  ) {
    return this.reviews.createReview(await this.identity.requireUser(authorization), productId, dto);
  }
}
