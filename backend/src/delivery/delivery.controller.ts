import { Body, Controller, Headers, Param, Post } from '@nestjs/common';
import { IdentityService } from '../identity/identity.service';
import { requireDevelopmentStaffRole } from '../common/development-staff';
import { ShipmentUpdateDto } from './delivery.dto';
import { DeliveryService } from './delivery.service';
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly delivery: DeliveryService, private readonly identity: IdentityService) {}
  @Post('orders/:orderId/development-update')
  async update(@Headers('authorization') authorization: string | undefined, @Headers('x-tm-staff-role') role: string | undefined, @Param('orderId') orderId: string, @Body() dto: ShipmentUpdateDto) { requireDevelopmentStaffRole(role, 'courier'); return this.delivery.recordStatus(await this.identity.requireUser(authorization), orderId, dto); }
}
