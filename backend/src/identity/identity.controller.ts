import { Body, Controller, Get, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { RequestOtpDto, VerifyOtpDto } from './identity.dto';
@Controller('auth')
export class IdentityController {
  constructor(private readonly identity: IdentityService) {}
  @Post('otp-challenges') requestOtp(@Body() dto: RequestOtpDto) { return this.identity.requestOtp(dto); }
  @Post('otp-verifications') verifyOtp(@Body() dto: VerifyOtpDto) { return this.identity.verifyOtp(dto); }
  @Get('me') me(@Headers('authorization') authorization?: string) { const token = authorization?.match(/^Bearer (.+)$/i)?.[1]; if (!token) throw new UnauthorizedException('Bearer token is required'); return this.identity.getSessionUser(token); }
}
