import { IsIn, IsString, IsUUID, Length, Matches } from 'class-validator';

export class RequestOtpDto { @IsString() @Matches(/^\+254\d{9}$/) phoneE164!: string; @IsIn(['sign_in', 'phone_verification']) purpose!: 'sign_in' | 'phone_verification'; }
export class VerifyOtpDto { @IsUUID() challengeId!: string; @IsString() @Matches(/^\d{6}$/) code!: string; }
