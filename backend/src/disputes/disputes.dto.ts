import { IsIn, IsString, IsUUID, Length } from 'class-validator';
export class OpenDisputeDto { @IsUUID() orderId!: string; @IsIn(['not_received', 'not_as_described', 'damaged', 'counterfeit', 'tampered', 'other']) reasonCode!: string; @IsString() @Length(10, 2000) description!: string; }
