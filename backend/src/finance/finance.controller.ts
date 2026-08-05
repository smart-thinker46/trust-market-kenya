import { Body, Controller, ForbiddenException, Get, Headers, Post } from '@nestjs/common';
import { IdentityService } from '../identity/identity.service';
import { ConfirmDevelopmentPaymentDto, ResolveDisputeDto, SettlePayoutDto } from './finance.dto';
import { requireDevelopmentStaffRole } from '../common/development-staff';
import { FinanceService } from './finance.service';

@Controller('payments')
export class FinanceController {
  constructor(private readonly finance: FinanceService, private readonly identity: IdentityService) {}
  @Get('seller/balance')
  async getSellerBalance(@Headers('authorization') authorization: string | undefined) {
    return this.finance.getSellerBalance(await this.identity.requireUser(authorization));
  }
  @Post('development/confirm')
  async confirmDevelopmentPayment(@Headers('authorization') authorization: string | undefined, @Body() dto: ConfirmDevelopmentPaymentDto) {
    if (process.env.NODE_ENV === 'production') throw new ForbiddenException('Development payment confirmation is disabled');
    return this.finance.confirmDevelopmentPayment(await this.identity.requireUser(authorization), dto);
  }
  @Post('development/dispute-resolution')
  async resolveDispute(@Headers('authorization') authorization: string | undefined, @Headers('x-tm-staff-role') role: string | undefined, @Body() dto: ResolveDisputeDto) { requireDevelopmentStaffRole(role, 'finance_officer'); return this.finance.resolveDispute(await this.identity.requireUser(authorization), dto); }
  @Post('development/payout-settlement')
  async settlePayout(@Headers('authorization') authorization: string | undefined, @Headers('x-tm-staff-role') role: string | undefined, @Body() dto: SettlePayoutDto) { requireDevelopmentStaffRole(role, 'finance_officer'); return this.finance.settlePayout(await this.identity.requireUser(authorization), dto); }
  @Post('development/process-payouts')
  async processPayouts(@Headers('authorization') authorization: string | undefined, @Headers('x-tm-staff-role') role: string | undefined) { requireDevelopmentStaffRole(role, 'finance_officer'); return this.finance.processPayouts(await this.identity.requireUser(authorization)); }
}
