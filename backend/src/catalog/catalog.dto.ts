import { IsInt, IsNotEmpty, IsString, IsUUID, Length, Min } from 'class-validator';

export class CreateProductDraftDto {
  @IsUUID() businessId!: string;
  @IsString() @Length(3, 180) title!: string;
  @IsString() @Length(20, 5000) description!: string;
  @IsString() @Length(2, 50) categorySlug!: string;
  @IsInt() @Min(1) priceMinor!: number;
  @IsInt() @Min(0) stockQuantity!: number;
}

export class ProductIdDto { @IsUUID() productId!: string; }
