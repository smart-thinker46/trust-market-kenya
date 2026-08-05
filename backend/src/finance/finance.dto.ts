import { IsIn, IsString, IsUUID, Length } from 'class-validator';

export class ConfirmDevelopmentPaymentDto { @IsUUID() orderId!: string; @IsUUID() idempotencyKey!: string; }
export class ResolveDisputeDto { @IsUUID() disputeId!: string; @IsUUID() idempotencyKey!: string; @IsIn(['refund', 'release']) outcome!: 'refund' | 'release'; @IsString() @Length(10, 1000) decisionNote!: string; }
export class SettlePayoutDto { @IsUUID() payoutEntitlementId!: string; @IsUUID() idempotencyKey!: string; }
