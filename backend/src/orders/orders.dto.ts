import { ArrayMinSize, IsArray, IsInt, IsUUID, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CheckoutItemDto { @IsUUID() productId!: string; @IsInt() @Min(1) quantity!: number; }
export class CreateCheckoutDto {
  @IsUUID() idempotencyKey!: string;
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => CheckoutItemDto) items!: CheckoutItemDto[];
}
