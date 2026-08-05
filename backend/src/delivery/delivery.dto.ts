import { IsIn, IsString, IsUUID, Length } from 'class-validator';
export class ShipmentUpdateDto { @IsIn(['prepared', 'in_transit', 'delivered']) status!: 'prepared' | 'in_transit' | 'delivered'; @IsString() @Length(3, 120) courierReference!: string; }
export class OrderIdDto { @IsUUID() orderId!: string; }
