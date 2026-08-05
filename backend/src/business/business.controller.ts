import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { requireDevelopmentStaffRole } from '../common/development-staff';
import { IdentityService } from '../identity/identity.service';
import { SaveBusinessDraftDto, SubmitVerificationDto } from './business.dto';
import { BusinessService } from './business.service';

@Controller('businesses')
export class BusinessController {
  constructor(private readonly businesses: BusinessService, private readonly identity: IdentityService) {}
  @Get('me') async getMine(@Headers('authorization') authorization?: string) { return this.businesses.getMine(await this.identity.requireUser(authorization)); }
  @Post('drafts') async saveDraft(@Headers('authorization') authorization: string | undefined, @Body() dto: SaveBusinessDraftDto) { return this.businesses.saveDraft(await this.identity.requireUser(authorization), dto); }
  @Post('verification-applications') async submit(@Headers('authorization') authorization: string | undefined, @Body() dto: SubmitVerificationDto) { return this.businesses.submitLevelTwo(await this.identity.requireUser(authorization), dto.businessId); }
  @Post('verification-applications/:applicationId/development-approve')
  async approve(@Headers('authorization') authorization: string | undefined, @Headers('x-tm-staff-role') role: string | undefined, @Param('applicationId') applicationId: string) { requireDevelopmentStaffRole(role, 'verification_manager'); return this.businesses.approveLevelThree(await this.identity.requireUser(authorization), applicationId); }
}
