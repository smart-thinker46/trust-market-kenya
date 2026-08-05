import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { IdentityService } from '../identity/identity.service';
import { CreateCheckoutDto } from './orders.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService, private readonly identity: IdentityService) {}
  @Get('me') async list(@Headers('authorization') authorization: string | undefined) { return this.orders.listForBuyer(await this.identity.requireUser(authorization)); }
  @Post('checkout') async checkout(@Headers('authorization') authorization: string | undefined, @Body() dto: CreateCheckoutDto) { return this.orders.createCheckout(await this.identity.requireUser(authorization), dto); }
  @Post(':id/confirm-receipt') async confirmReceipt(@Headers('authorization') authorization: string | undefined, @Param('id') id: string) { return this.orders.confirmDelivery(await this.identity.requireUser(authorization), id); }
}
