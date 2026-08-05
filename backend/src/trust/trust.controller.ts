import { Controller, Param, Post } from '@nestjs/common';
import { TrustService } from './trust.service';

@Controller('businesses')
export class TrustController {
  constructor(private readonly trust: TrustService) {}

  @Post(':id/development-recalculate-trust')
  async recalculate(@Param('id') id: string) {
    return this.trust.recalculateTrustScore(id);
  }
}
