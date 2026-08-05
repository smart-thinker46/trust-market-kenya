import { IsBoolean, IsNotEmpty, IsString, IsUUID, Length } from 'class-validator';

export class SaveBusinessDraftDto {
  @IsString() @IsNotEmpty() @Length(2, 160) tradingName!: string;
  @IsString() @IsNotEmpty() @Length(2, 100) category!: string;
  @IsString() @IsNotEmpty() @Length(2, 120) approximateArea!: string;
  @IsBoolean() identityConsent!: boolean;
  @IsBoolean() locationConsent!: boolean;
}

export class SubmitVerificationDto { @IsUUID() businessId!: string; }
