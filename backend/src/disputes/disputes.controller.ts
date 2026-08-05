import { Body, Controller, Headers, Post } from '@nestjs/common';
import { IdentityService } from '../identity/identity.service';
import { OpenDisputeDto } from './disputes.dto';
import { DisputesService } from './disputes.service';
@Controller('disputes')
export class DisputesController { constructor(private readonly disputes: DisputesService, private readonly identity: IdentityService) {} @Post() async open(@Headers('authorization') authorization: string | undefined, @Body() dto: OpenDisputeDto) { return this.disputes.open(await this.identity.requireUser(authorization), dto); } }
